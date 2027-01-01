// Template 3: its design system (tokens) and its list of pages.
// Every page reads the tokens and the client's choices, never fixed values.
// Page numbers come from each page's place in the list.
//
// Look: a book of plates. Each page is a picture area running off the paper's edges, with
// its title and notes underneath, like the caption to a plate. The book's sections run down
// the right edge as thumb tabs, with the open one in the main colour. Square corners
// throughout; areas are told apart by colour, not by boxes or hairlines.
import type { CSSProperties, ReactNode } from 'react';
import { contrast, rgbLabel, textOn } from '../lib/colour';
import type { PageDef, PageProps, ResolvedColour, Template, TemplateTokens } from './types';
import { fieldText, findLayout, lines } from './layouts';
import { LOGO_FILTER } from '../lib/logoVersions';

const tokens: TemplateTokens = {
  page: { width: 1123, height: 794 }, // A4 landscape at 96 dpi
  grid: { columns: 12, gutter: 20 },
  colour: { light: '#F6F7F9', dark: '#14171F', muted: '#5A5F6B', line: '#BFC4CF', tint: '#E2E5EB', guide: '#08734B' },
  space: { xs: 6, sm: 12, md: 20, lg: 28, xl: 48, margin: 36 },
  type: { display: 132, headline: 54, h2: 32, h3: 20, standfirst: 17, body: 13, caption: 11, kicker: 11 },
  lineHeight: { tight: 1, snug: 1.35, body: 1.5 },
  tracking: { kicker: '0.01em', display: '-0.025em' },
  measure: 58,
  logo: { clearSpace: 0.33, minPrintMm: 22, minScreenPx: 72 },
};

const pad = (n: number) => String(n).padStart(2, '0');

/* ---------- Measures, all from tokens ---------- */

/** The thumb tabs' width. */
const railW = (t: TemplateTokens) => t.space.xl;
/** The caption under the plate: room for a three-line headline. */
const captionH = (t: TemplateTokens) => 2 * t.space.margin + 3 * t.type.headline * t.lineHeight.tight;
/** The plate: everything left of the tabs and above the caption. */
const plate = (t: TemplateTokens) => ({ w: t.page.width - railW(t), h: t.page.height - captionH(t) });
/** One column of the caption's grid, and the width of several with their gutters. */
const cols = (t: TemplateTokens, n: number) => {
  const one = (plate(t).w - 2 * t.space.margin - (t.grid.columns - 1) * t.grid.gutter) / t.grid.columns;
  return n * one + (n - 1) * t.grid.gutter;
};
/** A millimetre at the page's own size. */
const mm = (t: TemplateTokens) => t.page.width / 297;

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

/** A one-colour logo (white or black) that reads on this background. */
function monoFilter(p: PageProps, bg: string) {
  return textOn(bg, p.tokens.colour.light, p.tokens.colour.dark).isLight ? LOGO_FILTER.white : LOGO_FILTER.black;
}

/** The template's light or dark text, whichever reads better on this background. */
const inkOn = (p: PageProps, bg: string) => textOn(bg, p.tokens.colour.light, p.tokens.colour.dark).colour;

/** The best text colour for a background: another brand colour if it reads well, else light or dark. */
function bestText(p: PageProps, bg: ResolvedColour): { name: string; hex: string; ratio: number } {
  const brand = p.colours
    .filter((c) => c.hex !== bg.hex)
    .map((c) => ({ name: c.name, hex: c.hex, ratio: contrast(bg.hex, c.hex) }))
    .sort((a, b) => b.ratio - a.ratio)[0];
  if (brand && brand.ratio >= 4.5) return brand;
  return { name: bg.text === p.tokens.colour.light ? 'Light' : 'Dark', hex: bg.text, ratio: bg.ratio };
}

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

