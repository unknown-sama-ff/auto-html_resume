import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadWorkspace, loadWorkspaceWithMeta, saveWorkspace } from '../src/lib/storage';

const STATE_KEY = 'resume-editor-state';
type Document = { name: string };
type Payload = { key: string; value: Document; updatedAt: string };
function payload(name: string, milliseconds: number): Payload {
  return { key: STATE_KEY, value: { name }, updatedAt: new Date(milliseconds).toISOString() };
}
function gate() {
  let release!: () => void;
  const promise = new Promise<void>(resolve => { release = resolve; });
  return { promise, release };
}
function mockStorage() {
  const state = {
    indexed: undefined as unknown,
    local: null as string | null,
    openError: null as Error | null,
    readError: null as Error | null,
    writeError: null as Error | null,
    localReadError: null as Error | null,
    localWriteError: null as Error | null,
    removeError: null as Error | null,
    readAbort: false,
    writeAbort: false,
    closed: 0,
    activeWrites: 0,
    maximumWrites: 0,
    startedWrites: [] as Payload[],
    finishedWrites: [] as Payload[],
    localWrites: [] as Payload[],
    gates: [] as ReturnType<typeof gate>[],
  };
  function database() {
    return {
      close() { state.closed += 1; },
      transaction() {
        const transaction = {
          error: null as Error | null,
          oncomplete: null as (() => void) | null,
          onerror: null as (() => void) | null,
          onabort: null as (() => void) | null,
          objectStore() {
            return {
              get() {
                const request = { result: undefined as unknown, error: null as Error | null, onsuccess: null as (() => void) | null, onerror: null as (() => void) | null };
                queueMicrotask(() => {
                  if (state.readAbort) { transaction.onabort?.(); return; }
                  if (state.readError) { request.error = state.readError; request.onerror?.(); return; }
                  request.result = structuredClone(state.indexed);
                  request.onsuccess?.();
                  transaction.oncomplete?.();
                });
                return request;
              },
              put(value: Payload) {
                const pending = structuredClone(value);
                const wait = state.gates.shift();
                const failure = state.writeError;
                const aborted = state.writeAbort;
                state.startedWrites.push(pending);
                state.activeWrites += 1;
                state.maximumWrites = Math.max(state.maximumWrites, state.activeWrites);
                queueMicrotask(() => { void (async () => {
                  await wait?.promise;
                  state.activeWrites -= 1;
                  if (aborted) { transaction.onabort?.(); return; }
                  if (failure) { transaction.error = failure; transaction.onerror?.(); return; }
                  state.indexed = pending;
                  state.finishedWrites.push(pending);
                  transaction.oncomplete?.();
                })(); });
              },
            };
          },
        };
        return transaction;
      },
    };
  }
  const fakeWindow = {
    indexedDB: {
      open() {
        const request = { result: undefined as unknown, error: null as Error | null, onupgradeneeded: null as (() => void) | null, onsuccess: null as (() => void) | null, onerror: null as (() => void) | null };
        queueMicrotask(() => {
          if (state.openError) { request.error = state.openError; request.onerror?.(); return; }
          request.result = database(); request.onsuccess?.();
        });
        return request;
      },
    },
    localStorage: {
      getItem(key: string) { assert.equal(key, STATE_KEY); if (state.localReadError) throw state.localReadError; return state.local; },
      setItem(key: string, value: string) { assert.equal(key, STATE_KEY); if (state.localWriteError) throw state.localWriteError; state.local = value; state.localWrites.push(JSON.parse(value)); },
      removeItem(key: string) { assert.equal(key, STATE_KEY); if (state.removeError) throw state.removeError; state.local = null; },
    },
  };
  return { state, fakeWindow };
}
async function withStorage(run: (mock: ReturnType<typeof mockStorage>) => Promise<void>) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const mock = mockStorage();
  Object.defineProperty(globalThis, 'window', { configurable: true, value: mock.fakeWindow });
  try { await run(mock); }
  finally {
    if (previous) Object.defineProperty(globalThis, 'window', previous);
    else Reflect.deleteProperty(globalThis, 'window');
  }
}

