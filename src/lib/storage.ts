export type PersistedState<T> = {
  key: string;
  value: T;
  updatedAt: string;
};

type PendingSave = {
  payload: PersistedState<unknown>;
  promise: Promise<void>;
  resolve: () => void;
  reject: (reason: unknown) => void;
};

const DB_NAME = 'folio-atelier';
const STORE_NAME = 'workspace';
const STATE_KEY = 'resume-editor-state';
let activeSave: Promise<void> | null = null;
let pendingSave: PendingSave | null = null;
let latestTimestamp = 0;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Could not open local database'));
  });
}

async function writeWorkspace<T>(payload: PersistedState<T>): Promise<void> {
  let database: IDBDatabase | undefined;
  try {
    const opened = await openDb();
    database = opened;
    await new Promise<void>((resolve, reject) => {
      const transaction = opened.transaction(STORE_NAME, 'readwrite');
      transaction.objectStore(STORE_NAME).put(payload);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error('Could not save workspace'));
      transaction.onabort = () => reject(transaction.error ?? new Error('Workspace save was aborted'));
    });
  } catch {
    window.localStorage.setItem(STATE_KEY, JSON.stringify(payload));
    return;
  } finally {
    database?.close();
  }
  try {
    const fallback = readLocalPayload<T>();
    if (fallback && Date.parse(fallback.updatedAt) <= Date.parse(payload.updatedAt)) window.localStorage.removeItem(STATE_KEY);
  } catch { /* The IndexedDB commit succeeded; an unavailable fallback must not turn it into a save failure. */ }
}

function createDeferred(): {
  promise: Promise<void>;
  resolve: () => void;
  reject: (reason: unknown) => void;
} {
  let resolve!: () => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function promoteNextSave(): void {
  const next = pendingSave;
  if (!next) {
    activeSave = null;
    return;
  }
  pendingSave = null;
  runActiveSave(next.payload, next.resolve, next.reject);
}

function runActiveSave(
  payload: PersistedState<unknown>,
  resolve: () => void,
  reject: (reason: unknown) => void,
): void {
  const writing = writeWorkspace(payload);
  activeSave = writing.then(
    () => {
      promoteNextSave();
      resolve();
    },
    (error: unknown) => {
      promoteNextSave();
      reject(error);
    },
  );
}

export function saveWorkspace<T>(value: T): Promise<void> {
  latestTimestamp = Math.max(Date.now(), latestTimestamp + 1);
  const payload: PersistedState<T> = { key: STATE_KEY, value, updatedAt: new Date(latestTimestamp).toISOString() };
  // Start immediately when idle (0ms delay); coalesce superseded writes into a single pending slot while a write is in flight.
  if (!activeSave) {
    const deferred = createDeferred();
    runActiveSave(payload, deferred.resolve, deferred.reject);
    return deferred.promise;
  }
  if (!pendingSave) {
    const deferred = createDeferred();
    pendingSave = { payload, ...deferred };
  } else {
    pendingSave.payload = payload;
  }
  return pendingSave.promise;
}

function parsePayload<T>(raw: unknown): PersistedState<T> | null {
  if (raw === undefined || raw === null) return null;
  if (!raw || typeof raw !== 'object' || !('key' in raw) || raw.key !== STATE_KEY || !('value' in raw) || !('updatedAt' in raw) || typeof raw.updatedAt !== 'string' || !Number.isFinite(Date.parse(raw.updatedAt))) {
    throw new Error('Saved workspace data is invalid');
  }
  return raw as PersistedState<T>;
}

function readLocalPayload<T>(): PersistedState<T> | null {
  const raw = window.localStorage.getItem(STATE_KEY);
  return raw === null ? null : parsePayload<T>(JSON.parse(raw));
}

async function readIndexedPayload<T>(): Promise<PersistedState<T> | null> {
  // Browsers without IndexedDB use localStorage as their sole store.
  if (!('indexedDB' in window)) return null;
  let database: IDBDatabase | undefined;
  try {
    const opened = await openDb();
    database = opened;
    const result = await new Promise<unknown>((resolve, reject) => {
      const transaction = opened.transaction(STORE_NAME, 'readonly');
      const request = transaction.objectStore(STORE_NAME).get(STATE_KEY);
      let value: unknown;
      request.onsuccess = () => { value = request.result; };
      request.onerror = () => reject(request.error ?? new Error('Could not load workspace'));
      transaction.oncomplete = () => resolve(value);
      transaction.onerror = () => reject(transaction.error ?? new Error('Could not load workspace'));
      transaction.onabort = () => reject(transaction.error ?? new Error('Workspace read was aborted'));
    });
    return parsePayload<T>(result);
  } finally {
    database?.close();
  }
}

export type WorkspaceStorageSource = 'indexeddb' | 'localStorage' | 'empty';

export type LoadedWorkspace<T> = {
  value: T | null;
  source: WorkspaceStorageSource;
};

type SourcedPayload<T> = {
  payload: PersistedState<T>;
  source: Exclude<WorkspaceStorageSource, 'empty'>;
};

export async function loadWorkspaceWithMeta<T>(): Promise<LoadedWorkspace<T>> {
  while (activeSave || pendingSave) {
    await (pendingSave?.promise ?? activeSave)?.catch(() => undefined);
  }
  const results = await Promise.allSettled([
    readIndexedPayload<T>().then((payload): SourcedPayload<T> | null => (payload ? { payload, source: 'indexeddb' } : null)),
    Promise.resolve().then(() => readLocalPayload<T>()).then((payload): SourcedPayload<T> | null => (payload ? { payload, source: 'localStorage' } : null)),
  ]);
  const available = results.flatMap(result => (result.status === 'fulfilled' && result.value ? [result.value] : []));
  if (available.length) {
    const latest = available.reduce((selected, candidate) =>
      Date.parse(candidate.payload.updatedAt) > Date.parse(selected.payload.updatedAt) ? candidate : selected
    );
    latestTimestamp = Math.max(latestTimestamp, Date.parse(latest.payload.updatedAt));
    return { value: latest.payload.value, source: latest.source };
  }
  if (results.some(result => result.status === 'rejected')) throw new Error('本地资料读取失败，请重试或从已下载的备份恢复。');
  return { value: null, source: 'empty' };
}

export async function loadWorkspace<T>(): Promise<T | null> {
  const loaded = await loadWorkspaceWithMeta<T>();
  return loaded.value;
}
