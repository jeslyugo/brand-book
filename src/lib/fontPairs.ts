// The six bundled heading-and-body pairs for brand books.
// Every font here is imported in src/fonts.ts, so nothing falls back.

export type FontFace = { family: string; stack: string; weight: number; name: string };
export type FontPair = { id: string; heading: FontFace; body: FontFace };

const serif = 'Georgia, serif';
const sans = 'system-ui, sans-serif';

export const FONT_PAIRS: FontPair[] = [
  {
    id: 'fraunces-inter',
    heading: { name: 'Fraunces', family: 'Fraunces Variable', stack: `'Fraunces Variable', ${serif}`, weight: 600 },
    body: { name: 'Inter', family: 'Inter Variable', stack: `'Inter Variable', ${sans}`, weight: 400 },
  },
  {
    id: 'space-inter',
    heading: { name: 'Space Grotesk', family: 'Space Grotesk', stack: `'Space Grotesk', ${sans}`, weight: 600 },
    body: { name: 'Inter', family: 'Inter Variable', stack: `'Inter Variable', ${sans}`, weight: 400 },
  },
  {
    id: 'dmserif-dmsans',
    heading: { name: 'DM Serif Display', family: 'DM Serif Display', stack: `'DM Serif Display', ${serif}`, weight: 400 },
    body: { name: 'DM Sans', family: 'DM Sans Variable', stack: `'DM Sans Variable', ${sans}`, weight: 400 },
  },
  {
    id: 'playfair-source',
    heading: { name: 'Playfair Display', family: 'Playfair Display Variable', stack: `'Playfair Display Variable', ${serif}`, weight: 700 },
    body: { name: 'Source Sans 3', family: 'Source Sans 3 Variable', stack: `'Source Sans 3 Variable', ${sans}`, weight: 400 },
  },
  {
    id: 'syne-manrope',
    heading: { name: 'Syne', family: 'Syne', stack: `'Syne', ${sans}`, weight: 700 },
    body: { name: 'Manrope', family: 'Manrope Variable', stack: `'Manrope Variable', ${sans}`, weight: 400 },
  },
  {
    id: 'instrument',
    heading: { name: 'Instrument Serif', family: 'Instrument Serif', stack: `'Instrument Serif', ${serif}`, weight: 400 },
    body: { name: 'Instrument Sans', family: 'Instrument Sans Variable', stack: `'Instrument Sans Variable', ${sans}`, weight: 400 },
  },
];

export function findPair(id: string): FontPair {
  return FONT_PAIRS.find((p) => p.id === id) ?? FONT_PAIRS[0];
}
