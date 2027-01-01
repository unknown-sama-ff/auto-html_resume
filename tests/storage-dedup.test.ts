import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initialResume } from '../src/data';
import { loadWorkspace, loadWorkspaceWithMeta, saveWorkspace } from '../src/lib/storage';
import { emptyWorkspace, hydrateLoadedWorkspace, makeVersion, migrateWorkspaceWithMeta, workspaceReducer } from '../src/lib/workspace';
import { mergeBackupImport } from '../src/lib/backup';
import type { WorkspaceState } from '../src/types';

const STATE_KEY = 'resume-editor-state';

type Payload<T = unknown> = { key: string; value: T; updatedAt: string };

function makePayload<T>(value: T, milliseconds: number): Payload<T> {
  return { key: STATE_KEY, value, updatedAt: new Date(milliseconds).toISOString() };
}

function makeCleanWorkspace(): WorkspaceState {
  const version = makeVersion(
    {
      resume: structuredClone(initialResume),
      jobTitle: '数据分析师',
      report: {
        summary: '匹配核心技能。',
        requirements: [
          {
            requirement: '产品设计经验',
            status: 'matched',
            evidence: '具备 4 年 B2B SaaS 产品设计经验',
            suggestion: '',
          },
        ],
      },
      warnings: [],
    },
    { profileText: '姓名：林知行', jobText: '岗位：数据分析师' },
  );
  return workspaceReducer(emptyWorkspace, { type: 'add', version });
}

function mockStorage() {
  const state = {
    indexed: undefined as unknown,
    local: null as string | null,
    openError: null as Error | null,
    readError: null as Error | null,
    localReadError: null as Error | null,
    indexedWrites: 0,
    localWrites: 0,
  };
  const fakeWindow = {
    indexedDB: {
      open() {
        const request = {
          result: undefined as unknown,
          error: null as Error | null,
          onupgradeneeded: null as (() => void) | null,
          onsuccess: null as (() => void) | null,
          onerror: null as (() => void) | null,
        };
        queueMicrotask(() => {
          if (state.openError) {
            request.error = state.openError;
            request.onerror?.();
            return;
          }
          request.result = {
            close() {},
            transaction() {
              const transaction = {
                error: null as Error | null,
                oncomplete: null as (() => void) | null,
                onerror: null as (() => void) | null,
                onabort: null as (() => void) | null,
                objectStore() {
                  return {
                    get() {
                      const getReq = {
                        result: undefined as unknown,
                        error: null as Error | null,
                        onsuccess: null as (() => void) | null,
                        onerror: null as (() => void) | null,
                      };
                      queueMicrotask(() => {
                        if (state.readError) {
                          getReq.error = state.readError;
                          getReq.onerror?.();
                          return;
                        }
                        getReq.result = structuredClone(state.indexed);
                        getReq.onsuccess?.();
                        transaction.oncomplete?.();
                      });
                      return getReq;
                    },
                    put(value: Payload) {
                      const pending = structuredClone(value);
                      state.indexedWrites += 1;
                      queueMicrotask(() => {
                        state.indexed = pending;
                        transaction.oncomplete?.();
                      });
                    },
                  };
                },
              };
              return transaction;
            },
          };
          request.onsuccess?.();
        });
        return request;
      },
    },
    localStorage: {
      getItem(key: string) {
        assert.equal(key, STATE_KEY);
        if (state.localReadError) throw state.localReadError;
        return state.local;
      },
      setItem(key: string, value: string) {
        assert.equal(key, STATE_KEY);
        state.local = value;
        state.localWrites += 1;
      },
      removeItem(key: string) {
        assert.equal(key, STATE_KEY);
        state.local = null;
      },
    },
  };
  return { state, fakeWindow };
}

async function withStorage(run: (mock: ReturnType<typeof mockStorage>) => Promise<void>) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const mock = mockStorage();
  Object.defineProperty(globalThis, 'window', { configurable: true, value: mock.fakeWindow });
  try {
    await run(mock);
  } finally {
    if (previous) Object.defineProperty(globalThis, 'window', previous);
    else Reflect.deleteProperty(globalThis, 'window');
  }
}

