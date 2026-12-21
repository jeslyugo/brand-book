// Template 2: its design system (tokens) and its list of pages.
// Every page reads the tokens and the client's choices, never fixed values.
// Page numbers come from each page's place in the list.
//
// Look: modular. An 8-column grid; the page title sits in a left column (cols 1–3)
// with the content in rounded modules beside it (cols 4–8); a thin top bar carries
// the section and page number. Full-colour and dark pages (cover, contents, back
// cover) pace the book. Type is set large and tight, labels small and spaced.
import type { CSSProperties, ReactNode } from 'react';
import { contrast, rgbLabel, textOn } from '../lib/colour';
import type { PageDef, PageProps, ResolvedColour, Template, TemplateTokens } from './types';
import { fieldText, findLayout, lines } from './layouts';
import { LOGO_FILTER } from '../lib/logoVersions';

const tokens: TemplateTokens = {
  page: { width: 1123, height: 794 }, // A4 landscape at 96 dpi
  grid: { columns: 8, gutter: 16 },
  colour: { light: '#F4F4F1', dark: '#121212', muted: '#6B6B66', line: '#D9D9D3', tint: '#E7E7E2', guide: '#2D5BFF' },
  space: { xs: 6, sm: 12, md: 20, lg: 32, xl: 56, margin: 40 },
  type: { display: 148, headline: 56, h2: 34, h3: 20, standfirst: 16, body: 13, caption: 10, kicker: 10 },
  lineHeight: { tight: 0.96, snug: 1.3, body: 1.55 },
  tracking: { kicker: '0.08em', display: '-0.035em' },
  measure: 56,
  logo: { clearSpace: 0.5, minPrintMm: 20, minScreenPx: 64 },
};

const pad = (n: number) => String(n).padStart(2, '0');

/* ---------- Helpers, all from tokens ---------- */

function grid(t: TemplateTokens): CSSProperties {
  return { display: 'grid', gridTemplateColumns: `repeat(${t.grid.columns}, minmax(0, 1fr))`, columnGap: t.grid.gutter };
}
const span = (from: number, to: number): CSSProperties => ({ gridColumn: `${from} / ${to + 1}` });

/** Module corners come from the spacing scale. */
const radius = (t: TemplateTokens) => t.space.sm;

/** Fits a logo of this proportion inside a box. */
function fit(aspect: number, maxW: number, maxH: number) {
  const w = Math.min(maxW, maxH * aspect);
  return { w, h: w / aspect };
}

/** A one-colour logo (white or black) that reads on this background. */
function monoFilter(p: PageProps, bg: string) {
  return textOn(bg, p.tokens.colour.light, p.tokens.colour.dark).isLight ? LOGO_FILTER.white : LOGO_FILTER.black;
}

/** The best text colour for a background: another brand colour if it reads well, else light or dark. */
function bestText(p: PageProps, bg: ResolvedColour): { name: string; hex: string; ratio: number } {
  const brand = p.colours
    .filter((c) => c.hex !== bg.hex)
    .map((c) => ({ name: c.name, hex: c.hex, ratio: contrast(bg.hex, c.hex) }))
    .sort((a, b) => b.ratio - a.ratio)[0];
  if (brand && brand.ratio >= 4.5) return brand;
  const isLight = bg.text === p.tokens.colour.light;
  return { name: isLight ? 'Light' : 'Dark', hex: bg.text, ratio: bg.ratio };
}

/** A hairline on colours too close to the page to see their edge. */
function edge(p: PageProps, hex: string): string | undefined {
  return contrast(hex, p.tokens.colour.light) < 1.3 ? `inset 0 0 0 1px ${p.tokens.colour.line}` : undefined;
}

/* ---------- Furniture: one fixed style each ---------- */

