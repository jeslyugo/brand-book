// Template 3: its design system (tokens) and its list of pages.
// Every page reads the tokens and the client's choices, never fixed values.
// Page numbers come from each page's place in the list.
//
// Look: a book of plates. Each page is a picture area running off the paper's edges, with
// its title and notes underneath, like the caption to a plate. The book's sections run down
// the right edge as thumb tabs, with the open one in the main colour. Square corners
// throughout; areas are told apart by colour, not by boxes or hairlines.
import type { CSSProperties, ReactNode } from 'react';
import { contrast, textOn } from '../lib/colour';
import type { PageDef, PageProps, Template, TemplateTokens } from './types';

const tokens: TemplateTokens = {
  page: { width: 1123, height: 794 }, // A4 landscape at 96 dpi
  grid: { columns: 12, gutter: 20 },
  colour: { light: '#FFFFFF', dark: '#14171F', muted: '#5A5F6B', line: '#C9CDD6', tint: '#ECEEF2', guide: '#08734B' },
  space: { xs: 6, sm: 12, md: 20, lg: 28, xl: 48, margin: 36 },
  type: { display: 132, headline: 54, h2: 32, h3: 20, standfirst: 17, body: 13, caption: 11, kicker: 11 },
  lineHeight: { tight: 1, snug: 1.35, body: 1.5 },
  tracking: { kicker: '0.01em', display: '-0.025em' },
  measure: 58,
  logo: { clearSpace: 0.33, minPrintMm: 22, minScreenPx: 72 },
};

/* ---------- Measures, all from tokens ---------- */

/** The thumb tabs' width. */
const railW = (t: TemplateTokens) => t.space.xl;
/** The caption under the plate: room for a three-line headline. */
const captionH = (t: TemplateTokens) => 2 * t.space.margin + 3 * t.type.headline * t.lineHeight.tight;
/** The plate: everything left of the tabs and above the caption. */
const plate = (t: TemplateTokens) => ({ w: t.page.width - railW(t), h: t.page.height - captionH(t) });
/** Fits a logo of this proportion inside a box. */
function fit(aspect: number, maxW: number, maxH: number) {
  const w = Math.min(maxW, maxH * aspect);
  return { w, h: w / aspect };
}

/**
 * The largest heading size, up to `max`, whose lines fit a box. It reckons with the widest
 * bundled heading font (Syne), so every pair fits.
 */
function fitText(text: string, w: number, h: number, max: number, leading: number) {
  const wide = 0.68;
  for (let size = max; size > 8; size--) {
    const perLine = w / (size * wide);
    let rows = 1;
    let used = 0;
    let fits = true;
    for (const word of text.split(/\s+/)) {
      if (word.length > perLine) fits = false;
      if (used && used + 1 + word.length > perLine) {
        rows++;
        used = word.length;
      } else used += (used ? 1 : 0) + word.length;
    }
    if (fits && rows * size * leading <= h) return size;
  }
  return 8;
}

/** The template's light or dark text, whichever reads better on this background. */
const inkOn = (p: PageProps, bg: string) => textOn(bg, p.tokens.colour.light, p.tokens.colour.dark).colour;

/** A hairline on colours too close to the paper to see their edge. */
function edge(p: PageProps, hex: string): string | undefined {
  return contrast(hex, p.tokens.colour.light) < 1.15 ? `inset 0 0 0 1px ${p.tokens.colour.line}` : undefined;
}

/* ---------- Furniture: one fixed style each ---------- */

/** The sheet: the page on the left, the tabs down the right. */
function Sheet({ p, rail, children }: { p: PageProps; rail: ReactNode; children: ReactNode }) {
  const t = p.tokens;
  return (
    <div
      style={{
        width: t.page.width,
        height: t.page.height,
        boxSizing: 'border-box',
        background: t.colour.light,
        color: t.colour.dark,
        fontFamily: p.fonts.body.stack,
        fontWeight: p.fonts.body.weight,
        fontSize: t.type.body,
        lineHeight: t.lineHeight.body,
        overflow: 'hidden',
        position: 'relative',
        display: 'flex',
      }}
    >
      <div style={{ width: plate(t).w, flex: 'none', display: 'flex', flexDirection: 'column', minHeight: 0 }}>{children}</div>
      <div style={{ width: railW(t), flex: 'none', display: 'flex', flexDirection: 'column' }}>{rail}</div>
    </div>
  );
}