test('loadWorkspaceWithMeta reports exact source while loadWorkspace stays backwards-compatible', async () => {
  await withStorage(async ({ state, fakeWindow }) => {
    const emptyLoaded = await loadWorkspaceWithMeta<WorkspaceState>();
    assert.deepEqual(emptyLoaded, { value: null, source: 'empty' });
    assert.equal(await loadWorkspace<WorkspaceState>(), null);

    const workspace = makeCleanWorkspace();
    const now = Date.now();
    state.indexed = makePayload(workspace, now);
    const idbLoaded = await loadWorkspaceWithMeta<WorkspaceState>();
    assert.equal(idbLoaded.source, 'indexeddb');
    assert.deepEqual(idbLoaded.value, workspace);
    assert.deepEqual(await loadWorkspace<WorkspaceState>(), workspace);

    // Older localStorage fallback still selects indexeddb
    state.local = JSON.stringify(makePayload(emptyWorkspace, now - 1000));
    assert.equal((await loadWorkspaceWithMeta<WorkspaceState>()).source, 'indexeddb');

    // Equal timestamp keeps indexeddb as primary source
    state.local = JSON.stringify(makePayload(emptyWorkspace, now));
    assert.equal((await loadWorkspaceWithMeta<WorkspaceState>()).source, 'indexeddb');

    // Newer localStorage fallback selects localStorage
    const newer = makeCleanWorkspace();
    const expectedNewer = JSON.parse(JSON.stringify(newer)) as WorkspaceState;
    state.local = JSON.stringify(makePayload(newer, now + 1000));
    const localLoaded = await loadWorkspaceWithMeta<WorkspaceState>();
    assert.equal(localLoaded.source, 'localStorage');
    assert.deepEqual(localLoaded.value, expectedNewer);
    assert.deepEqual(await loadWorkspace<WorkspaceState>(), expectedNewer);

    // IndexedDB open failure falls back to localStorage
    state.openError = new Error('IDB offline');
    assert.equal((await loadWorkspaceWithMeta<WorkspaceState>()).source, 'localStorage');
    state.openError = null;

    // localStorage read error still allows clean indexeddb load
    state.localReadError = new Error('localStorage blocked');
    assert.equal((await loadWorkspaceWithMeta<WorkspaceState>()).source, 'indexeddb');
    state.localReadError = null;

    // Browser without IndexedDB reports empty or localStorage
    Reflect.deleteProperty(fakeWindow, 'indexedDB');
    state.local = null;
    assert.deepEqual(await loadWorkspaceWithMeta<WorkspaceState>(), { value: null, source: 'empty' });
    state.local = JSON.stringify(makePayload(workspace, now + 2000));
    assert.equal((await loadWorkspaceWithMeta<WorkspaceState>()).source, 'localStorage');
  });
});

test('hydrateLoadedWorkspace sets needsPersist=false for clean V2 IndexedDB and empty stores', async () => {
  await withStorage(async ({ state }) => {
    const emptyHydrated = hydrateLoadedWorkspace(await loadWorkspaceWithMeta<unknown>());
    assert.equal(emptyHydrated.source, 'empty');
    assert.equal(emptyHydrated.migrated, false);
    assert.equal(emptyHydrated.needsPersist, false);
    assert.deepEqual(emptyHydrated.workspace, emptyWorkspace);

    const workspace = makeCleanWorkspace();
    await saveWorkspace(workspace);
    assert.equal(state.indexedWrites, 1);

    const loaded = await loadWorkspaceWithMeta<unknown>();
    const hydrated = hydrateLoadedWorkspace(loaded);
    assert.equal(hydrated.source, 'indexeddb');
    assert.equal(hydrated.migrated, false);
    assert.equal(hydrated.needsPersist, false);
    assert.equal(hydrated.workspace.activeVersionId, workspace.activeVersionId);
    assert.equal(hydrated.workspace.versions.length, 1);
    assert.equal(state.indexedWrites, 1);
  });
});