/** The thumb tabs: the book's sections, the open one in the main colour, and the page number. */
function Tabs({ p }: { p: PageProps }) {
  const t = p.tokens;
  const main = p.colours[0];
  return (
    <>
      {sections(p).map(({ name }) => {
        const open = name === p.section;
        return (
          <div
            key={name}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: open ? main.hex : t.colour.light,
              color: open ? main.text : t.colour.muted,
              boxShadow: open ? edge(p, main.hex) : undefined,
              writingMode: 'vertical-rl',
              fontSize: t.type.kicker,
              fontWeight: 600,
              letterSpacing: t.tracking.kicker,
            }}
          >
            {name}
          </div>
        );
      })}
      <div style={{ height: railW(t), flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', background: t.colour.dark, color: t.colour.light, fontSize: t.type.body, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
        {pad(p.pageNumber)}
      </div>
    </>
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

/** The book's sections in order, with their pages. The covers and the contents aren't sections. */
function sections(p: PageProps) {
  const found: { name: string; pages: PageProps['contents'] }[] = [];
  for (const c of p.contents) {
    if (c.section === c.title) continue;
    const s = found.find((f) => f.name === c.section);
    if (s) s.pages.push(c);
    else found.push({ name: c.section, pages: [c] });
  }
  return found;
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

function Body({ p, children, colour }: { p: PageProps; children: ReactNode; colour?: string }) {
  return <p style={{ margin: 0, maxWidth: `${p.tokens.measure}ch`, color: colour, textWrap: 'pretty', overflowWrap: 'anywhere' }}>{children}</p>;
}

function Caption({ p, children, colour, style }: { p: PageProps; children: ReactNode; colour?: string; style?: CSSProperties }) {
  return <div style={{ fontSize: p.tokens.type.caption, lineHeight: 1.4, color: colour ?? p.tokens.colour.muted, overflowWrap: 'anywhere', ...style }}>{children}</div>;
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

/** Label and value pairs, in two columns. */
function Notes({ p, rows }: { p: PageProps; rows: [string, ReactNode][] }) {
  const t = p.tokens;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: t.grid.gutter, rowGap: t.space.sm }}>
      {rows.map(([label, value]) => (
        <div key={label} style={{ minWidth: 0, lineHeight: t.lineHeight.snug }}>
          <Caption p={p}>{label}</Caption>
          <div style={{ overflowWrap: 'anywhere' }}>{value}</div>
        </div>
      ))}
    </div>
  );
}

/** A standard page: the plate, then its caption of title, standfirst and notes. */
function Plate({ p, standfirst, notes, children, style }: { p: PageProps; standfirst: string; notes: ReactNode; children: ReactNode; style?: CSSProperties }) {
  const t = p.tokens;
  const tall = captionH(t) - 2 * t.space.margin;
  return (
    <Sheet p={p} rail={<Tabs p={p} />}>
      <div style={{ height: plate(t).h, flex: 'none', display: 'flex', overflow: 'hidden', ...style }}>{children}</div>
      <div style={{ flex: 1, minHeight: 0, padding: t.space.margin, display: 'grid', gridTemplateColumns: `${cols(t, 5)}px ${cols(t, 3)}px ${cols(t, 4)}px`, columnGap: t.grid.gutter }}>
        <Headline p={p} size={fitText(p.title, cols(t, 5), tall, t.type.headline, t.lineHeight.tight)}>
          {p.title}
        </Headline>
        <Standfirst p={p} small={standfirst.length > 130}>
          {standfirst}
        </Standfirst>
        <div>{notes}</div>
      </div>
    </Sheet>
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

function Contents(p: PageProps) {
  const t = p.tokens;
  const all = sections(p);
  const colW = plate(t).w / all.length - 2 * t.space.md;
  const numberW = t.type.caption * 2;
  const titleW = colW - numberW - t.space.sm;
  // Rows wrap in a short book and tighten to one line each in a long one (added pages).
  const room = plate(t).h - 2 * t.space.margin - t.type.h2 - t.space.lg;
  const most = Math.max(...all.map((s) => s.pages.length));
  const longest = Math.max(...all.flatMap((s) => s.pages.map((c) => c.title.length)));
  const rowH = room / most;
  const roomy = rowH >= 2 * t.type.h3 * t.lineHeight.snug;
  const size = roomy ? t.type.h3 : Math.min(t.type.h3, rowH / t.lineHeight.body, titleW / (longest * 0.66));
  return (
    <Plate
      p={p}
      standfirst={`Everything needed to use the ${p.client.name} brand consistently, in ${p.contents.length} pages.`}
      notes={<Body p={p}>The tabs on the right edge show which part of the book you are in.</Body>}
    >
      {all.map((s, i) => (
        <Field key={s.name} p={p} bg={p.colours[i % p.colours.length].hex} style={{ padding: `${t.space.margin}px ${t.space.md}px`, gap: t.space.lg }}>
          <Headline p={p} size={t.type.h2}>
            {s.name}
          </Headline>
          <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: roomy ? t.space.sm : 0 }}>
            {s.pages.map((c) => (
              <li key={c.number} style={{ display: 'flex', alignItems: 'baseline', gap: t.space.sm, fontSize: size, lineHeight: roomy ? t.lineHeight.snug : t.lineHeight.body, whiteSpace: roomy ? undefined : 'nowrap' }}>
                <span style={{ width: numberW, flex: 'none', fontSize: Math.min(size, t.type.caption), fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{pad(c.number)}</span>
                <span>{c.title}</span>
              </li>
            ))}
          </ol>
        </Field>
      ))}
    </Plate>
  );
}

function LogoPage(p: PageProps) {
  const t = p.tokens;
  const main = p.colours[0];
  const { w, h } = plate(t);
  const big = fit(p.client.logo.aspect, w * 0.36, h * 0.5);
  const small = fit(p.client.logo.aspect, w * 0.16, h * 0.24);
  return (
    <Plate
      p={p}
      standfirst="The logo is the brand’s signature. Use the supplied files exactly as they are."
      notes={<Body p={p}>On a colour, use the logo in one colour: white or black, whichever is easier to see. Never redraw, recolour, stretch or rotate it.</Body>}
    >
      <Field p={p} bg={t.colour.tint} flex={2} style={centred}>
        <Corner p={p}>Full colour, on a light ground</Corner>
        <Logo p={p} w={big.w} h={big.h} />
      </Field>
      {[
        { bg: main.hex, label: `One colour, on ${main.name}` },
        { bg: t.colour.dark, label: 'One colour, on dark' },
      ].map((v) => (
        <Field key={v.label} p={p} bg={v.bg} style={centred}>
          <Corner p={p}>{v.label}</Corner>
          <Logo p={p} w={small.w} h={small.h} filter={monoFilter(p, v.bg)} />
        </Field>
      ))}
    </Plate>
  );
}

function Construction(p: PageProps) {
  const t = p.tokens;
  const { w, h } = plate(t);
  const aspect = p.client.logo.aspect;
  const box = fit(aspect, w * 0.52, h * 0.52);
  const unit = box.h / 4; // x: a quarter of the logo's height
  const across = box.w / unit;
  const x0 = (w - box.w) / 2;
  const y0 = (h - box.h) / 2;
  // The logo's own grid, carried across the whole plate.
  const grid: ReactNode[] = [];
  for (let x = x0 % unit; x < w; x += unit) grid.push(<line key={`v${x}`} x1={x} y1={0} x2={x} y2={h} />);
  for (let y = y0 % unit; y < h; y += unit) grid.push(<line key={`h${y}`} x1={0} y1={y} x2={w} y2={y} />);
  const label = (x: number, y: number, text: string) => (
    <g>
      <rect x={x - t.space.md} y={y - t.type.body} width={2 * t.space.md} height={2 * t.type.body} fill={t.colour.guide} />
      <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fill={t.colour.light} fontSize={t.type.body} fontWeight={600} fontFamily="inherit">
        {text}
      </text>
    </g>
  );
  return (
    <Plate
      p={p}
      standfirst="The logo sits on a simple grid. Keeping its proportions keeps it recognisable at every size."
      notes={
        <Notes
          p={p}
          rows={[
            ['Grid unit', 'x = ¼ of the height'],
            ['Height', '4x'],
            ['Width', `${across.toFixed(1)}x`],
            ['Proportion', `${aspect.toFixed(2)} : 1`],
          ]}
        />
      }
    >
      <Field p={p} bg={t.colour.tint} style={{ padding: 0, ...centred }}>
        <svg width={w} height={h} style={{ position: 'absolute', inset: 0 }} aria-hidden="true">
          <g stroke={t.colour.guide} strokeWidth={0.75} opacity={0.28}>
            {grid}
          </g>
        </svg>
        <Logo p={p} w={box.w} h={box.h} style={{ position: 'relative' }} />
        <svg width={w} height={h} style={{ position: 'absolute', inset: 0 }} aria-hidden="true">
          <rect x={x0} y={y0} width={box.w} height={box.h} fill="none" stroke={t.colour.guide} strokeWidth={1.5} />
          {label(x0 + box.w / 2, y0 - unit, `${across.toFixed(1)}x`)}
          {label(x0 + box.w + unit, y0 + box.h / 2, '4x')}
        </svg>
      </Field>
    </Plate>
  );
}

function ClearSpace(p: PageProps) {
  const t = p.tokens;
  const { w, h } = plate(t);
  const aspect = p.client.logo.aspect;
  const box = fit(aspect, w * 0.36, h * 0.4);
  const x = box.h * t.logo.clearSpace;
  const share = `${Math.round(t.logo.clearSpace * 100)}% of the logo’s height`;
  const side = (style: CSSProperties) => (
    <span style={{ position: 'absolute', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: t.type.body, fontWeight: 600, lineHeight: 1, color: t.colour.guide, ...style }}>x</span>
  );
  const sizes = [
    { label: `In print, ${t.logo.minPrintMm} mm wide`, w: t.logo.minPrintMm * mm(t) },
    { label: `On screen, ${t.logo.minScreenPx} px wide`, w: t.logo.minScreenPx },
  ];
  return (
    <Plate
      p={p}
      standfirst="Give the logo room to breathe, and never use it smaller than it can be read."
      notes={
        <Notes
          p={p}
          rows={[
            ['Clear space', `x = ${share}, on every side`],
            ['In print', `At least ${t.logo.minPrintMm} mm wide`],
            ['On screen', `At least ${t.logo.minScreenPx} px wide`],
            ['Any smaller', 'Details fill in and the logo stops reading'],
          ]}
        />
      }
    >
      <Field p={p} bg={t.colour.tint} flex={2} style={centred}>
        <Corner p={p}>Clear space</Corner>
        <div style={{ position: 'relative', padding: x, background: `${t.colour.guide}2E` }}>
          <div style={{ background: t.colour.tint }}>
            <Logo p={p} w={box.w} h={box.h} />
          </div>
          {side({ top: 0, left: 0, right: 0, height: x })}
          {side({ bottom: 0, left: 0, right: 0, height: x })}
          {side({ left: 0, top: 0, bottom: 0, width: x })}
          {side({ right: 0, top: 0, bottom: 0, width: x })}
        </div>
      </Field>
      <Field p={p} bg={t.colour.light} style={{ justifyContent: 'center', gap: t.space.xl }}>
        <Corner p={p}>Smallest sizes, at true size on A4</Corner>
        {sizes.map((s) => (
          <div key={s.label} style={{ display: 'flex', flexDirection: 'column', gap: t.space.sm }}>
            <Logo p={p} w={s.w} h={s.w / aspect} />
            <Caption p={p}>{s.label}</Caption>
          </div>
        ))}
      </Field>
    </Plate>
  );
}

function Misuse(p: PageProps) {
  const t = p.tokens;
  const main = p.colours[0];
  const { w, h } = plate(t);
  const s = fit(p.client.logo.aspect, w * 0.15, h * 0.17);
  const cases: { label: string; bg?: string; logo?: CSSProperties; filter?: string }[] = [
    { label: 'Don’t stretch or squash it', logo: { transform: 'scaleX(1.5)' } },
    { label: 'Don’t rotate it', logo: { transform: 'rotate(-16deg)' } },
    { label: 'Don’t change its colours', filter: 'hue-rotate(150deg) saturate(1.4)' },
    { label: 'Don’t add shadows or effects', filter: `drop-shadow(6px 8px 4px ${t.colour.dark}80)` },
    { label: 'Don’t place it where it gets lost', bg: main.hex, logo: { opacity: 0.85 } },
    { label: 'Don’t crop it' },
  ];
  return (
    <Plate
      p={p}
      standfirst="Each of these weakens the logo. If something looks off, go back to the original files."
      notes={<Body p={p}>Need a version you don’t have? Ask for it. A new file made properly takes less time than putting a bad one right.</Body>}
      style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gridTemplateRows: 'repeat(2, minmax(0, 1fr))' }}
    >
      {cases.map((c, i) => {
        const crop = i === cases.length - 1;
        return (
          // A chequerboard of the two quiet grounds keeps the six apart without lines.
          <Field key={c.label} p={p} bg={c.bg ?? (i % 2 ? t.colour.light : t.colour.tint)} style={{ boxShadow: undefined, ...centred }}>
            <div style={{ position: 'absolute', left: t.space.md, right: t.space.md, top: t.space.md, display: 'flex', alignItems: 'center', gap: t.space.sm }}>
              <svg width={t.type.body} height={t.type.body} viewBox="0 0 12 12" aria-hidden="true" style={{ flex: 'none' }}>
                <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="2.4" />
              </svg>
              <Kicker p={p}>{c.label}</Kicker>
            </div>
            <div style={{ marginTop: t.space.md, ...(crop ? { width: s.w * 0.62, height: s.h * 0.72, overflow: 'hidden', outline: `1.5px dashed ${t.colour.muted}` } : {}) }}>
              <Logo p={p} w={s.w} h={s.h} filter={c.filter} style={c.logo} />
            </div>
          </Field>
        );
      })}
    </Plate>
  );
}

function ColoursPage(p: PageProps) {
  const t = p.tokens;
  const n = p.colours.length;
  const parts = n + 1; // the main colour is twice as wide as the rest
  const nameH = 3 * t.type.h2;
  return (
    <Plate
      p={p}
      standfirst={`${n} colours make up the ${p.client.name} palette. Always use these exact codes.`}
      notes={<Body p={p}>Use HEX on screen: websites, posts and slides. Use RGB where an app asks for three numbers.</Body>}
    >
      {p.colours.map((c, i) => {
        const wide = i === 0;
        const room = (plate(t).w * (wide ? 2 : 1)) / parts - 2 * t.space.md;
        return (
          <Field key={i} p={p} bg={c.hex} flex={wide ? 2 : 1} style={{ padding: `${t.space.margin * 0.75}px ${t.space.md}px ${t.space.margin}px`, justifyContent: 'space-between' }}>
            <Kicker p={p}>{wide ? 'Main colour' : `Colour ${i + 1}`}</Kicker>
            <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.md }}>
              <Headline p={p} size={fitText(c.name, room, nameH, wide ? t.type.headline : t.type.h2, t.lineHeight.tight)}>
                {c.name}
              </Headline>
              <div style={{ fontVariantNumeric: 'tabular-nums' }}>
                <div style={{ fontWeight: 600 }}>{c.hex}</div>
                <div>{rgbLabel(c.hex)}</div>
              </div>
            </div>
          </Field>
        );
      })}
    </Plate>
  );
}

