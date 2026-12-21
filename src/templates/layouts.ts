// The ready-made layouts a designer can add to a book. Each template draws every one of
// these in its own look (Template.layouts); the fields and starter text are shared, so
// switching templates keeps the words.
import type { Client } from '../state';

export type LayoutField = {
  key: string;
  label: string;
  /** 'line': one line. 'text': a paragraph. 'list': one item per line. */
  kind: 'line' | 'text' | 'list';
  max: number;
  hint?: string;
  starter: (client: Client) => string;
};

export type LayoutSpec = {
  id: string;
  name: string;
  description: string;
  section: string;
  fields: LayoutField[];
  /** The page's title; by default the layout's name. */
  title?: (fields: Record<string, string>) => string;
};

/** At most this many added pages per book. */
export const MAX_ADDED_PAGES = 12;

/** The name as typed, for the middle of a sentence. */
const name = (c: Client) => c.name.trim();
/** The name at the end of a sentence, without doubling its full stop. */
const ending = (c: Client) => c.name.trim().replace(/[.!?]+$/, '');

export const LAYOUTS: LayoutSpec[] = [
  {
    id: 'tone-of-voice',
    name: 'Tone of voice',
    description: 'How the brand sounds, in three words.',
    section: 'Voice',
    fields: [
      { key: 'intro', label: 'In a sentence', kind: 'text', max: 220, starter: (c) => `${name(c)} speaks plainly and warmly, like a person, not a company.` },
      {
        key: 'words',
        label: 'Three words',
        kind: 'list',
        max: 360,
        hint: 'One per line, as "Word: what it means".',
        starter: () => 'Warm: we sound like someone you know.\nClear: short words and short sentences.\nConfident: we say what we do, without shouting.',
      },
      { key: 'avoid', label: 'We never sound', kind: 'line', max: 120, starter: () => 'Stiff, salesy, or clever for its own sake.' },
    ],
  },
  {
    id: 'imagery',
    name: 'Imagery',
    description: 'What photos and illustrations should feel like.',
    section: 'Imagery',
    fields: [
      { key: 'intro', label: 'In a sentence', kind: 'text', max: 220, starter: (c) => `Pictures should feel real, bright and close to the people who use ${ending(c)}.` },
      {
        key: 'rules',
        label: 'Rules',
        kind: 'list',
        max: 360,
        hint: 'One rule per line, up to four.',
        starter: () => 'Natural light, never harsh flash.\nPeople doing real things, not posing.\nLet the brand colours show up in the scene.\nLeave room for the logo and a headline.',
      },
    ],
  },
  {
    id: 'contact',
    name: 'Contact',
    description: 'Who to ask about the brand and its files.',
    section: 'Contact',
    fields: [
      { key: 'intro', label: 'In a sentence', kind: 'text', max: 160, starter: () => 'Questions about the brand, or need a file? Get in touch.' },
      { key: 'person', label: 'Name', kind: 'line', max: 60, starter: () => 'Full Name' },
      { key: 'role', label: 'Role', kind: 'line', max: 60, starter: () => 'Brand manager' },
      { key: 'email', label: 'Email', kind: 'line', max: 80, starter: () => 'hello@company.com' },
      { key: 'phone', label: 'Phone', kind: 'line', max: 40, starter: () => '000 000 0000' },
      { key: 'website', label: 'Website', kind: 'line', max: 80, starter: () => 'www.company.com' },
    ],
  },
  {
    id: 'free-text',
    name: 'Free text',
    description: 'A page of your own words, with a title.',
    section: 'Notes',
    title: (f) => f.title?.trim() || 'Notes',
    fields: [
      { key: 'title', label: 'Title', kind: 'line', max: 48, starter: () => 'A note on the brand' },
      {
        key: 'body',
        label: 'Text',
        kind: 'text',
        max: 1400,
        hint: 'Leave an empty line between paragraphs.',
        starter: (c) =>
          `Use this page for anything the team at ${name(c)} should know that the other pages don't cover: where the brand came from, what it stands for, or how to brief a new designer.\n\nKeep it short. A page that's read beats a page that's skipped.`,
      },
    ],
  },
];

export const findLayout = (id: string) => LAYOUTS.find((l) => l.id === id);

/** A new page's text: every field's starter, so the page is never empty. */
export function starterFields(spec: LayoutSpec, client: Client): Record<string, string> {
  return Object.fromEntries(spec.fields.map((f) => [f.key, f.starter(client)]));
}

/** A field's text, or its starter when it's been cleared, so a page never prints empty. */
export function fieldText(spec: LayoutSpec, fields: Record<string, string>, key: string, client: Client): string {
  const v = fields[key];
  if (v && v.trim()) return v;
  return spec.fields.find((f) => f.key === key)?.starter(client) ?? '';
}

/** "Warm: we sound like…" → ["Warm", "we sound like…"]. */
export function splitItem(line: string): [string, string] {
  const i = line.indexOf(':');
  return i > 0 ? [line.slice(0, i).trim(), line.slice(i + 1).trim()] : [line.trim(), ''];
}

export const lines = (text: string, max: number) =>
  text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, max);

export const paragraphs = (text: string) =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