test('fallback after failed IndexedDB write reloads the newer workspace instead of old IndexedDB data', async () => {
  await withStorage(async ({ state }) => {
    state.indexed = payload('old indexed version', Date.now() - 10000);
    state.writeError = new Error('IndexedDB quota');
    await saveWorkspace({ name: 'restored version' });
    assert.equal(state.closed, 1);
    assert.equal(state.localWrites.length, 1);
    assert.equal((state.indexed as Payload).value.name, 'old indexed version');
    assert.deepEqual(await loadWorkspace<Document>(), { name: 'restored version' });
    assert.equal(state.closed, 2);
  });
});

test('load compares both timestamps even when IndexedDB is available and supports fallback-only data', async () => {
  await withStorage(async ({ state }) => {
    const now = Date.now();
    state.indexed = payload('new indexed version', now);
    state.local = JSON.stringify(payload('old fallback version', now - 1000));
    assert.deepEqual(await loadWorkspace<Document>(), { name: 'new indexed version' });
    state.local = JSON.stringify(payload('newest fallback version', now + 1000));
    assert.deepEqual(await loadWorkspace<Document>(), { name: 'newest fallback version' });
    state.indexed = undefined;
    assert.deepEqual(await loadWorkspace<Document>(), { name: 'newest fallback version' });
  });
});

test('successful IndexedDB writes remove older fallback but cleanup failure does not fail the committed save', async () => {
  await withStorage(async ({ state }) => {
    state.local = JSON.stringify(payload('old fallback', Date.now() - 10000));
    await saveWorkspace({ name: 'indexed commit' });
    assert.equal(state.local, null);
    state.local = JSON.stringify(payload('another old fallback', Date.now() - 10000));
    state.removeError = new Error('remove denied');
    await assert.doesNotReject(() => saveWorkspace({ name: 'latest indexed commit' }));
    assert.notEqual(state.local, null);
    assert.deepEqual(await loadWorkspace<Document>(), { name: 'latest indexed commit' });
  });
});

test('reading failure without a usable fallback throws, while confirmed empty stores return null', async () => {
  await withStorage(async ({ state }) => {
    assert.equal(await loadWorkspace<Document>(), null);
    state.readError = new Error('IndexedDB read failed');
    await assert.rejects(() => loadWorkspace<Document>(), /读取失败/);
    assert.equal(state.closed, 2);
    state.local = JSON.stringify(payload('recoverable fallback', Date.now()));
    assert.deepEqual(await loadWorkspace<Document>(), { name: 'recoverable fallback' });
    state.local = '{invalid JSON';
    await assert.rejects(() => loadWorkspace<Document>(), /读取失败/);
    state.readError = null;
    state.local = null;
    state.localReadError = new Error('localStorage blocked');
    await assert.rejects(() => loadWorkspace<Document>(), /读取失败/);
    state.indexed = payload('usable indexed version', Date.now());
    assert.deepEqual(await loadWorkspace<Document>(), { name: 'usable indexed version' });
  });
});

test('open failure and malformed stored envelopes cannot be confused with an empty workspace', async () => {
  await withStorage(async ({ state }) => {
    state.openError = new Error('database unavailable');
    await assert.rejects(() => loadWorkspace<Document>(), /读取失败/);
    state.local = JSON.stringify(payload('fallback after failed open', Date.now()));
    assert.deepEqual(await loadWorkspace<Document>(), { name: 'fallback after failed open' });
    state.openError = null;
    state.indexed = { key: STATE_KEY, value: { name: 'invalid timestamp' }, updatedAt: 'invalid date' };
    state.local = null;
    await assert.rejects(() => loadWorkspace<Document>(), /读取失败/);
  });
});

