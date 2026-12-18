// Every brand the designer has made, kept in this browser (IndexedDB: logos can be
// several MB each, more than local storage holds). Stage 2 moves this to their account.
import type { Client } from './state';

const DB = 'brandbook';
const STORE = 'brands';
const SAVE_DELAY_MS = 400;

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const req = work(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

/* Edits come quickly (a colour picker drag), so saving waits a moment; flushSaves() writes now. */
let pending: Client | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let writing: Promise<unknown> = Promise.resolve();

export function queueSave(client: Client) {
  pending = client;
  clearTimeout(timer);
  timer = setTimeout(() => void flushSaves(), SAVE_DELAY_MS);
}

export function flushSaves(): Promise<unknown> {
  clearTimeout(timer);
  const client = pending;
  pending = null;
  if (client) writing = writing.then(() => run('readwrite', (s) => s.put(client))).catch(() => undefined);
  return writing;
}

/** All saved brands, most recently changed first. */
export async function listBrands(): Promise<Client[]> {
  await flushSaves();
  const all = await run<Client[]>('readonly', (s) => s.getAll());
  return all.sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));
}

export async function deleteBrand(id: string): Promise<void> {
  await flushSaves();
  await run('readwrite', (s) => s.delete(id));
}