function Shell({ p, children, style }: { p: PageProps; children: ReactNode; style?: CSSProperties }) {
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
        padding: t.space.margin,
        display: 'flex',
        flexDirection: 'column',
        gap: t.space.md,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function Kicker({ p, children, colour }: { p: PageProps; children: ReactNode; colour?: string }) {
  const t = p.tokens;
  return (
    <div style={{ fontSize: t.type.kicker, lineHeight: 1.4, fontWeight: 600, letterSpacing: t.tracking.kicker, textTransform: 'uppercase', color: colour }}>
      {children}
    </div>
  );
}

function Headline({ p, size, children, colour, style }: { p: PageProps; size?: number; children: ReactNode; colour?: string; style?: CSSProperties }) {
  return (
    <div
      style={{
        fontFamily: p.fonts.heading.stack,
        fontWeight: p.fonts.heading.weight,
        fontSize: size ?? p.tokens.type.headline,
        lineHeight: p.tokens.lineHeight.tight,
        letterSpacing: p.tokens.tracking.display,
        color: colour,
        textWrap: 'balance',
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function Standfirst({ p, children, colour }: { p: PageProps; children: ReactNode; colour?: string }) {
  const t = p.tokens;
  return <p style={{ margin: 0, fontSize: t.type.standfirst, lineHeight: t.lineHeight.snug, color: colour, textWrap: 'pretty' }}>{children}</p>;
}

function Body({ p, children, colour }: { p: PageProps; children: ReactNode; colour?: string }) {
  return <p style={{ margin: 0, maxWidth: `${p.tokens.measure}ch`, color: colour, textWrap: 'pretty' }}>{children}</p>;
}

function Caption({ p, children, colour, style }: { p: PageProps; children: ReactNode; colour?: string; style?: CSSProperties }) {
  return <div style={{ fontSize: p.tokens.type.caption, lineHeight: 1.45, color: colour ?? p.tokens.colour.muted, ...style }}>{children}</div>;
}

/** The thin bar across the top of every page: section on the left, page number on the right. */
function TopBar({ p, colour, left }: { p: PageProps; colour?: string; left?: ReactNode }) {
  const t = p.tokens;
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        paddingBottom: t.space.sm,
        borderBottom: `1px solid ${colour ? `${colour}40` : t.colour.line}`,
        color: colour,
      }}
    >
      <Kicker p={p} colour={colour}>
        {left ?? p.section}
      </Kicker>
      <Kicker p={p} colour={colour}>
        {p.client.name} · {pad(p.pageNumber)}/{pad(p.pageCount)}
      </Kicker>
    </div>
  );
}

/** A rounded content module. */
function Module({ p, children, bg, style }: { p: PageProps; children?: ReactNode; bg?: string; style?: CSSProperties }) {
  const t = p.tokens;
  const ground = bg ?? t.colour.tint;
  return (
    <div style={{ background: ground, borderRadius: radius(t), padding: t.space.md, position: 'relative', overflow: 'hidden', minWidth: 0, minHeight: 0, boxShadow: edge(p, ground), ...style }}>
      {children}
    </div>
  );
}

/** A standard inside page: big page number and title in the left column, content modules on the right. */
function Standard({ p, standfirst, children }: { p: PageProps; standfirst: ReactNode; children: ReactNode }) {
  const t = p.tokens;
  return (
    <Shell p={p}>
      <TopBar p={p} />
      <div style={{ ...grid(t), flex: 1, minHeight: 0 }}>
        <div style={{ ...span(1, 3), display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: t.space.md, paddingRight: t.space.md }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.md }}>
            <Headline p={p} size={t.type.h2} colour={t.colour.muted}>
              {pad(p.pageNumber)}
            </Headline>
            <Headline p={p}>{p.title}</Headline>
          </div>
          <Standfirst p={p}>{standfirst}</Standfirst>
        </div>
        <div style={{ ...span(4, 8), display: 'flex', flexDirection: 'column', gap: t.grid.gutter, minHeight: 0 }}>{children}</div>
      </div>
    </Shell>
  );
}

function Logo({ p, w, h, filter, style }: { p: PageProps; w: number; h: number; filter?: string; style?: CSSProperties }) {
  return (
    <img
      src={p.client.logo.src}
      alt={`${p.client.name} logo`}
      style={{ display: 'block', width: w, height: h, objectFit: 'contain', filter, flex: 'none', ...style }}
    />
  );
}

/** A row of label-and-value cells, ruled between. */
function Cells({ p, cells, colour }: { p: PageProps; cells: [string, ReactNode][]; colour?: string }) {
  const t = p.tokens;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cells.length}, minmax(0, 1fr))`, borderTop: `1px solid ${colour ? `${colour}40` : t.colour.line}` }}>
      {cells.map(([label, value], i) => (
        <div
          key={label}
          style={{
            padding: `${t.space.sm}px ${i === 0 ? 0 : t.space.sm}px 0`,
            borderLeft: i === 0 ? undefined : `1px solid ${colour ? `${colour}40` : t.colour.line}`,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            minWidth: 0,
            color: colour,
          }}
        >
          <Caption p={p} colour={colour}>
            {label}
          </Caption>
          <div style={{ fontSize: t.type.body }}>{value}</div>
        </div>
      ))}
    </div>
  );
}

/** The ✕ beside each wrong way to use the logo. */
function Cross({ p }: { p: PageProps }) {
  const c = p.tokens.colour;
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" style={{ flex: 'none' }}>
      <circle cx="9" cy="9" r="9" fill={c.dark} />
      <path d="M6 6l6 6M12 6l-6 6" stroke={c.light} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/* ---------- Pages ---------- */

function Cover(p: PageProps) {
  const t = p.tokens;
  const main = p.colours[0];
  const len = Math.max(p.client.name.length, 1);
  const nameSize = Math.max(t.type.headline, Math.min(t.type.display, Math.floor(1500 / len)));
  const logo = fit(p.client.logo.aspect, 260, 220);
  return (
    <Shell p={p} style={{ background: main.hex, color: main.text }}>
      <TopBar p={p} colour={main.text} left="Brand guidelines" />
      <div style={{ ...grid(t), flex: 1, minHeight: 0 }}>
        <div style={{ ...span(1, 5), display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: t.space.lg }}>
          <Headline p={p} size={nameSize}>
            {p.client.name}
          </Headline>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: t.space.md }}>
            <Standfirst p={p}>Logo, colour and type, and how they work together.</Standfirst>
            <Kicker p={p}>Edition {new Date().getFullYear()}</Kicker>
          </div>
        </div>
        <Module p={p} bg={t.colour.light} style={{ ...span(6, 8), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Logo p={p} w={logo.w} h={logo.h} />
        </Module>
      </div>
    </Shell>
  );
}

function Contents(p: PageProps) {
  const t = p.tokens;
  const items = p.contents.filter((c) => c.number !== 1);
  const half = Math.ceil(items.length / 2);
  const columns = [items.slice(0, half), items.slice(half)];
  // Rows keep their spacing in a short book and tighten to fit in a long one (added pages).
  const room = t.page.height - 2 * t.space.margin - t.space.md - (t.type.kicker * 1.4 + t.space.sm + 1);
  const label = t.type.caption * 1.45 + 2;
  const natural = label + t.type.h3 * t.lineHeight.snug + 2 * t.space.sm + 1;
  const rowH = Math.min(natural, room / half);
  const size = Math.min(t.type.h3, (rowH - label - 5) / t.lineHeight.snug);
  const rowPad = Math.max(2, (rowH - label - size * t.lineHeight.snug - 1) / 2);
  return (
    <Shell p={p} style={{ background: t.colour.dark, color: t.colour.light }}>
      <TopBar p={p} colour={t.colour.light} />
      <div style={{ ...grid(t), flex: 1, minHeight: 0 }}>
        <div style={{ ...span(1, 3), display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: t.space.md }}>
          <Headline p={p} size={t.type.headline * 1.4}>
            {p.title}
          </Headline>
          <Standfirst p={p}>
            Everything needed to use the {p.client.name} brand consistently, in {p.contents.length} pages.
          </Standfirst>
        </div>
        {columns.map((col, ci) => (
          <ol key={ci} style={{ ...(ci === 0 ? span(4, 6) : span(7, 8)), listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
            {col.map((c) => (
              <li key={c.number} style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: `${rowPad}px 0`, borderTop: `1px solid ${t.colour.light}26` }}>
                <Caption p={p} colour={`${t.colour.light}99`}>
                  {pad(c.number)} · {c.section}
                </Caption>
                <span style={{ fontFamily: p.fonts.heading.stack, fontWeight: p.fonts.heading.weight, fontSize: size, lineHeight: t.lineHeight.snug }}>{c.title}</span>
              </li>
            ))}
          </ol>
        ))}
      </div>
    </Shell>
  );
}

function LogoPage(p: PageProps) {
  const t = p.tokens;
  const main = p.colours[0];
  const big = fit(p.client.logo.aspect, 380, 240);
  const small = fit(p.client.logo.aspect, 130, 64);
  const variants = [
    { bg: t.colour.dark, label: 'On dark' },
    { bg: main.hex, label: `On ${main.name}` },
  ];
  return (
    <Standard p={p} standfirst="The logo is the brand's signature. Use the supplied files exactly as they are.">
      <Module p={p} style={{ flex: 3, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Logo p={p} w={big.w} h={big.h} />
        <Caption p={p} style={{ position: 'absolute', left: t.space.md, bottom: t.space.md }}>
          Full colour, on a light ground
        </Caption>
      </Module>
      <div style={{ flex: 2, minHeight: 0, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: t.grid.gutter }}>
        {variants.map((v) => (
          <Module key={v.label} p={p} bg={v.bg} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Logo p={p} w={small.w} h={small.h} filter={monoFilter(p, v.bg)} />
            <Caption p={p} colour={textOn(v.bg, t.colour.light, t.colour.dark).colour} style={{ position: 'absolute', left: t.space.md, bottom: t.space.md }}>
              {v.label}: one colour
            </Caption>
          </Module>
        ))}
      </div>
      <Body p={p}>On a colour, use the logo in one colour: white or black, whichever is easier to see. Never redraw, recolour, stretch or rotate it.</Body>
    </Standard>
  );
}

function Construction(p: PageProps) {
  const t = p.tokens;
  const aspect = p.client.logo.aspect;
  const box = fit(aspect, 420, 300);
  const unit = box.h / 4; // x: a quarter of the logo's height
  const across = box.w / unit;
  const lines: ReactNode[] = [];
  for (let i = 1; i * unit < box.w - 0.5; i++) lines.push(<line key={`v${i}`} x1={i * unit} y1={-unit} x2={i * unit} y2={box.h + unit} />);
  for (let i = 0; i <= 4; i++) lines.push(<line key={`h${i}`} x1={-unit} y1={i * unit} x2={box.w + unit} y2={i * unit} />);
  const labelStyle = { fontFamily: 'inherit', fontSize: t.type.caption, fill: t.colour.guide } as const;
  return (
    <Standard p={p} standfirst="The logo sits on a simple grid. Keeping its proportions keeps it recognisable at every size.">
      <Module p={p} bg={t.colour.light} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `inset 0 0 0 1px ${t.colour.line}` }}>
        <div style={{ position: 'relative', width: box.w, height: box.h }}>
          <svg width={box.w} height={box.h} style={{ position: 'absolute', inset: 0, overflow: 'visible' }} aria-hidden="true">
            <g stroke={t.colour.guide} strokeWidth={0.75} opacity={0.3}>
              {lines}
            </g>
          </svg>
          <Logo p={p} w={box.w} h={box.h} style={{ position: 'relative' }} />
          <svg width={box.w} height={box.h} style={{ position: 'absolute', inset: 0, overflow: 'visible' }} aria-hidden="true">
            <rect x={0} y={0} width={box.w} height={box.h} fill="none" stroke={t.colour.guide} strokeWidth={1} />
            <rect x={0} y={box.h} width={unit} height={unit} fill={`${t.colour.guide}26`} stroke={t.colour.guide} strokeWidth={1} />
            <text x={unit / 2} y={box.h + unit / 2} textAnchor="middle" dominantBaseline="middle" style={labelStyle}>
              x
            </text>
            <text x={box.w / 2} y={-unit - 8} textAnchor="middle" style={labelStyle}>
              {across.toFixed(1)}x
            </text>
            <text x={box.w + unit + 8} y={box.h / 2} dominantBaseline="middle" style={labelStyle}>
              4x
            </text>
          </svg>
        </div>
      </Module>
      <Cells
        p={p}
        cells={[
          ['Grid unit', 'x = ¼ of the height'],
          ['Height', '4x'],
          ['Width', `${across.toFixed(1)}x`],
          ['Proportion', `${aspect.toFixed(2)} : 1`],
        ]}
      />
      <Body p={p}>Scale the logo as one piece. Never move its parts or change the space between them.</Body>
    </Standard>
  );
}

function ClearSpace(p: PageProps) {
  const t = p.tokens;
  const aspect = p.client.logo.aspect;
  const box = fit(aspect, 220, 130);
  const x = box.h * t.logo.clearSpace;
  const sizes = [t.type.headline, t.type.h2, t.type.h3];
  const marker = (style: CSSProperties) => (
    <span style={{ position: 'absolute', fontSize: t.type.caption, color: t.colour.guide, ...style }}>x</span>
  );
  return (
    <Standard p={p} standfirst="Give the logo room to breathe, and never use it smaller than it can be read.">
      <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: '3fr 2fr', gap: t.grid.gutter }}>
        <Module p={p} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: t.space.md }}>
          <Kicker p={p}>Clear space</Kicker>
          <div style={{ position: 'relative', padding: x, background: `${t.colour.guide}14`, outline: `1px dashed ${t.colour.guide}` }}>
            <div style={{ outline: `1px solid ${t.colour.guide}` }}>
              <Logo p={p} w={box.w} h={box.h} />
            </div>
            {marker({ top: x / 2 - 8, left: '50%' })}
            {marker({ bottom: x / 2 - 8, left: '50%' })}
            {marker({ left: x / 2 - 3, top: '50%', transform: 'translateY(-50%)' })}
            {marker({ right: x / 2 - 3, top: '50%', transform: 'translateY(-50%)' })}
          </div>
          <Caption p={p}>x is {Math.round(t.logo.clearSpace * 100)}% of the logo’s height, on every side.</Caption>
        </Module>
        <Module p={p} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: t.space.md }}>
          <Kicker p={p}>Minimum size</Kicker>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: t.space.md }}>
            {sizes.map((h) => {
              const s = fit(aspect, h * 2.4, h);
              return <Logo key={h} p={p} w={s.w} h={s.h} />;
            })}
          </div>
          <Caption p={p}>Smaller than this, details fill in and the logo stops reading.</Caption>
        </Module>
      </div>
      <Cells
        p={p}
        cells={[
          ['In print', `At least ${t.logo.minPrintMm} mm wide`],
          ['On screen', `At least ${t.logo.minScreenPx} px wide`],
          ['Clear space', `${Math.round(t.logo.clearSpace * 100)}% of its height`],
        ]}
      />
    </Standard>
  );
}

function Misuse(p: PageProps) {
  const t = p.tokens;
  const main = p.colours[0];
  const s = fit(p.client.logo.aspect, 140, 80);
  const cases: { label: string; bg?: string; logo: CSSProperties; filter?: string }[] = [
    { label: 'Don’t stretch or squash it.', logo: { transform: 'scaleX(1.5)' } },
    { label: 'Don’t rotate it.', logo: { transform: 'rotate(-16deg)' } },
    { label: 'Don’t change its colours.', logo: {}, filter: 'hue-rotate(150deg) saturate(1.4)' },
    { label: 'Don’t add shadows or effects.', logo: {}, filter: `drop-shadow(6px 8px 4px ${t.colour.dark}80)` },
    { label: 'Don’t place it where it gets lost.', bg: main.hex, logo: { opacity: 0.85 } },
    { label: 'Don’t crop it.', logo: { transform: 'scale(3) translate(14%, 16%)' } },
  ];
  return (
    <Standard p={p} standfirst="Each of these weakens the logo. If something looks off, go back to the original files.">
      <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gridTemplateRows: 'repeat(2, minmax(0, 1fr))', gap: t.grid.gutter }}>
        {cases.map((c) => (
          <Module key={c.label} p={p} bg={c.bg} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
            <Logo p={p} w={s.w} h={s.h} filter={c.filter} style={c.logo} />
            <div
              style={{
                position: 'absolute',
                left: t.space.sm,
                right: t.space.sm,
                bottom: t.space.sm,
                display: 'flex',
                alignItems: 'center',
                gap: t.space.xs,
                background: t.colour.light,
                borderRadius: radius(t),
                padding: `${t.space.xs}px ${t.space.sm}px`,
              }}
            >
              <Cross p={p} />
              <Caption p={p} colour={t.colour.dark}>
                {c.label}
              </Caption>
            </div>
          </Module>
        ))}
      </div>
    </Standard>
  );
}

function ColoursPage(p: PageProps) {
  const t = p.tokens;
  return (
    <Standard p={p} standfirst={`${p.colours.length} colours, taken from the logo. Always use these exact codes.`}>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: t.grid.gutter }}>
        {p.colours.map((c, i) => (
          <Module
            key={c.name + i}
            p={p}
            bg={c.hex}
            style={{ flex: i === 0 ? 2 : 1, color: c.text, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: t.space.md }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Caption p={p} colour={c.text}>
                {pad(i + 1)}
              </Caption>
              <Headline p={p} size={i === 0 ? t.type.h2 : t.type.h3}>
                {c.name}
              </Headline>
            </div>
            <div style={{ display: 'flex', gap: t.space.lg, fontSize: t.type.body, fontVariantNumeric: 'tabular-nums', textAlign: 'right' }}>
              <div>
                <Caption p={p} colour={c.text}>
                  HEX
                </Caption>
                {c.hex}
              </div>
              <div>
                <Caption p={p} colour={c.text}>
                  RGB
                </Caption>
                {rgbLabel(c.hex)}
              </div>
            </div>
          </Module>
        ))}
      </div>
    </Standard>
  );
}

function ColoursInUse(p: PageProps) {
  const t = p.tokens;
  const n = p.colours.length;
  const rest = n > 2 ? 15 / (n - 2) : 0;
  const shares = p.colours.map((_, i) => (i === 0 ? 60 : i === 1 ? (n === 2 ? 40 : 25) : rest));
  // 100 squares, each coloured by its share (largest remainder, so they add up to 100).
  const counts = shares.map((s) => Math.floor(s));
  const order = shares.map((s, i) => ({ i, r: s - Math.floor(s) })).sort((a, b) => b.r - a.r);
  for (let k = 0; counts.reduce((a, b) => a + b, 0) < 100; k++) counts[order[k % n].i]++;
  const cells = counts.flatMap((count, i) => Array.from({ length: count }, () => p.colours[i]));
  return (
    <Standard p={p} standfirst="How much of each colour to use, and which pairs keep text easy to read.">
      <Module p={p} bg={t.colour.light} style={{ boxShadow: `inset 0 0 0 1px ${t.colour.line}`, display: 'flex', flexDirection: 'column', gap: t.space.sm }}>
        <Kicker p={p}>Proportions across a page, a post or a slide</Kicker>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(20, minmax(0, 1fr))', gap: t.space.xs / 2 }}>
          {cells.map((c, i) => (
            <div key={i} style={{ aspectRatio: '1', background: c.hex, borderRadius: t.space.xs / 2, boxShadow: edge(p, c.hex) }} />
          ))}
        </div>
        <div style={{ display: 'flex', gap: t.space.md }}>
          {p.colours.map((c, i) => (
            <Caption key={c.name + i} p={p} colour={t.colour.dark}>
              {c.name} {Math.round(shares[i])}%
            </Caption>
          ))}
        </div>
      </Module>
      <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, gap: t.grid.gutter }}>
        {p.colours.map((c, i) => {
          const fg = bestText(p, c);
          return (
            <Module key={c.name + i} p={p} bg={c.hex} style={{ color: fg.hex, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <Headline p={p} size={t.type.headline}>
                Aa
              </Headline>
              <Caption p={p} colour={fg.hex}>
                {fg.name} on {c.name}
                <br />
                Contrast {fg.ratio.toFixed(1)} : 1
              </Caption>
            </Module>
          );
        })}
      </div>
    </Standard>
  );
}

function TypographyPage(p: PageProps) {
  const t = p.tokens;
  const main = p.colours[0];
  const faces = [
    { role: 'Headlines', face: p.fonts.heading, bg: main.hex, fg: main.text },
    { role: 'Everything people read', face: p.fonts.body, bg: t.colour.tint, fg: t.colour.dark },
  ];
  return (
    <Standard p={p} standfirst="Two typefaces: one for headlines, one for everything people read closely.">
      <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: t.grid.gutter }}>
        {faces.map(({ role, face, bg, fg }) => (
          <Module key={role} p={p} bg={bg} style={{ color: fg, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: t.space.md }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Kicker p={p}>{role}</Kicker>
              <Caption p={p} colour={fg}>
                {face.name}
              </Caption>
            </div>
            <div style={{ fontFamily: face.stack, fontWeight: face.weight, fontSize: t.type.display, lineHeight: 0.9, letterSpacing: t.tracking.display }}>Aa</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.sm }}>
              <div style={{ fontFamily: face.stack, fontWeight: face.weight, fontSize: t.type.h2, lineHeight: t.lineHeight.tight }}>{face.name}</div>
              <div style={{ fontFamily: face.stack, fontWeight: face.weight, fontSize: t.type.body, lineHeight: 1.6 }}>
                ABCDEFGHIJKLMNOPQRSTUVWXYZ
                <br />
                abcdefghijklmnopqrstuvwxyz
                <br />
                0123456789 &amp; ! ? ( ) @
              </div>
            </div>
          </Module>
        ))}
      </div>
      <Body p={p}>
        Headlines are set in {p.fonts.heading.name}. Everything people read closely, from paragraphs to captions and labels, is set in {p.fonts.body.name}.
      </Body>
    </Standard>
  );
}

function TypeSizes(p: PageProps) {
  const t = p.tokens;
  const h = p.fonts.heading;
  const b = p.fonts.body;
  // Width left for a sample line, and a wide-font estimate of a character's width, so wide
  // heading fonts (Syne, Space Grotesk) shrink to fit instead of being cut off.
  const room = (t.page.width - 2 * t.space.margin) * (5 / 8) - 2 * t.space.md - 72 - t.space.md;
  const fits = (text: string, size: number) => Math.min(size, Math.floor(room / (text.length * 0.72)));
  const rows = [
    { name: 'Display', size: t.type.display, face: h, sample: p.client.name, show: fits(p.client.name, t.type.headline * 1.2) },
    { name: 'Headline', size: t.type.headline, face: h, sample: 'Set the scene', show: fits('Set the scene', t.type.headline * 0.8) },
    { name: 'Subhead', size: t.type.h2, face: h, sample: 'Break it up', show: t.type.h2 },
    { name: 'Title', size: t.type.h3, face: h, sample: 'Name a section', show: t.type.h3 },
    { name: 'Standfirst', size: t.type.standfirst, face: b, sample: 'A standfirst sums up the page in a sentence or two.', show: t.type.standfirst },
    { name: 'Body', size: t.type.body, face: b, sample: 'Body text carries the detail, at a size that is easy to read.', show: t.type.body },
    { name: 'Caption', size: t.type.caption, face: b, sample: 'Captions label images and small details.', show: t.type.caption },
  ];
  return (
    <Standard p={p} standfirst="A fixed set of sizes keeps every page, post and slide consistent.">
      <Module p={p} bg={t.colour.light} style={{ flex: 1, boxShadow: `inset 0 0 0 1px ${t.colour.line}`, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        {rows.map((r, i) => (
          <div
            key={r.name}
            style={{ display: 'grid', gridTemplateColumns: '72px minmax(0, 1fr)', alignItems: 'baseline', gap: t.space.md, paddingTop: i === 0 ? 0 : t.space.xs, borderTop: i === 0 ? undefined : `1px solid ${t.colour.line}` }}
          >
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontFamily: h.stack, fontWeight: h.weight, fontSize: t.type.h3, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{Math.round(r.size * 0.75)}</span>
              <Caption p={p}>
                pt · {r.name}
              </Caption>
            </div>
            <div
              style={{
                fontFamily: r.face.stack,
                fontWeight: r.face.weight,
                fontSize: r.show,
                lineHeight: r.face === h ? t.lineHeight.tight : t.lineHeight.snug,
                letterSpacing: r.face === h ? t.tracking.display : undefined,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {r.sample}
            </div>
          </div>
        ))}
      </Module>
      <Caption p={p}>
        Headings in {h.name}, text in {b.name}. Sizes in points for print; on screen, use the same steps in pixels.
      </Caption>
    </Standard>
  );
}

function BusinessCard(p: PageProps) {
  const t = p.tokens;
  const main = p.colours[0];
  const cardW = 260;
  const cardH = Math.round(cardW * (55 / 85));
  const front = fit(p.client.logo.aspect, 110, 40);
  const back = fit(p.client.logo.aspect, 130, 64);
  const card: CSSProperties = { width: cardW, height: cardH, borderRadius: t.space.xs / 2, flex: 'none', boxSizing: 'border-box' };
  return (
    <Standard p={p} standfirst="Front and back, at 85 × 55 mm. The front carries the details; the back carries the brand.">
      <Module p={p} bg={t.colour.dark} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: t.space.lg }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.sm }}>
          <div style={{ ...card, background: t.colour.light, padding: t.space.md, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <Logo p={p} w={front.w} h={front.h} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <div style={{ fontFamily: p.fonts.heading.stack, fontWeight: p.fonts.heading.weight, fontSize: t.type.body + 1 }}>Full Name</div>
              <div style={{ fontSize: t.type.caption - 2, color: t.colour.muted }}>Job title</div>
              <div style={{ fontSize: t.type.caption - 2, marginTop: t.space.xs }}>name@company.com · 000 000 0000</div>
            </div>
          </div>
          <Caption p={p} colour={`${t.colour.light}99`}>
            Front
          </Caption>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.sm }}>
          <div style={{ ...card, background: main.hex, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Logo p={p} w={back.w} h={back.h} filter={monoFilter(p, main.hex)} />
          </div>
          <Caption p={p} colour={`${t.colour.light}99`}>
            Back
          </Caption>
        </div>
      </Module>
      <Cells
        p={p}
        cells={[
          ['Size', '85 × 55 mm, 3 mm bleed'],
          ['Front', 'Full-colour logo on the light ground'],
          ['Back', `One-colour logo on ${main.name}`],
          ['Type', `${p.fonts.heading.name} and ${p.fonts.body.name}, 7–8 pt`],
        ]}
      />
    </Standard>
  );
}

function SocialPost(p: PageProps) {
  const t = p.tokens;
  const main = p.colours[0];
  const second = p.colours[1] ?? main;
  const size = 300;
  const storyW = Math.round(size * (9 / 16));
  const mark = fit(p.client.logo.aspect, 72, 28);
  return (
    <Standard p={p} standfirst="One message per post, the main colour behind it, and the logo in a corner.">
      <Module p={p} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: t.space.lg }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.sm }}>
          <div style={{ width: size, height: size, borderRadius: t.space.xs, background: main.hex, color: main.text, padding: t.space.md, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: edge(p, main.hex) }}>
            <Logo p={p} w={mark.w} h={mark.h} filter={monoFilter(p, main.hex)} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.xs }}>
              <Headline p={p} size={t.type.h2}>
                Hello from {p.client.name.replace(/[.!?]+$/, '')}.
              </Headline>
              <div style={{ fontSize: t.type.caption + 1 }}>Follow along for what’s new.</div>
            </div>
          </div>
          <Caption p={p}>Post · 1080 × 1080 px</Caption>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.sm }}>
          <div style={{ width: storyW, height: size, borderRadius: t.space.xs, background: second.hex, color: second.text, padding: t.space.sm, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: edge(p, second.hex) }}>
            <Logo p={p} w={mark.w * 0.8} h={mark.h * 0.8} filter={monoFilter(p, second.hex)} />
            <Headline p={p} size={t.type.h3}>
              Coming soon.
            </Headline>
          </div>
          <Caption p={p}>Story · 1080 × 1920 px</Caption>
        </div>
      </Module>
      <Cells
        p={p}
        cells={[
          ['Posts', `${main.name} behind, one headline`],
          ['Stories', `${second.name} behind`],
          ['Logo', 'One colour, top left'],
          ['Type', `Headlines in ${p.fonts.heading.name}`],
        ]}
      />
    </Standard>
  );
}

function BackCover(p: PageProps) {
  const t = p.tokens;
  const logo = fit(p.client.logo.aspect, 240, 130);
  return (
    <Shell p={p} style={{ background: t.colour.dark, color: t.colour.light }}>
      <TopBar p={p} colour={t.colour.light} left="Brand guidelines" />
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Logo p={p} w={logo.w} h={logo.h} filter={monoFilter(p, t.colour.dark)} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <Headline p={p} size={t.type.h2}>
          {p.client.name}
        </Headline>
        <Kicker p={p}>Edition {new Date().getFullYear()}</Kicker>
      </div>
    </Shell>
  );
}

/* ---------- Ready-made layouts (src/templates/layouts.ts), in this template's look ---------- */

/** An added page's text for one field, or its starter if it's been cleared. */
function field(p: PageProps, layoutId: string) {
  const spec = findLayout(layoutId)!;
  return (key: string) => fieldText(spec, p.fields, key, p.client);
}

/** Rounded bars standing in for running text on a mock-up. */
function TextLines({ p, widths, gap = 7 }: { p: PageProps; widths: number[]; gap?: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap }}>
      {widths.map((w, i) => (
        <div key={i} style={{ height: 4, width: `${w}%`, borderRadius: 2, background: p.tokens.colour.line }} />
      ))}
    </div>
  );
}

function Letterhead(p: PageProps) {
  const t = p.tokens;
  const f = field(p, 'letterhead');
  const main = p.colours[0];
  const address = lines(f('address'), 3);
  const sheetH = 430;
  const sheetW = Math.round(sheetH / Math.SQRT2);
  const mark = fit(p.client.logo.aspect, 96, 34);
  return (
    <Standard p={p} standfirst={f('intro')}>
      <Module p={p} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div
          style={{
            width: sheetW,
            height: sheetH,
            background: t.colour.light,
            borderRadius: radius(t) / 2,
            boxShadow: `0 0 0 1px ${t.colour.line}`,
            padding: t.space.md,
            display: 'flex',
            flexDirection: 'column',
            gap: t.space.md,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Logo p={p} w={mark.w} h={mark.h} />
            <div style={{ width: 28, height: 6, borderRadius: 3, background: main.hex }} />
          </div>
          <div style={{ marginTop: t.space.md, display: 'flex', flexDirection: 'column', gap: t.space.sm, flex: 1 }}>
            <TextLines p={p} widths={[30, 22]} />
            <TextLines p={p} widths={[100, 96, 100, 88, 100, 62]} />
            <TextLines p={p} widths={[100, 92, 70]} />
          </div>
          <div style={{ background: t.colour.tint, borderRadius: radius(t) / 2, padding: t.space.xs, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: t.space.sm, fontSize: 7, lineHeight: 1.45 }}>
            <div>
              {address.map((l, i) => (
                <div key={i}>{l}</div>
              ))}
            </div>
            <div>
              <div>{f('email')}</div>
              <div>{f('phone')}</div>
              <div>{f('website')}</div>
            </div>
          </div>
        </div>
      </Module>
      <Cells
        p={p}
        cells={[
          ['Size', 'A4, 210 × 297 mm'],
          ['Logo', 'Top left, 35 mm wide'],
          ['Letter', `${p.fonts.body.name} at 10 pt`],
          ['Details', 'At the foot, in a tinted band'],
        ]}
      />
    </Standard>
  );
}

function EmailSignature(p: PageProps) {
  const t = p.tokens;
  const f = field(p, 'email-signature');
  const main = p.colours[0];
  const mark = fit(p.client.logo.aspect, 72, 44);
  return (
    <Standard p={p} standfirst={f('intro')}>
      <Module p={p} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: '100%', maxWidth: 520, background: t.colour.light, borderRadius: radius(t), boxShadow: `0 0 0 1px ${t.colour.line}`, padding: t.space.md, display: 'flex', flexDirection: 'column', gap: t.space.md }}>
          <TextLines p={p} widths={[24]} />
          <TextLines p={p} widths={[100, 94, 100, 58]} />
          <div style={{ display: 'flex', alignItems: 'center', gap: t.space.sm, padding: t.space.sm, borderRadius: radius(t) / 2, background: t.colour.tint }}>
            <div style={{ background: main.hex, borderRadius: radius(t) / 2, padding: t.space.xs, flex: 'none', display: 'flex' }}>
              <Logo p={p} w={mark.w} h={mark.h} filter={monoFilter(p, main.hex)} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
              <Headline p={p} size={t.type.h3}>
                {f('person')}
              </Headline>
              <Caption p={p}>{f('role')}</Caption>
              <div style={{ fontSize: t.type.caption, lineHeight: 1.45, display: 'flex', flexWrap: 'wrap', gap: '0 10px' }}>
                <span>{f('phone')}</span>
                <span>{f('email')}</span>
                <span>{f('website')}</span>
              </div>
            </div>
          </div>
        </div>
      </Module>
      <Cells
        p={p}
        cells={[
          ['Width', 'Up to 600 px'],
          ['Logo', `One colour on a ${main.name} tile`],
          ['Name', `${p.fonts.heading.name}, or Georgia`],
          ['Details', `${p.fonts.body.name}, or Arial`],
        ]}
      />
    </Standard>
  );
}

function LogoOnColour(p: PageProps) {
  const t = p.tokens;
  const f = field(p, 'logo-on-colour');
  const grounds = [
    { name: 'Light', hex: t.colour.light, how: 'Full colour', filter: undefined as string | undefined },
    ...p.colours.map((c) => ({ name: c.name, hex: c.hex, how: '', filter: '' })),
    { name: 'Dark', hex: t.colour.dark, how: '', filter: '' },
  ].map((g) => {
    if (g.how) return g;
    const white = textOn(g.hex, t.colour.light, t.colour.dark).isLight;
    return { ...g, how: white ? 'White logo' : 'Black logo', filter: white ? LOGO_FILTER.white : LOGO_FILTER.black };
  });
  const cols = grounds.length <= 4 ? grounds.length : Math.ceil(grounds.length / 2);
  const mark = fit(p.client.logo.aspect, 140, grounds.length > 4 ? 56 : 80);
  return (
    <Standard p={p} standfirst={f('intro')}>
      <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridAutoRows: '1fr', gap: t.grid.gutter }}>
        {grounds.map((g) => {
          const ink = textOn(g.hex, t.colour.light, t.colour.dark).colour;
          return (
            <Module key={g.name} p={p} bg={g.hex} style={{ color: ink, display: 'flex', flexDirection: 'column' }}>
              <Kicker p={p} colour={ink}>
                {g.name}
              </Kicker>
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 0 }}>
                <Logo p={p} w={mark.w} h={mark.h} filter={g.filter} />
              </div>
              <Caption p={p} colour={ink}>
                {g.how}
              </Caption>
            </Module>
          );
        })}
      </div>
      <Module p={p} bg={t.colour.dark} style={{ color: t.colour.light, display: 'flex', gap: t.space.md, alignItems: 'baseline' }}>
        <Kicker p={p} colour={t.colour.light}>
          The rule
        </Kicker>
        <Body p={p} colour={t.colour.light}>
          {f('rule')}
        </Body>
      </Module>
    </Standard>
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

export const template2: Template = { id: 'template-2', name: 'Template 2', tokens, pages, layouts };