/** How much of a page each colour takes, in whole per cents that add up to 100. */
const SHARES: Record<number, number[]> = { 2: [60, 40], 3: [60, 25, 15], 4: [60, 25, 8, 7], 5: [60, 25, 5, 5, 5] };

function ColoursInUse(p: PageProps) {
  const t = p.tokens;
  const shares = SHARES[p.colours.length] ?? p.colours.map(() => 100 / p.colours.length);
  const strip: CSSProperties = { background: t.colour.light, padding: `${t.space.sm}px ${t.space.margin}px`, flex: 'none' };
  return (
    <Plate
      p={p}
      standfirst="How much of each colour to use, and which pairs keep text easy to read."
      notes={<Body p={p}>Text needs a contrast of at least 4.5 : 1 to be easy to read. Large headlines can go down to 3 : 1.</Body>}
      style={{ flexDirection: 'column' }}
    >
      <div style={strip}>
        <Kicker p={p}>How much: the share of a page, a post or a slide</Kicker>
      </div>
      <div style={{ flex: '2 1 0', display: 'flex', minHeight: 0 }}>
        {p.colours.map((c, i) => (
          <Field key={i} p={p} bg={c.hex} flex={shares[i]} style={{ padding: `${t.space.md}px 0 ${t.space.md}px ${i === 0 ? t.space.margin : t.space.sm}px`, justifyContent: 'flex-end' }}>
            <Headline p={p} size={i === 0 ? t.type.headline : t.type.h3}>
              {Math.round(shares[i])}%
            </Headline>
          </Field>
        ))}
      </div>
      <div style={strip}>
        <Kicker p={p}>Which pairs: the best text colour on each one</Kicker>
      </div>
      <div style={{ flex: '3 1 0', display: 'flex', minHeight: 0 }}>
        {p.colours.map((c, i) => {
          const fg = bestText(p, c);
          return (
            <Field key={i} p={p} bg={c.hex} style={{ color: fg.hex, padding: `${t.space.md}px ${t.space.md}px ${t.space.md}px ${i === 0 ? t.space.margin : t.space.md}px`, justifyContent: 'space-between' }}>
              <Headline p={p} size={t.type.headline * 1.5}>
                Aa
              </Headline>
              <div>
                <Kicker p={p}>
                  {fg.name} on {c.name}
                </Kicker>
                <Caption p={p} colour={fg.hex}>
                  Contrast {fg.ratio.toFixed(1)} : 1
                </Caption>
              </div>
            </Field>
          );
        })}
      </div>
    </Plate>
  );
}