/** The covers' tabs: the brand's other colours. */
function ColourTabs({ p }: { p: PageProps }) {
  return (
    <>
      {p.colours.slice(1).map((c, i) => (
        <div key={i} style={{ flex: 1, background: c.hex, boxShadow: edge(p, c.hex) }} />
      ))}
    </>
  );
}

function Kicker({ p, children, colour }: { p: PageProps; children: ReactNode; colour?: string }) {
  const t = p.tokens;
  return <div style={{ fontSize: t.type.kicker, lineHeight: 1.4, fontWeight: 600, letterSpacing: t.tracking.kicker, color: colour, overflowWrap: 'anywhere' }}>{children}</div>;
}

function Headline({ p, size, children, colour, style }: { p: PageProps; size?: number; children: ReactNode; colour?: string; style?: CSSProperties }) {
  const t = p.tokens;
  return (
    <div style={{ fontFamily: p.fonts.heading.stack, fontWeight: p.fonts.heading.weight, fontSize: size ?? t.type.headline, lineHeight: t.lineHeight.tight, letterSpacing: t.tracking.display, color: colour, ...style }}>
      {children}
    </div>
  );
}

function Standfirst({ p, children, small }: { p: PageProps; children: ReactNode; small?: boolean }) {
  const t = p.tokens;
  return <p style={{ margin: 0, fontSize: small ? t.type.body : t.type.standfirst, lineHeight: t.lineHeight.snug, textWrap: 'pretty', overflowWrap: 'anywhere' }}>{children}</p>;
}

/** An area of the plate, edge to edge, in one colour. Its text is readable on that colour. */
function Field({ p, bg, flex = 1, children, style }: { p: PageProps; bg: string; flex?: number; children?: ReactNode; style?: CSSProperties }) {
  return (
    <div
      style={{ flex: `${flex} 1 0`, minWidth: 0, minHeight: 0, boxSizing: 'border-box', background: bg, color: inkOn(p, bg), boxShadow: edge(p, bg), padding: p.tokens.space.margin, position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', ...style }}
    >
      {children}
    </div>
  );
}
const centred: CSSProperties = { alignItems: 'center', justifyContent: 'center' };

/** A note in the top corner of a field. */
function Corner({ p, children }: { p: PageProps; children: ReactNode }) {
  const m = p.tokens.space.margin;
  return (
    <div style={{ position: 'absolute', left: m, right: m, top: m * 0.75 }}>
      <Kicker p={p}>{children}</Kicker>
    </div>
  );
}

function Logo({ p, w, h, filter, style }: { p: PageProps; w: number; h: number; filter?: string; style?: CSSProperties }) {
  return <img src={p.client.logo.src} alt={`${p.client.name} logo`} style={{ display: 'block', width: w, height: h, objectFit: 'contain', filter, flex: 'none', ...style }} />;
}

/* ---------- Pages ---------- */

function Cover(p: PageProps) {
  const t = p.tokens;
  const main = p.colours[0];
  const { w, h } = plate(t);
  const logo = fit(p.client.logo.aspect, w * 0.5, h * 0.42);
  const foot = t.type.standfirst * t.lineHeight.snug;
  const nameH = t.page.height - h * 0.8 - 2 * t.space.margin - foot - t.space.md;
  return (
    <Sheet p={p} rail={<ColourTabs p={p} />}>
      <Field p={p} bg={t.colour.light} style={{ flex: 'none', height: h * 0.8, boxShadow: undefined, ...centred }}>
        <Corner p={p}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Brand guidelines</span>
            <span>Edition {new Date().getFullYear()}</span>
          </div>
        </Corner>
        <Logo p={p} w={logo.w} h={logo.h} />
      </Field>
      <Field p={p} bg={main.hex} style={{ justifyContent: 'space-between' }}>
        <Standfirst p={p}>Logo, colour and type, and how they work together.</Standfirst>
        <Headline p={p} size={fitText(p.client.name, w - 2 * t.space.margin, nameH, t.type.display * 1.4, t.lineHeight.tight)}>
          {p.client.name}
        </Headline>
      </Field>
    </Sheet>
  );
}

const pages: PageDef[] = [
  { id: 'cover', title: 'Cover', section: 'Cover', Page: Cover },
];

const layouts: Template['layouts'] = {};

export const template3: Template = { id: 'template-3', name: 'Template 3', tokens, pages, layouts };