test('read and write transaction aborts settle the promises and close their database connections', async () => {
  await withStorage(async ({ state }) => {
    state.readAbort = true;
    await assert.rejects(() => loadWorkspace<Document>(), /读取失败/);
    assert.equal(state.closed, 1);
    state.readAbort = false;
    state.writeAbort = true;
    await saveWorkspace({ name: 'fallback from aborted transaction' });
    assert.equal(state.closed, 2);
    assert.deepEqual(await loadWorkspace<Document>(), { name: 'fallback from aborted transaction' });
    state.localWriteError = new Error('fallback quota');
    await assert.rejects(() => saveWorkspace({ name: 'both writes failed' }), /fallback quota/);
    assert.equal(state.closed, 4);
    state.writeAbort = false;
    state.localWriteError = null;
    await saveWorkspace({ name: 'next save recovers' });
    assert.deepEqual(await loadWorkspace<Document>(), { name: 'next save recovers' });
  });
});

test('concurrent autosave and restoration writes share one queue and use distinct increasing timestamps', async () => {
  await withStorage(async ({ state }) => {
    const firstGate = gate();
    state.gates.push(firstGate);
    const first = saveWorkspace({ name: 'old autosave' });
    const second = saveWorkspace({ name: 'restored workspace' });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(state.startedWrites.length, 1);
    assert.equal(state.startedWrites[0].value.name, 'old autosave');
    assert.equal(state.maximumWrites, 1);
    firstGate.release();
    await Promise.all([first, second]);
    assert.deepEqual(state.finishedWrites.map(entry => entry.value.name), ['old autosave', 'restored workspace']);
    assert.ok(Date.parse(state.finishedWrites[1].updatedAt) > Date.parse(state.finishedWrites[0].updatedAt));
    assert.equal(state.maximumWrites, 1);
    assert.deepEqual(await loadWorkspace<Document>(), { name: 'restored workspace' });
  });
});

test('load waits for queued restoration and later saves survive preceding failed writes', async () => {
  await withStorage(async ({ state }) => {
    state.writeError = new Error('write failed');
    state.localWriteError = new Error('fallback failed');
    await assert.rejects(() => saveWorkspace({ name: 'failed save' }), /fallback failed/);
    state.writeError = null;
    state.localWriteError = null;
    const waiting = gate();
    state.gates.push(waiting);
    const save = saveWorkspace({ name: 'queued restoration' });
    let readFinished = false;
    const load = loadWorkspace<Document>().then(value => { readFinished = true; return value; });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(readFinished, false);
    waiting.release();
    await save;
    assert.deepEqual(await load, { name: 'queued restoration' });
  });
});

test('browsers without IndexedDB can create and reload workspaces using localStorage alone', async () => {
  await withStorage(async ({ fakeWindow }) => {
    Reflect.deleteProperty(fakeWindow, 'indexedDB');
    assert.equal(await loadWorkspace<Document>(), null);
    await saveWorkspace({ name: 'local only' });
    assert.deepEqual(await loadWorkspace<Document>(), { name: 'local only' });
  });
});

test('coalesces superseded concurrent saves behind an in-flight write and preserves monotonic timestamps', async () => {
  await withStorage(async ({ state }) => {
    const firstGate = gate();
    state.gates.push(firstGate);
    const saves = [
      saveWorkspace({ name: 'v1' }),
      saveWorkspace({ name: 'v2' }),
      saveWorkspace({ name: 'v3' }),
      saveWorkspace({ name: 'v4' }),
      saveWorkspace({ name: 'v5' }),
    ];
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(state.startedWrites.length, 1);
    assert.equal(state.startedWrites[0].value.name, 'v1');
    assert.equal(state.maximumWrites, 1);
    firstGate.release();
    await Promise.all(saves);
    assert.equal(state.startedWrites.length, 2);
    assert.equal(state.finishedWrites.length, 2);
    assert.deepEqual(state.startedWrites.map(entry => entry.value.name), ['v1', 'v5']);
    assert.deepEqual(state.finishedWrites.map(entry => entry.value.name), ['v1', 'v5']);
    assert.equal(state.maximumWrites, 1);
    assert.ok(Date.parse(state.finishedWrites[1].updatedAt) > Date.parse(state.finishedWrites[0].updatedAt));
    assert.deepEqual(await loadWorkspace<Document>(), { name: 'v5' });
  });
});