function TypographyPage(p: PageProps) {
  const t = p.tokens;
  const main = p.colours[0];
  const faces = [
    { role: 'Headlines', face: p.fonts.heading, bg: main.hex },
    { role: 'Everything people read closely', face: p.fonts.body, bg: t.colour.tint },
  ];
  return (
    <Plate
      p={p}
      standfirst="Two typefaces: one for headlines, one for everything people read closely."
      notes={
        <Body p={p}>
          Headlines are set in {p.fonts.heading.name}. Paragraphs, captions and labels are set in {p.fonts.body.name}.
        </Body>
      }
    >
      {faces.map(({ role, face, bg }) => {
        const set: CSSProperties = { fontFamily: face.stack, fontWeight: face.weight };
        return (
          <Field key={role} p={p} bg={bg} style={{ justifyContent: 'space-between', paddingTop: t.space.margin * 0.75 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.md }}>
              <Kicker p={p}>{role}</Kicker>
              <div style={{ ...set, fontSize: t.type.h2, lineHeight: t.lineHeight.tight }}>{face.name}</div>
              <div style={{ ...set, fontSize: t.type.standfirst, lineHeight: t.lineHeight.body, overflowWrap: 'anywhere' }}>
                ABCDEFGHIJKLMNOPQRSTUVWXYZ
                <br />
                abcdefghijklmnopqrstuvwxyz
                <br />
                0123456789 &amp; ! ? ( ) @
              </div>
            </div>
            <div style={{ ...set, fontSize: t.type.display * 2, lineHeight: 0.8, letterSpacing: t.tracking.display }}>Aa</div>
          </Field>
        );
      })}
    </Plate>
  );
}