test('hydrateLoadedWorkspace sets needsPersist=true for localStorage fallback, V1 migration, dangling activeVersionId, and legacy V2 defaults', async () => {
  await withStorage(async ({ state }) => {
    const workspace = makeCleanWorkspace();
    const now = Date.now();

    // 1. Newer localStorage fallback MUST persist back to IndexedDB
    state.indexed = makePayload(emptyWorkspace, now - 1000);
    state.local = JSON.stringify(makePayload(workspace, now));
    const fallbackHydrated = hydrateLoadedWorkspace(await loadWorkspaceWithMeta<unknown>());
    assert.equal(fallbackHydrated.source, 'localStorage');
    assert.equal(fallbackHydrated.migrated, false);
    assert.equal(fallbackHydrated.needsPersist, true);

    // After persisting once, subsequent reload comes cleanly from IndexedDB with needsPersist=false
    await saveWorkspace(fallbackHydrated.workspace);
    assert.equal(state.local, null);
    const afterRecovery = hydrateLoadedWorkspace(await loadWorkspaceWithMeta<unknown>());
    assert.equal(afterRecovery.source, 'indexeddb');
    assert.equal(afterRecovery.migrated, false);
    assert.equal(afterRecovery.needsPersist, false);

    // 2. V1 legacy payload in IndexedDB MUST persist migrated V2
    const legacyV1 = { resume: structuredClone(initialResume), activeVersionId: 'legacy-1' };
    state.indexed = makePayload(legacyV1, now + 1000);
    const v1Hydrated = hydrateLoadedWorkspace(await loadWorkspaceWithMeta<unknown>());
    assert.equal(v1Hydrated.source, 'indexeddb');
    assert.equal(v1Hydrated.migrated, true);
    assert.equal(v1Hydrated.needsPersist, true);
    assert.equal(v1Hydrated.workspace.schemaVersion, 2);
    assert.equal(v1Hydrated.workspace.activeVersionId, 'legacy-1');

    // 3. V2 payload with dangling activeVersionId MUST persist repaired workspace
    const brokenActive = { ...workspace, activeVersionId: 'deleted-id' };
    state.indexed = makePayload(brokenActive, now + 2000);
    const repairedHydrated = hydrateLoadedWorkspace(await loadWorkspaceWithMeta<unknown>());
    assert.equal(repairedHydrated.source, 'indexeddb');
    assert.equal(repairedHydrated.migrated, true);
    assert.equal(repairedHydrated.needsPersist, true);
    assert.equal(repairedHydrated.workspace.activeVersionId, workspace.versions[0].id);

    // 4. Older V2 payload missing default fields (e.g. profileText) MUST persist upgraded workspace
    const olderV2 = structuredClone(workspace) as Record<string, unknown>;
    const firstVersion = (olderV2.versions as Array<Record<string, unknown>>)[0];
    delete firstVersion.profileText;
    state.indexed = makePayload(olderV2, now + 3000);
    const upgradedHydrated = hydrateLoadedWorkspace(await loadWorkspaceWithMeta<unknown>());
    assert.equal(upgradedHydrated.source, 'indexeddb');
    assert.equal(upgradedHydrated.migrated, true);
    assert.equal(upgradedHydrated.needsPersist, true);
    assert.equal(upgradedHydrated.workspace.versions[0].profileText, '');

    // 5. Corrupted non-V1/non-V2 payload in IndexedDB MUST persist cleaned emptyWorkspace
    const corruptedMeta = migrateWorkspaceWithMeta({ schemaVersion: 1, unexpected: true });
    assert.equal(corruptedMeta.migrated, true);
    assert.deepEqual(corruptedMeta.workspace, emptyWorkspace);
  });
});

test('cold-start and backup-restore persistence dedup skips redundant IndexedDB writes', async () => {
  await withStorage(async ({ state }) => {
    const initial = makeCleanWorkspace();
    await saveWorkspace(initial);
    state.indexedWrites = 0;

    // 10 clean V2 cold starts -> 0 IndexedDB writes
    let lastPersistedState: WorkspaceState | null = null;
    for (let i = 0; i < 10; i += 1) {
      const { workspace, needsPersist } = hydrateLoadedWorkspace(await loadWorkspaceWithMeta<unknown>());
      lastPersistedState = needsPersist ? null : workspace;
      // Mirrors App.tsx auto-save effect guard: skip when lastPersistedState === state
      if (lastPersistedState !== workspace) {
        await saveWorkspace(workspace);
        lastPersistedState = workspace;
      }
    }
    assert.equal(state.indexedWrites, 0);

    // 10 backup restores -> 10 IndexedDB writes (1 explicit save per restore, 0 follow-up effect double-writes)
    let current = initial;
    for (let i = 0; i < 10; i += 1) {
      const { workspace } = mergeBackupImport(current, initial);
      await saveWorkspace(workspace);
      lastPersistedState = workspace;
      current = workspace;
      // Mirrors App.tsx auto-save effect after dispatch({ type: 'hydrate', state: workspace })
      if (lastPersistedState !== current) {
        await saveWorkspace(current);
        lastPersistedState = current;
      }
    }
    assert.equal(state.indexedWrites, 10);
    assert.equal(current.versions.length, 11);
  });
});
