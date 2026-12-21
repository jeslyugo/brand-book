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

/** The name at the end of a sentence, without doubling its full stop. */
const ending = (c: Client) => c.name.trim().replace(/[.!?]+$/, '');

/** "Àdùn Juice Co." → "adunjuiceco", for starter email and web addresses. */
const domain = (c: Client) =>
  c.name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '') || 'company';

const contactFields = (): LayoutField[] => [
  { key: 'email', label: 'Email', kind: 'line', max: 80, starter: (c) => `hello@${domain(c)}.com` },
  { key: 'phone', label: 'Phone', kind: 'line', max: 40, starter: () => '000 000 0000' },
  { key: 'website', label: 'Website', kind: 'line', max: 80, starter: (c) => `www.${domain(c)}.com` },
];

export const LAYOUTS: LayoutSpec[] = [
  {
    id: 'letterhead',
    name: 'Letterhead',
    description: 'An A4 letter with the logo and contact details in place.',
    section: 'In use',
    fields: [
      {
        key: 'intro',
        label: 'In a sentence',
        kind: 'text',
        max: 200,
        starter: (c) => `Every letter from ${ending(c)} starts from this page: the logo at the top, the details at the foot.`,
      },
      { key: 'address', label: 'Address', kind: 'list', max: 160, hint: 'One line each, up to three.', starter: () => 'Street address\nCity and postcode\nCountry' },
      ...contactFields(),
    ],
  },
  {
    id: 'email-signature',
    name: 'Email signature',
    description: 'The sign-off at the foot of every email.',
    section: 'In use',
    fields: [
      { key: 'intro', label: 'In a sentence', kind: 'text', max: 200, starter: () => 'One signature for everyone, so every email ends the same way.' },
      { key: 'person', label: 'Name', kind: 'line', max: 60, starter: () => 'Full Name' },
      { key: 'role', label: 'Role', kind: 'line', max: 60, starter: () => 'Founder' },
      ...contactFields(),
    ],
  },
  {
    id: 'logo-on-colour',
    name: 'Logo on colour',
    description: 'Which logo to use on each brand colour.',
    section: 'Logo',
    fields: [
      { key: 'intro', label: 'In a sentence', kind: 'text', max: 200, starter: () => 'The full-colour logo goes on light grounds. On a brand colour, use it in one colour.' },
      {
        key: 'rule',
        label: 'The rule',
        kind: 'line',
        max: 120,
        starter: () => 'Use white or black, whichever reads better. Never place the full-colour logo on a brand colour.',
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

export const lines = (text: string, max: number) =>
  text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, max);