function TypeSizes(p: PageProps) {
  const t = p.tokens;
  const main = p.colours[0];
  const { heading, body } = p.fonts;
  const sizes = [
    { name: 'Display', size: t.type.display, face: heading, use: 'Covers' },
    { name: 'Headline', size: t.type.headline, face: heading, use: 'Page titles' },
    { name: 'Subhead', size: t.type.h2, face: heading, use: 'Parts of a page' },
    { name: 'Title', size: t.type.h3, face: heading, use: 'Short lists' },
    { name: 'Standfirst', size: t.type.standfirst, face: body, use: 'Opening lines' },
    { name: 'Body', size: t.type.body, face: body, use: 'Paragraphs' },
    { name: 'Caption', size: t.type.caption, face: body, use: 'Labels' },
  ];
  const sample = 'Set the scene';
  const half = plate(t).w / 2 - 2 * t.space.margin;
  return (
    <Plate
      p={p}
      standfirst="A fixed set of sizes keeps every page, post and slide consistent."
      notes={
        <Body p={p}>
          Headings in {heading.name}, text in {body.name}. Sizes are in points for print; on screen, keep the same steps.
        </Body>
      }
      style={{ flexDirection: 'column' }}
    >
      <Field p={p} bg={t.colour.tint} flex={3} style={{ paddingTop: t.space.margin * 0.75, justifyContent: 'space-between' }}>
        <Kicker p={p}>Seven sizes on one line</Kicker>
        <div style={{ display: 'grid', gridTemplateColumns: '2.6fr 1.3fr repeat(5, 1fr)', columnGap: t.space.sm, alignItems: 'baseline' }}>
          {sizes.map((s) => (
            <div key={s.name} style={{ fontFamily: s.face.stack, fontWeight: s.face.weight, fontSize: s.size, lineHeight: t.lineHeight.tight, letterSpacing: s.face === heading ? t.tracking.display : undefined }}>Aa</div>
          ))}
          {sizes.map((s) => (
            <div key={s.name} style={{ paddingTop: t.space.md, lineHeight: t.lineHeight.snug }}>
              <div style={{ fontWeight: 600 }}>{Math.round(s.size * 0.75)} pt</div>
              <div>{s.name}</div>
              <Caption p={p}>{s.use}</Caption>
            </div>
          ))}
        </div>
      </Field>
      <Field p={p} bg={main.hex} flex={2} style={{ paddingTop: t.space.margin * 0.75, justifyContent: 'space-between' }}>
        <Kicker p={p}>Four of them together</Kicker>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 2 * t.space.margin, alignItems: 'end' }}>
          <Headline p={p} size={fitText(sample, half, 2 * t.type.headline, t.type.headline, t.lineHeight.tight)}>
            {sample}
          </Headline>
          <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.sm }}>
            <Standfirst p={p}>A standfirst sums up the page in a sentence or two.</Standfirst>
            <Body p={p}>Body text carries the detail, at a size that is easy to read.</Body>
            <Caption p={p} colour={main.text}>
              Captions label pictures and small details.
            </Caption>
          </div>
        </div>
      </Field>
    </Plate>
  );
}

