// The client being worked on. It lives in this browser tab (session storage, so a refresh
// keeps it), and every change is also saved to the signed-in account (src/brands.ts).
import { useEffect, useReducer, useRef } from 'react';
import { queueSave } from './brands';
import { MAX_ADDED_PAGES } from './templates/layouts';
import { FONT_PAIRS } from './lib/fontPairs';

export type BrandColour = { id: string; name: string; hex: string; fromLogo: boolean };

/** The client's logo, ready to show: an SVG or PNG as a data URL, plus its width ÷ height. */
export type Logo = { kind: 'svg' | 'png'; src: string; aspect: number; fileName: string };

export type Client = {
  id: string;
  name: string;
  logo: Logo;
  logoColours: string[];
  colours: BrandColour[];
  pairId: string;
  /** Which template the book uses; older clients have none and get template 1. */
  templateId?: string;
  /** When the brand was last changed, for the brands list. */
  updatedAt?: number;
  /** Pages added from ready-made layouts (src/templates/layouts.ts). */
  added?: AddedPage[];
  /** The book's page order, by fixed page id or added page uid (src/templates/compose.ts). */
  order?: string[];
};

/** A page added from a ready-made layout, with its own text. */
export type AddedPage = { uid: string; layoutId: string; fields: Record<string, string> };

export const MIN_COLOURS = 2;
export const MAX_COLOURS = 5;
const DEFAULT_NAMES = ['Primary', 'Secondary', 'Accent', 'Support', 'Neutral'];
const FALLBACKS = ['#1B1B1B', '#F4F1EA', '#8A8A8A'];

let counter = 0;
const newId = () => `c${Date.now().toString(36)}${(counter++).toString(36)}`;

/** Up to five suggested colours from the logo, topped up to two if the logo has only one. */
export function suggestColours(fromLogo: string[]): BrandColour[] {
  const picked = fromLogo.slice(0, MAX_COLOURS).map((hex, i) => ({ id: newId(), name: DEFAULT_NAMES[i], hex, fromLogo: true }));
  for (const hex of FALLBACKS) {
    if (picked.length >= MIN_COLOURS) break;
    if (!picked.some((c) => c.hex === hex)) picked.push({ id: newId(), name: DEFAULT_NAMES[picked.length], hex, fromLogo: false });
  }
  return picked;
}

export function newClient(name: string, logo: Logo, logoColours: string[]): Client {
  return { id: crypto.randomUUID(), name: name.trim(), logo, logoColours, colours: suggestColours(logoColours), pairId: FONT_PAIRS[0].id, templateId: 'template-1', updatedAt: Date.now() };
}

type Action =
  | { type: 'start'; client: Client }
  | { type: 'clear' }
  | { type: 'setColour'; id: string; patch: Partial<Pick<BrandColour, 'name' | 'hex'>> }
  | { type: 'addColour' }
  | { type: 'removeColour'; id: string }
  | { type: 'resetColours' }
  | { type: 'setPair'; pairId: string }
  | { type: 'setTemplate'; templateId: string }
  | { type: 'addPage'; page: AddedPage; order: string[] }
  | { type: 'setPageField'; uid: string; key: string; value: string }
  | { type: 'setOrder'; order: string[] }
  | { type: 'removePage'; uid: string };

export function reducer(state: Client | null, action: Action): Client | null {
  if (action.type === 'start') return action.client;
  if (action.type === 'clear' || !state) return null;
  const next = edit(state, action);
  return next === state ? state : { ...next, updatedAt: Date.now() };
}

function edit(state: Client, action: Exclude<Action, { type: 'start' } | { type: 'clear' }>): Client {
  switch (action.type) {
    case 'setColour':
      return {
        ...state,
        colours: state.colours.map((c) => (c.id === action.id ? { ...c, ...action.patch, fromLogo: action.patch.hex ? false : c.fromLogo } : c)),
      };
    case 'addColour': {
      if (state.colours.length >= MAX_COLOURS) return state;
      const unused = [...state.logoColours, ...FALLBACKS].find((hex) => !state.colours.some((c) => c.hex === hex)) ?? '#8A8A8A';
      const name = DEFAULT_NAMES.find((n) => !state.colours.some((c) => c.name === n)) ?? `Colour ${state.colours.length + 1}`;
      return { ...state, colours: [...state.colours, { id: newId(), name, hex: unused, fromLogo: state.logoColours.includes(unused) }] };
    }
    case 'removeColour':
      if (state.colours.length <= MIN_COLOURS) return state;
      return { ...state, colours: state.colours.filter((c) => c.id !== action.id) };
    case 'resetColours':
      return { ...state, colours: suggestColours(state.logoColours) };
    case 'setPair':
      return { ...state, pairId: action.pairId };
    case 'setTemplate':
      return { ...state, templateId: action.templateId };
    case 'addPage':
      if ((state.added?.length ?? 0) >= MAX_ADDED_PAGES) return state;
      return { ...state, added: [...(state.added ?? []), action.page], order: action.order };
    case 'setPageField':
      return {
        ...state,
        added: (state.added ?? []).map((a) => (a.uid === action.uid ? { ...a, fields: { ...a.fields, [action.key]: action.value } } : a)),
      };
    case 'setOrder':
      return { ...state, order: action.order };
    case 'removePage':
      return {
        ...state,
        added: (state.added ?? []).filter((a) => a.uid !== action.uid),
        order: state.order?.filter((k) => k !== action.uid),
      };
  }
}

const KEY = 'brandbook.client.v2';

function load(): Client | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Client) : null;
  } catch {
    return null;
  }
}

/** Forget the open client in this tab (on sign out). */
export function clearTabClient() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Blocked storage: nothing to clear.
  }
}

export function useClient() {
  const [client, dispatch] = useReducer(reducer, null, load);
  const seen = useRef<Client | null>(client);
  useEffect(() => {
    // Save edits, and brand-new clients; opening a saved client isn't a change.
    const prev = seen.current;
    seen.current = client;
    if (client && prev !== client && (prev?.id === client.id || client.updatedAt === undefined || Date.now() - client.updatedAt < 2000)) queueSave(client);
    try {
      if (client) sessionStorage.setItem(KEY, JSON.stringify(client));
      else sessionStorage.removeItem(KEY);
    } catch {
      // Storage full or blocked: the client still works in memory.
    }
  }, [client]);
  return [client, dispatch] as const;
}

export type ClientDispatch = ReturnType<typeof useClient>[1];