test('rejected in-flight save still promotes coalesced pending writes with zero unhandled rejections', async () => {
  const unhandled: unknown[] = [];
  const onUnhandled = (reason: unknown) => { unhandled.push(reason); };
  process.on('unhandledRejection', onUnhandled);
  try {
    await withStorage(async ({ state }) => {
      const firstGate = gate();
      state.gates.push(firstGate);
      state.writeError = new Error('v1 idb failed');
      state.localWriteError = new Error('v1 fallback failed');
      const p1 = saveWorkspace({ name: 'v1' });
      const p2 = saveWorkspace({ name: 'v2' });
      const p3 = saveWorkspace({ name: 'v3' });
      await new Promise(resolve => setImmediate(resolve));
      assert.equal(state.startedWrites.length, 1);

      // Clear IndexedDB error before v3 is promoted while keeping v1's fallback failure active.
      state.writeError = null;
      const firstRejection = assert.rejects(() => p1, /v1 fallback failed/);
      firstGate.release();
      await Promise.all([firstRejection, p2, p3]);
      await new Promise(resolve => setImmediate(resolve));

      assert.deepEqual(state.startedWrites.map(entry => entry.value.name), ['v1', 'v3']);
      assert.deepEqual(state.finishedWrites.map(entry => entry.value.name), ['v3']);
      assert.equal(state.maximumWrites, 1);
      assert.deepEqual(await loadWorkspace<Document>(), { name: 'v3' });
      assert.equal(unhandled.length, 0);
    });
  } finally {
    process.off('unhandledRejection', onUnhandled);
  }
});

test('subsequent save recovers cleanly after a coalesced pending batch rejects', async () => {
  await withStorage(async ({ state }) => {
    const firstGate = gate();
    const secondGate = gate();
    state.gates.push(firstGate, secondGate);
    const p1 = saveWorkspace({ name: 'v1' });
    const p2 = saveWorkspace({ name: 'v2' });
    const p3 = saveWorkspace({ name: 'v3' });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(state.startedWrites.length, 1);

    state.writeError = new Error('v3 idb failed');
    state.localWriteError = new Error('v3 fallback failed');
    const p2Rejection = assert.rejects(() => p2, /v3 fallback failed/);
    const p3Rejection = assert.rejects(() => p3, /v3 fallback failed/);
    firstGate.release();
    await p1;
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(state.startedWrites.map(entry => entry.value.name), ['v1', 'v3']);
    secondGate.release();
    await Promise.all([p2Rejection, p3Rejection]);
    assert.deepEqual(state.finishedWrites.map(entry => entry.value.name), ['v1']);

    state.writeError = null;
    state.localWriteError = null;
    await saveWorkspace({ name: 'v4' });
    assert.equal(state.maximumWrites, 1);
    assert.deepEqual(state.finishedWrites.map(entry => entry.value.name), ['v1', 'v4']);
    assert.deepEqual(await loadWorkspace<Document>(), { name: 'v4' });
  });
});

test('loadWorkspaceWithMeta waits for both in-flight and coalesced pending saves before reading', async () => {
  await withStorage(async ({ state }) => {
    const firstGate = gate();
    const secondGate = gate();
    state.gates.push(firstGate, secondGate);
    const p1 = saveWorkspace({ name: 'v1' });
    const p2 = saveWorkspace({ name: 'v2' });
    const p3 = saveWorkspace({ name: 'v3' });
    await new Promise(resolve => setImmediate(resolve));

    let readFinished = false;
    const loadedPromise = loadWorkspaceWithMeta<Document>().then(result => {
      readFinished = true;
      return result;
    });

    await new Promise(resolve => setImmediate(resolve));
    assert.equal(readFinished, false);

    // Releasing v1 atomically promotes v3; load must still wait until v3 completes.
    firstGate.release();
    await p1;
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(readFinished, false);
    assert.deepEqual(state.startedWrites.map(entry => entry.value.name), ['v1', 'v3']);

    secondGate.release();
    await Promise.all([p2, p3]);
    const loaded = await loadedPromise;
    assert.equal(readFinished, true);
    assert.equal(loaded.source, 'indexeddb');
    assert.deepEqual(loaded.value, { name: 'v3' });
    assert.equal(state.maximumWrites, 1);
  });
});