function BusinessCard(p: PageProps) {
  const t = p.tokens;
  const main = p.colours[0];
  const second = p.colours[1] ?? main;
  const cardW = cols(t, 5);
  const cardH = cardW * (55 / 85);
  const front = fit(p.client.logo.aspect, cardW * 0.42, cardH * 0.26);
  const back = fit(p.client.logo.aspect, cardW * 0.5, cardH * 0.46);
  const card: CSSProperties = { width: cardW, height: cardH, boxSizing: 'border-box', padding: t.space.lg, display: 'flex' };
  const ink = inkOn(p, second.hex);
  return (
    <Plate
      p={p}
      standfirst="Front and back, at 85 × 55 mm. The front carries the details; the back carries the brand."
      notes={
        <Notes
          p={p}
          rows={[
            ['Size', '85 × 55 mm, 3 mm bleed'],
            ['Type', '7–8 pt, name in the headline font'],
            ['Front', 'Full-colour logo on a light ground'],
            ['Back', `One-colour logo on ${main.name}`],
          ]}
        />
      }
    >
      <Field p={p} bg={second.hex} style={{ flexDirection: 'row', gap: t.space.xl, ...centred }}>
        {/* The pair steps down the plate, front first. */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.sm, marginBottom: 2 * t.space.xl }}>
          <div style={{ ...card, background: t.colour.light, color: t.colour.dark, boxShadow: contrast(second.hex, t.colour.light) < 1.3 ? `0 0 0 1px ${t.colour.line}` : undefined, flexDirection: 'column', justifyContent: 'space-between' }}>
            <Logo p={p} w={front.w} h={front.h} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: t.space.sm, fontSize: t.type.caption, lineHeight: t.lineHeight.snug }}>
              <div>
                <Headline p={p} size={t.type.h3}>
                  Full Name
                </Headline>
                <div style={{ marginTop: t.space.xs }}>Job title</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                name@company.com
                <br />
                000 000 0000
              </div>
            </div>
          </div>
          <Kicker p={p} colour={ink}>
            Front
          </Kicker>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.sm, marginTop: 2 * t.space.xl }}>
          <div style={{ ...card, background: main.hex, boxShadow: contrast(second.hex, main.hex) < 1.3 ? `0 0 0 1px ${ink}40` : undefined, ...centred }}>
            <Logo p={p} w={back.w} h={back.h} filter={monoFilter(p, main.hex)} />
          </div>
          <Kicker p={p} colour={ink}>
            Back
          </Kicker>
        </div>
      </Field>
    </Plate>
  );
}

