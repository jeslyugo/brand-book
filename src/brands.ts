// The designer's clients, saved in Supabase (table public.clients, guarded by Row Level
// Security: each person reaches only their own rows). Edits save a moment after they
// happen, and retry until they land.
import { useSyncExternalStore } from 'react';
import { supabase } from './lib/supabase';
import type { Client } from './state';

const SAVE_DELAY_MS = 600;
const RETRY_MS = 5000;

type Row = {
  id: string;
  name: string;
  logo: Client['logo'];
  brand: Pick<Client, 'logoColours' | 'colours' | 'pairId' | 'templateId' | 'added' | 'order'>;
  updated_at: string;
};

const toRow = (c: Client, userId: string) => ({
  id: c.id,
  user_id: userId,
  name: c.name,
  logo: c.logo,
  brand: { logoColours: c.logoColours, colours: c.colours, pairId: c.pairId, templateId: c.templateId, added: c.added, order: c.order },
});

const fromRow = (r: Row): Client => ({
  id: r.id,
  name: r.name,
  logo: r.logo,
  logoColours: r.brand.logoColours ?? [],
  colours: r.brand.colours ?? [],
  pairId: r.brand.pairId,
  templateId: r.brand.templateId,
  added: r.brand.added,
  order: r.brand.order,
  updatedAt: Date.parse(r.updated_at),
});

export const isUuid = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

/* ---------- Save state, for "Saved / Saving… / Couldn't save" ---------- */

export type SaveState = 'saved' | 'saving' | 'error';
let saveState: SaveState = 'saved';
const listeners = new Set<() => void>();
function setSaveState(next: SaveState) {
  if (next === saveState) return;
  saveState = next;
  listeners.forEach((l) => l());
}
export function useSaveState(): SaveState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => saveState,
  );
}

/* ---------- Saving ---------- */

let pending: Client | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let writing: Promise<void> = Promise.resolve();

async function userId(): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const id = data.session?.user.id;
  if (!id) throw new Error('Not signed in');
  return id;
}

async function write(client: Client) {
  const { error } = await supabase.from('clients').upsert(toRow(client, await userId()));
  if (error) throw error;
}

/** Save this client a moment from now (later edits replace earlier ones). */
export function queueSave(client: Client) {
  pending = client;
  setSaveState('saving');
  clearTimeout(timer);
  timer = setTimeout(() => void flushSaves(), SAVE_DELAY_MS);
}

/** Write any waiting edit now. */
export function flushSaves(): Promise<void> {
  clearTimeout(timer);
  const client = pending;
  pending = null;
  if (!client) return writing;
  writing = writing.then(async () => {
    try {
      await write(client);
      if (!pending) setSaveState('saved');
    } catch {
      setSaveState('error');
      if (!pending) {
        pending = client;
        timer = setTimeout(() => void flushSaves(), RETRY_MS);
      }
    }
  });
  return writing;
}

/** Forget unsaved edits (on sign out). */
export function dropPendingSaves() {
  clearTimeout(timer);
  pending = null;
  setSaveState('saved');
}

/* ---------- Reading and deleting ---------- */

/** All of this person's clients, most recently changed first. */
export async function listBrands(): Promise<Client[]> {
  await flushSaves();
  const { data, error } = await supabase.from('clients').select('id, name, logo, brand, updated_at').order('updated_at', { ascending: false });
  if (error) throw error;
  return (data as Row[]).map(fromRow);
}

export async function deleteBrand(id: string): Promise<void> {
  await flushSaves();
  const { error } = await supabase.from('clients').delete().eq('id', id);
  if (error) throw error;
}

/* ---------- Bringing over brands made before sign-in ---------- */

const SESSION_KEY = 'brandbook.client.v2';
const OLD_DB = 'brandbook';

function readOldList(): Promise<Client[]> {
  return new Promise((resolve) => {
    if (!('indexedDB' in window)) return resolve([]);
    const req = indexedDB.open(OLD_DB);
    req.onupgradeneeded = () => {
      // There was no list in this browser; don't leave an empty database behind.
      req.transaction?.abort();
      resolve([]);
    };
    req.onerror = () => resolve([]);
    req.onsuccess = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('brands')) {
        db.close();
        return resolve([]);
      }
      const all = db.transaction('brands').objectStore('brands').getAll();
      all.onsuccess = () => {
        db.close();
        resolve(all.result as Client[]);
      };
      all.onerror = () => {
        db.close();
        resolve([]);
      };
    };
  });
}

/**
 * Copies brands this browser kept before sign-in (the open tab's client and the
 * "All brands" list) into the signed-in account, then clears the browser copy.
 * Returns how many were brought over.
 */
let importing: Promise<number> | null = null;

export function importLocalBrands(): Promise<number> {
  // One import at a time, once per page load (React may start effects twice).
  importing ??= runImport().finally(() => {
    importing = null;
  });
  return importing;
}

async function runImport(): Promise<number> {
  const found = new Map<string, Client>();
  for (const c of await readOldList()) found.set(c.id, c);
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    const tab = raw ? (JSON.parse(raw) as Client) : null;
    // A tab client with a uuid is already in an account; only older ones are brought over.
    if (tab && !isUuid(tab.id)) found.set(tab.id, tab);
  } catch {
    // Unreadable: nothing to bring over.
  }
  if (found.size === 0) return 0;

  const uid = await userId();
  const rows = [...found.values()]
    .filter((c) => c && c.name && c.logo?.src)
    .map((c) => ({
      ...toRow({ ...c, id: isUuid(c.id) ? c.id : crypto.randomUUID() }, uid),
      // Keep when it was last changed, so the list order stays true.
      ...(c.updatedAt ? { updated_at: new Date(c.updatedAt).toISOString() } : {}),
    }));
  for (const row of rows) {
    const { error } = await supabase.from('clients').upsert(row);
    if (error) throw error;
  }
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (raw && !isUuid((JSON.parse(raw) as Client).id)) sessionStorage.removeItem(SESSION_KEY);
  } catch {
    sessionStorage.removeItem(SESSION_KEY);
  }
  indexedDB.deleteDatabase(OLD_DB);
  return rows.length;
}