function SocialPost(p: PageProps) {
  const t = p.tokens;
  const main = p.colours[0];
  const second = p.colours[1] ?? main;
  const name = p.client.name.replace(/[.!?]+$/, '');
  // Post, story and link picture share one foot, at their true proportions.
  const gap = t.space.lg;
  const tall = plate(t).h - 2 * t.space.margin - t.type.kicker * 1.4 - t.space.sm;
  const room = plate(t).w - 2 * t.space.margin - 2 * gap;
  const post = Math.min(tall * 0.84, (room - tall * (9 / 16)) * 0.48);
  const linkW = room - post - tall * (9 / 16);
  const formats = [
    { label: 'Post · 1080 × 1080 px', w: post, h: post, ground: main, text: `Hello from ${name}.`, max: t.type.headline },
    { label: 'Story · 1080 × 1920 px', w: tall * (9 / 16), h: tall, ground: second, text: 'Coming soon.', max: t.type.headline },
    { label: 'Link picture · 1200 × 630 px', w: linkW, h: linkW * (630 / 1200), ground: main, text: 'Come and see what’s new.', max: t.type.h2 },
  ];
  return (
    <Plate
      p={p}
      standfirst="One message per picture, one brand colour behind it, and the logo at the top."
      notes={
        <Notes
          p={p}
          rows={[
            ['Posts', `${main.name} behind, one headline`],
            ['Stories', `${second.name} behind`],
            ['Logo', 'One colour, top left'],
            ['Type', `Headlines in ${p.fonts.heading.name}`],
          ]}
        />
      }
    >
      <Field p={p} bg={t.colour.tint} style={{ flexDirection: 'row', alignItems: 'flex-end', gap }}>
        {formats.map((f) => {
          const inner = f.w - 2 * t.space.md;
          const mark = fit(p.client.logo.aspect, inner * 0.5, f.h * 0.16);
          return (
            <div key={f.label} style={{ flex: 'none', display: 'flex', flexDirection: 'column', gap: t.space.sm }}>
              <div style={{ width: f.w, height: f.h, boxSizing: 'border-box', padding: t.space.md, background: f.ground.hex, color: f.ground.text, boxShadow: edge(p, f.ground.hex), display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <Logo p={p} w={mark.w} h={mark.h} filter={monoFilter(p, f.ground.hex)} />
                <Headline p={p} size={fitText(f.text, inner, f.h - mark.h - 3 * t.space.md, f.max, t.lineHeight.tight)}>
                  {f.text}
                </Headline>
              </div>
              <Kicker p={p}>{f.label}</Kicker>
            </div>
          );
        })}
      </Field>
    </Plate>
  );
}

function BackCover(p: PageProps) {
  const t = p.tokens;
  const main = p.colours[0];
  const logo = fit(p.client.logo.aspect, plate(t).w * 0.4, t.page.height * 0.32);
  return (
    <Sheet p={p} rail={<ColourTabs p={p} />}>
      <Field p={p} bg={main.hex} style={{ justifyContent: 'space-between' }}>
        <Logo p={p} w={logo.w} h={logo.h} filter={monoFilter(p, main.hex)} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: t.grid.gutter }}>
          <Headline p={p} size={fitText(p.client.name, cols(t, 9), 2 * t.type.h2, t.type.h2, t.lineHeight.tight)}>
            {p.client.name}
          </Headline>
          <Kicker p={p}>Edition {new Date().getFullYear()}</Kicker>
        </div>
      </Field>
    </Sheet>
  );
}

/* ---------- Ready-made layouts (src/templates/layouts.ts), in this template's look ---------- */

/** An added page's text for one field, or its starter if it's been cleared. */
function field(p: PageProps, layoutId: string) {
  const spec = findLayout(layoutId)!;
  return (key: string) => fieldText(spec, p.fields, key, p.client);
}

/** Bars standing in for running text on a mock-up. */
function TextLines({ p, widths }: { p: PageProps; widths: number[] }) {
  const t = p.tokens;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.xs }}>
      {widths.map((w, i) => (
        <div key={i} style={{ height: t.space.xs / 2, width: `${w}%`, background: t.colour.line }} />
      ))}
    </div>
  );
}

function Letterhead(p: PageProps) {
  const t = p.tokens;
  const f = field(p, 'letterhead');
  const main = p.colours[0];
  const address = lines(f('address'), 3);
  const sheetH = plate(t).h - 2 * t.space.lg;
  const sheetW = sheetH / Math.SQRT2;
  const mark = fit(p.client.logo.aspect, sheetW * (40 / 210), sheetH * 0.09);
  const details = [f('email'), f('phone'), f('website')];
  return (
    <Plate
      p={p}
      standfirst={f('intro')}
      notes={
        <Notes
          p={p}
          rows={[
            ['Size', 'A4, 210 × 297 mm'],
            ['Logo', 'Top left, up to 40 mm wide'],
            ['Letter', `${p.fonts.body.name} at 10 pt`],
            ['Margins', '20 mm all round'],
          ]}
        />
      }
    >
      <Field p={p} bg={t.colour.tint} flex={3} style={{ padding: t.space.lg, ...centred }}>
        <div style={{ width: sheetW, height: sheetH, boxSizing: 'border-box', background: t.colour.light, color: t.colour.dark, padding: sheetW * (20 / 210), display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <Logo p={p} w={mark.w} h={mark.h} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.md }}>
            <TextLines p={p} widths={[32, 24]} />
            <TextLines p={p} widths={[100, 96, 100, 88, 100, 62]} />
            <TextLines p={p} widths={[100, 92, 97, 70]} />
            <TextLines p={p} widths={[26]} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: t.space.sm, fontSize: t.type.caption * 0.64, lineHeight: t.lineHeight.snug, overflowWrap: 'anywhere' }}>
            {[address, details].map((col, i) => (
              <div key={i}>
                {col.map((l, j) => (
                  <div key={j}>{l}</div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </Field>
      <Field p={p} bg={main.hex} flex={2} style={{ justifyContent: 'space-between', paddingTop: t.space.margin * 0.75 }}>
        <Kicker p={p}>The details at the foot</Kicker>
        <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.md, fontSize: t.type.standfirst, lineHeight: t.lineHeight.snug, overflowWrap: 'anywhere' }}>
          {[address, details].map((col, i) => (
            <div key={i}>
              {col.map((l, j) => (
                <div key={j}>{l}</div>
              ))}
            </div>
          ))}
        </div>
      </Field>
    </Plate>
  );
}

function EmailSignature(p: PageProps) {
  const t = p.tokens;
  const f = field(p, 'email-signature');
  const main = p.colours[0];
  const { h } = plate(t);
  const tile = h * 0.24;
  const mark = fit(p.client.logo.aspect, tile * 0.76, tile * 0.6);
  return (
    <Plate
      p={p}
      standfirst={f('intro')}
      notes={
        <Notes
          p={p}
          rows={[
            ['Width', 'Up to 600 px'],
            ['Logo', `One colour on ${main.name}`],
            ['Name', `${p.fonts.heading.name}, or Georgia`],
            ['Details', `${p.fonts.body.name}, or Arial`],
          ]}
        />
      }
    >
      {/* The message runs off the top of the plate; its sign-off is what matters here. */}
      <Field p={p} bg={t.colour.tint} style={{ padding: `0 0 ${t.space.xl}px`, alignItems: 'center' }}>
        <div style={{ width: cols(t, 8), flex: 1, boxSizing: 'border-box', background: t.colour.light, color: t.colour.dark, padding: t.space.margin, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: t.space.md }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.lg }}>
            <TextLines p={p} widths={[100, 94, 98, 58]} />
            <TextLines p={p} widths={[96, 100, 91, 97, 40]} />
            <TextLines p={p} widths={[18]} />
          </div>
          <div style={{ display: 'flex', gap: t.space.md }}>
            <div style={{ width: tile, height: tile, flex: 'none', background: main.hex, boxShadow: edge(p, main.hex), display: 'flex', ...centred }}>
              <Logo p={p} w={mark.w} h={mark.h} filter={monoFilter(p, main.hex)} />
            </div>
            <div style={{ minWidth: 0, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', overflowWrap: 'anywhere' }}>
              <div>
                <Headline p={p} size={fitText(f('person'), cols(t, 8) - 2 * t.space.margin - tile - t.space.md, 2 * t.type.h3 * 1.3, t.type.h2, t.lineHeight.tight)}>
                  {f('person')}
                </Headline>
                <div style={{ color: t.colour.muted, marginTop: t.space.xs }}>{f('role')}</div>
              </div>
              <div style={{ lineHeight: t.lineHeight.snug }}>
                <div>{f('phone')}</div>
                <div>{f('email')}</div>
                <div>{f('website')}</div>
              </div>
            </div>
          </div>
        </div>
      </Field>
    </Plate>
  );
}

function LogoOnColour(p: PageProps) {
  const t = p.tokens;
  const f = field(p, 'logo-on-colour');
  const grounds = [{ name: 'Light', hex: t.colour.light }, ...p.colours, { name: 'Dark', hex: t.colour.dark }];
  const { w, h } = plate(t);
  const mark = fit(p.client.logo.aspect, w / grounds.length - 2 * t.space.md, h * 0.26);
  return (
    <Plate
      p={p}
      standfirst={f('intro')}
      notes={
        <div>
          <Caption p={p}>The rule</Caption>
          <Body p={p}>{f('rule')}</Body>
        </div>
      }
    >
      {grounds.map((g, i) => {
        const full = i === 0;
        const white = inkOn(p, g.hex) === t.colour.light;
        return (
          <Field key={i} p={p} bg={g.hex} style={{ padding: `${t.space.margin * 0.75}px ${t.space.md}px ${t.space.margin}px`, justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Kicker p={p}>{g.name}</Kicker>
            <Logo p={p} w={mark.w} h={mark.h} filter={full ? undefined : monoFilter(p, g.hex)} style={{ alignSelf: 'center' }} />
            <div>{full ? 'Full colour' : white ? 'White logo' : 'Black logo'}</div>
          </Field>
        );
      })}
    </Plate>
  );
}

const pages: PageDef[] = [
  { id: 'cover', title: 'Cover', section: 'Cover', Page: Cover },
  { id: 'contents', title: 'Contents', section: 'Contents', Page: Contents },
  { id: 'logo', title: 'The logo', section: 'Logo', Page: LogoPage },
  { id: 'construction', title: 'Logo construction', section: 'Logo', Page: Construction },
  { id: 'clear-space', title: 'Clear space and size', section: 'Logo', Page: ClearSpace },
  { id: 'misuse', title: 'Wrong ways to use the logo', section: 'Logo', Page: Misuse },
  { id: 'colours', title: 'Colour palette', section: 'Colour', Page: ColoursPage },
  { id: 'colours-in-use', title: 'Colours in use', section: 'Colour', Page: ColoursInUse },
  { id: 'typography', title: 'Typography', section: 'Type', Page: TypographyPage },
  { id: 'type-sizes', title: 'Type sizes', section: 'Type', Page: TypeSizes },
  { id: 'business-card', title: 'Business card', section: 'In use', Page: BusinessCard },
  { id: 'social-post', title: 'Social post', section: 'In use', Page: SocialPost },
  { id: 'back-cover', title: 'Back cover', section: 'Back cover', Page: BackCover },
];

const layouts: Template['layouts'] = { letterhead: Letterhead, 'email-signature': EmailSignature, 'logo-on-colour': LogoOnColour };

export const template3: Template = { id: 'template-3', name: 'Template 3', tokens, pages, layouts };
