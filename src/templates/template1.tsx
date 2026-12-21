// Template 1: its design system (tokens) and its list of pages.
// Every page reads the tokens and the client's choices, never fixed values.
// Page numbers come from each page's place in the list.
//
// Editorial system: a 12-column grid; one fixed style each for kicker, headline,
// standfirst, body and caption; full-colour pages spaced through the book
// (cover, colour palette, social post, back cover) so it reads as a sequence.
import type { CSSProperties, ReactNode } from 'react';
import { contrast, rgbLabel, textOn } from '../lib/colour';
import type { PageDef, PageProps, ResolvedColour, Template, TemplateTokens } from './types';
import { fieldText, findLayout, lines } from './layouts';
import { LOGO_FILTER } from '../lib/logoVersions';

const tokens: TemplateTokens = {
  page: { width: 1123, height: 794 }, // A4 landscape at 96 dpi
  grid: { columns: 12, gutter: 24 },
  colour: { light: '#FAF9F6', dark: '#161616', muted: '#5F5F5C', line: '#E2E0DA', tint: '#F0EEE9', guide: '#D6336C' },
  space: { xs: 8, sm: 16, md: 24, lg: 40, xl: 64, margin: 64 },
  type: { display: 120, headline: 52, h2: 36, h3: 22, standfirst: 18, body: 14, caption: 11, kicker: 11 },
  lineHeight: { tight: 1.04, snug: 1.35, body: 1.6 },
  tracking: { kicker: '0.16em', display: '-0.02em' },
  measure: 62,
  logo: { clearSpace: 0.25, minPrintMm: 25, minScreenPx: 80 },
};

const pad = (n: number) => String(n).padStart(2, '0');

/* ---------- Helpers, all from tokens ---------- */

function grid(t: TemplateTokens): CSSProperties {
  return { display: 'grid', gridTemplateColumns: `repeat(${t.grid.columns}, minmax(0, 1fr))`, columnGap: t.grid.gutter };
}
const span = (from: number, to: number): CSSProperties => ({ gridColumn: `${from} / ${to + 1}` });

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

function PageFooter({ p, colour }: { p: PageProps; colour?: string }) {
  return (
    <Caption p={p} colour={colour} style={{ display: 'flex', justifyContent: 'space-between' }}>
      <span>{p.client.name} brand guidelines</span>
      <span>
        {pad(p.pageNumber)} / {pad(p.pageCount)}
      </span>
    </Caption>
  );
}

/** A standard inside page: kicker and headline on the left, standfirst on the right, then the body. */
function Standard({ p, standfirst, children }: { p: PageProps; standfirst: ReactNode; children: ReactNode }) {
  const t = p.tokens;
  return (
    <Shell p={p} style={{ padding: t.space.margin, display: 'flex', flexDirection: 'column', gap: t.space.lg }}>
      <div style={{ ...grid(t), alignItems: 'end' }}>
        <div style={{ ...span(1, 7), display: 'flex', flexDirection: 'column', gap: t.space.sm }}>
          <Kicker p={p}>
            {p.section} · {pad(p.pageNumber)}
          </Kicker>
          <Headline p={p}>{p.title}</Headline>
        </div>
        <div style={span(9, 12)}>
          <Standfirst p={p}>{standfirst}</Standfirst>
        </div>
      </div>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>{children}</div>
      <PageFooter p={p} />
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

/** Label-and-value rows, ruled between. */
function Specs({ p, rows }: { p: PageProps; rows: [string, ReactNode][] }) {
  const t = p.tokens;
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {rows.map(([label, value], i) => (
        <div key={label} style={{ padding: `${t.space.sm - 4}px 0`, borderTop: i === 0 ? undefined : `1px solid ${t.colour.line}`, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Caption p={p}>{label}</Caption>
          <div>{value}</div>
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
  const nameSize = Math.max(t.type.headline, Math.min(t.type.display, Math.floor(1100 / len)));
  const logo = fit(p.client.logo.aspect, 300, 240);
  return (
    <Shell p={p} style={{ display: 'grid', gridTemplateColumns: '58fr 42fr' }}>
      <div style={{ background: main.hex, color: main.text, padding: t.space.margin, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <Kicker p={p}>Brand guidelines</Kicker>
        <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.md }}>
          <Headline p={p} size={nameSize}>
            {p.client.name}
          </Headline>
          <Standfirst p={p}>Logo, colour and type, and how they work together.</Standfirst>
        </div>
        <Caption p={p} colour={main.text}>
          Edition {new Date().getFullYear()}
        </Caption>
      </div>
      <div style={{ padding: t.space.margin, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'center' }}>
        <div />
        <Logo p={p} w={logo.w} h={logo.h} />
        <div style={{ alignSelf: 'stretch' }}>
          <PageFooter p={p} />
        </div>
      </div>
    </Shell>
  );
}

function Contents(p: PageProps) {
  const t = p.tokens;
  const items = p.contents.filter((c) => c.number !== 1);
  // Rows keep their spacing in a short book and tighten to fit in a long one (added pages).
  const room = t.page.height - 2 * t.space.margin - t.space.lg - 28;
  const titleSize = t.type.h3 * 0.85;
  const natural = titleSize * 1.2 + 2 * (t.space.xs + 2) + 1;
  const rowH = Math.min(natural, room / items.length);
  const size = Math.min(titleSize, (rowH - 3) / 1.2);
  const rowPad = Math.max(1, (rowH - size * 1.2 - 1) / 2);
  return (
    <Shell p={p} style={{ padding: t.space.margin, display: 'flex', flexDirection: 'column', gap: t.space.lg }}>
      <div style={{ ...grid(t), flex: 1, minHeight: 0 }}>
        <div style={{ ...span(1, 5), display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.sm }}>
            <Kicker p={p}>{p.client.name}</Kicker>
            <Headline p={p} size={t.type.headline * 1.6}>
              {p.title}
            </Headline>
          </div>
          <Standfirst p={p}>Everything needed to use the {p.client.name} brand consistently, in {p.contents.length} pages.</Standfirst>
        </div>
        <ol style={{ ...span(7, 12), listStyle: 'none', margin: 0, padding: 0, alignSelf: 'center' }}>
          {items.map((c, i) => (
            <li
              key={c.number}
              style={{
                display: 'grid',
                gridTemplateColumns: '40px 1fr auto',
                alignItems: 'baseline',
                gap: t.space.sm,
                padding: `${rowPad}px 0`,
                borderTop: i === 0 ? undefined : `1px solid ${t.colour.line}`,
              }}
            >
              <span style={{ fontVariantNumeric: 'tabular-nums', color: t.colour.muted }}>{pad(c.number)}</span>
              <span style={{ fontFamily: p.fonts.heading.stack, fontWeight: p.fonts.heading.weight, fontSize: size, lineHeight: 1.2 }}>{c.title}</span>
              <Caption p={p}>{c.section}</Caption>
            </li>
          ))}
        </ol>
      </div>
      <PageFooter p={p} />
    </Shell>
  );
}

function LogoPage(p: PageProps) {
  const t = p.tokens;
  const main = p.colours[0];
  const big = fit(p.client.logo.aspect, 440, 260);
  const small = fit(p.client.logo.aspect, 120, 56);
  const variants = [
    { bg: t.colour.dark, label: 'On dark' },
    { bg: main.hex, label: `On ${main.name}` },
  ];
  return (
    <Standard p={p} standfirst="The logo is the brand's signature. Use the supplied files exactly as they are.">
      <div style={{ ...grid(t), flex: 1 }}>
        <div style={{ ...span(1, 8), background: t.colour.tint, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Logo p={p} w={big.w} h={big.h} />
        </div>
        <div style={{ ...span(9, 12), display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: t.space.md }}>
          <Body p={p}>
            The full-colour logo comes first. Never redraw it, recolour it, stretch it or rotate it, and always use the files that come with this book.
          </Body>
          <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.xs }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: t.space.xs }}>
              {variants.map((v) => (
                <div key={v.label} style={{ display: 'flex', flexDirection: 'column', gap: t.space.xs }}>
                  <div style={{ background: v.bg, height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Logo p={p} w={small.w} h={small.h} filter={monoFilter(p, v.bg)} />
                  </div>
                  <Caption p={p}>{v.label}</Caption>
                </div>
              ))}
            </div>
            <Caption p={p}>On a colour, use the logo in one colour: white or black, whichever is easier to see.</Caption>
          </div>
        </div>
      </div>
    </Standard>
  );
}

function Construction(p: PageProps) {
  const t = p.tokens;
  const aspect = p.client.logo.aspect;
  const box = fit(aspect, 460, 280);
  const unit = box.h / 4; // x: a quarter of the logo's height
  const across = box.w / unit;
  const lines: ReactNode[] = [];
  for (let i = 1; i * unit < box.w - 0.5; i++) lines.push(<line key={`v${i}`} x1={i * unit} y1={0} x2={i * unit} y2={box.h} />);
  for (let i = 1; i < 4; i++) lines.push(<line key={`h${i}`} x1={0} y1={i * unit} x2={box.w} y2={i * unit} />);
  const labelStyle = { fontFamily: 'inherit', fontSize: t.type.caption, fill: t.colour.guide } as const;
  return (
    <Standard p={p} standfirst="The logo sits on a simple grid. Keeping its proportions keeps it recognisable at every size.">
      <div style={{ ...grid(t), flex: 1 }}>
        <div style={{ ...span(1, 8), background: t.colour.tint, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ position: 'relative', width: box.w, height: box.h }}>
            <Logo p={p} w={box.w} h={box.h} />
            <svg width={box.w} height={box.h} style={{ position: 'absolute', inset: 0, overflow: 'visible' }} aria-hidden="true">
              <g stroke={t.colour.guide} strokeWidth={0.75} opacity={0.35}>
                {lines}
              </g>
              <rect x={0} y={0} width={box.w} height={box.h} fill="none" stroke={t.colour.guide} strokeWidth={1} />
              <g stroke={t.colour.guide} strokeWidth={1} strokeDasharray="4 4">
                <line x1={box.w / 2} y1={-16} x2={box.w / 2} y2={box.h + 16} />
                <line x1={-16} y1={box.h / 2} x2={box.w + 16} y2={box.h / 2} />
              </g>
              <text x={box.w / 2} y={-24} textAnchor="middle" style={labelStyle}>
                {across.toFixed(1)}x
              </text>
              <text x={-24} y={box.h / 2} textAnchor="middle" dominantBaseline="middle" style={labelStyle}>
                4x
              </text>
              <text x={unit / 2} y={box.h + 18} textAnchor="middle" style={labelStyle}>
                x
              </text>
            </svg>
          </div>
        </div>
        <div style={{ ...span(9, 12), display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: t.space.md }}>
          <Specs
            p={p}
            rows={[
              ['Grid unit', 'x is a quarter of the logo’s height'],
              ['Height', '4x'],
              ['Width', `${across.toFixed(1)}x`],
              ['Proportion', `${aspect.toFixed(2)} : 1`],
            ]}
          />
          <Body p={p}>Scale the logo as one piece. Never move its parts or change the space between them.</Body>
        </div>
      </div>
    </Standard>
  );
}

function ClearSpace(p: PageProps) {
  const t = p.tokens;
  const aspect = p.client.logo.aspect;
  const box = fit(aspect, 300, 170);
  const x = box.h * t.logo.clearSpace;
  const sizes = [t.type.headline, t.type.h2, t.type.h3];
  const marker = (style: CSSProperties) => (
    <span style={{ position: 'absolute', fontSize: t.type.caption, color: t.colour.guide, ...style }}>x</span>
  );
  return (
    <Standard p={p} standfirst="Give the logo room to breathe, and never use it smaller than it can be read.">
      <div style={{ ...grid(t), flex: 1 }}>
        <div style={{ ...span(1, 7), background: t.colour.tint, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: t.space.md }}>
          <div
            style={{
              position: 'relative',
              padding: x,
              background: `${t.colour.guide}14`,
              outline: `1px dashed ${t.colour.guide}`,
            }}
          >
            <div style={{ outline: `1px solid ${t.colour.guide}` }}>
              <Logo p={p} w={box.w} h={box.h} />
            </div>
            {marker({ top: x / 2 - 8, left: '50%' })}
            {marker({ bottom: x / 2 - 8, left: '50%' })}
            {marker({ left: x / 2 - 3, top: '50%', transform: 'translateY(-50%)' })}
            {marker({ right: x / 2 - 3, top: '50%', transform: 'translateY(-50%)' })}
          </div>
          <Caption p={p}>x is {Math.round(t.logo.clearSpace * 100)}% of the logo’s height. Keep it clear on every side.</Caption>
        </div>
        <div style={{ ...span(9, 12), display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: t.space.md }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.md }}>
            <Headline p={p} size={t.type.h3}>
              Minimum size
            </Headline>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: t.space.md, minHeight: 60 }}>
              {sizes.map((h) => {
                const s = fit(aspect, h * 3, h);
                return <Logo key={h} p={p} w={s.w} h={s.h} />;
              })}
            </div>
          </div>
          <Specs
            p={p}
            rows={[
              ['In print', `At least ${t.logo.minPrintMm} mm wide`],
              ['On screen', `At least ${t.logo.minScreenPx} px wide`],
              ['Clear space', `${Math.round(t.logo.clearSpace * 100)}% of its height, all round`],
            ]}
          />
        </div>
      </div>
    </Standard>
  );
}

function Misuse(p: PageProps) {
  const t = p.tokens;
  const main = p.colours[0];
  const s = fit(p.client.logo.aspect, 170, 90);
  const cases: { label: string; bg?: string; logo: CSSProperties; filter?: string }[] = [
    { label: 'Don’t stretch or squash it.', logo: { transform: 'scaleX(1.5)' } },
    { label: 'Don’t rotate it.', logo: { transform: 'rotate(-16deg)' } },
    { label: 'Don’t change its colours.', logo: {}, filter: 'hue-rotate(150deg) saturate(1.4)' },
    { label: 'Don’t add shadows or effects.', logo: {}, filter: `drop-shadow(6px 8px 4px ${t.colour.dark}80)` },
    { label: `Don’t place it where it gets lost.`, bg: main.hex, logo: { opacity: 0.85 } },
    { label: 'Don’t crop it.', logo: { transform: 'scale(3) translate(14%, 16%)' } },
  ];
  return (
    <Standard p={p} standfirst="Each of these weakens the logo. If something looks off, go back to the original files.">
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gridTemplateRows: 'repeat(2, minmax(0, 1fr))', gap: `${t.space.md}px ${t.grid.gutter}px` }}>
        {cases.map((c) => (
          <div key={c.label} style={{ display: 'flex', flexDirection: 'column', gap: t.space.xs, minHeight: 0 }}>
            <div style={{ flex: 1, minHeight: 0, background: c.bg ?? t.colour.tint, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Logo p={p} w={s.w} h={s.h} filter={c.filter} style={c.logo} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: t.space.xs }}>
              <Cross p={p} />
              <Caption p={p} colour={t.colour.dark}>
                {c.label}
              </Caption>
            </div>
          </div>
        ))}
      </div>
    </Standard>
  );
}

function ColoursPage(p: PageProps) {
  const t = p.tokens;
  return (
    <Standard p={p} standfirst={`${p.colours.length} colours, taken from the logo. Always use these exact codes.`}>
      <div style={{ flex: 1, display: 'flex', gap: t.space.sm }}>
        {p.colours.map((c, i) => {
          const blendsIn = contrast(c.hex, t.colour.light) < 1.3;
          return (
            <div
              key={c.name + i}
              style={{
                flex: i === 0 ? 2 : 1,
                minWidth: 0,
                background: c.hex,
                color: c.text,
                padding: t.space.md,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                gap: t.space.xs,
                boxShadow: blendsIn ? `inset 0 0 0 1px ${t.colour.line}` : undefined,
              }}
            >
              <Headline p={p} size={t.type.h3}>
                {c.name}
              </Headline>
              <Caption p={p} colour={c.text}>
                <div>HEX {c.hex}</div>
                <div>RGB {rgbLabel(c.hex)}</div>
              </Caption>
            </div>
          );
        })}
      </div>
    </Standard>
  );
}

function ColoursInUse(p: PageProps) {
  const t = p.tokens;
  const n = p.colours.length;
  const rest = n > 2 ? 15 / (n - 2) : 0;
  const shares = p.colours.map((_, i) => (i === 0 ? 60 : i === 1 ? (n === 2 ? 40 : 25) : rest));
  return (
    <Standard p={p} standfirst="How much of each colour to use, and which pairs keep text easy to read.">
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: t.space.lg }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.xs }}>
          <Caption p={p}>Proportions across a page, a post or a slide</Caption>
          <div style={{ display: 'flex', height: 104 }}>
            {p.colours.map((c, i) => (
              <div
                key={c.name + i}
                style={{
                  flex: shares[i],
                  minWidth: 0,
                  background: c.hex,
                  color: c.text,
                  padding: t.space.sm,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: contrast(c.hex, t.colour.light) < 1.3 ? `inset 0 0 0 1px ${t.colour.line}` : undefined,
                }}
              >
                <Caption p={p} colour={c.text}>
                  {c.name}
                </Caption>
                <Headline p={p} size={t.type.h3}>
                  {Math.round(shares[i])}%
                </Headline>
              </div>
            ))}
          </div>
        </div>
        <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: t.space.xs }}>
          <Caption p={p}>Text that reads well on each colour</Caption>
          <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, gap: t.space.sm }}>
            {p.colours.map((c, i) => {
              const fg = bestText(p, c);
              return (
                <div
                  key={c.name + i}
                  style={{
                    background: c.hex,
                    color: fg.hex,
                    padding: t.space.md,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    boxShadow: contrast(c.hex, t.colour.light) < 1.3 ? `inset 0 0 0 1px ${t.colour.line}` : undefined,
                  }}
                >
                  <Headline p={p} size={t.type.h2 * 1.4}>
                    Aa
                  </Headline>
                  <Caption p={p} colour={fg.hex}>
                    {fg.name} on {c.name}
                    <br />
                    Contrast {fg.ratio.toFixed(1)} : 1
                  </Caption>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Standard>
  );
}

function TypographyPage(p: PageProps) {
  const t = p.tokens;
  const main = p.colours[0];
  const faces = [
    { role: 'Headlines', face: p.fonts.heading },
    { role: 'Everything people read', face: p.fonts.body },
  ];
  return (
    <Standard p={p} standfirst="Two typefaces: one for headlines, one for everything people read closely.">
      <div style={{ ...grid(t), flex: 1, rowGap: t.space.md, gridTemplateRows: 'auto minmax(0, 1fr)' }}>
        {faces.map(({ role, face }, i) => (
          <div key={role} style={{ ...(i === 0 ? span(1, 6) : span(7, 12)), display: 'flex', alignItems: 'flex-end', gap: t.space.md }}>
            <div style={{ fontFamily: face.stack, fontWeight: face.weight, fontSize: t.type.display, lineHeight: 0.9 }}>Aa</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2, paddingBottom: 6 }}>
              <div style={{ fontFamily: face.stack, fontWeight: face.weight, fontSize: t.type.h3 }}>{face.name}</div>
              <Caption p={p}>{role}</Caption>
              <div style={{ fontFamily: face.stack, fontWeight: face.weight, fontSize: t.type.caption, lineHeight: 1.6, marginTop: t.space.xs }}>
                ABCDEFGHIJKLMNOPQRSTUVWXYZ
                <br />
                abcdefghijklmnopqrstuvwxyz 0123456789
              </div>
            </div>
          </div>
        ))}
        <div style={{ ...span(1, 12), background: main.hex, color: main.text, padding: t.space.lg, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: t.space.sm }}>
          <Headline p={p} size={t.type.h2}>
            Headlines are set in {p.fonts.heading.name}.
          </Headline>
          <Body p={p}>
            Body text is set in {p.fonts.body.name}. It carries everything people read closely: paragraphs, captions and labels. Keep it at a comfortable size, and let the headlines do the talking.
          </Body>
        </div>
      </div>
    </Standard>
  );
}

function TypeSizes(p: PageProps) {
  const t = p.tokens;
  const h = p.fonts.heading;
  const b = p.fonts.body;
  const rows = [
    { name: 'Display', size: t.type.display, face: h, sample: p.client.name, show: Math.min(t.type.display, 80) },
    { name: 'Headline', size: t.type.headline, face: h, sample: 'A headline sets the scene', show: t.type.headline },
    { name: 'Subhead', size: t.type.h2, face: h, sample: 'A subhead breaks it up', show: t.type.h2 },
    { name: 'Title', size: t.type.h3, face: h, sample: 'A title names a section', show: t.type.h3 },
    { name: 'Standfirst', size: t.type.standfirst, face: b, sample: 'A standfirst sums up the page in a sentence or two.', show: t.type.standfirst },
    { name: 'Body', size: t.type.body, face: b, sample: 'Body text carries the detail, at a size that is easy to read for a long time.', show: t.type.body },
    { name: 'Caption', size: t.type.caption, face: b, sample: 'Captions label images and small details.', show: t.type.caption },
  ];
  return (
    <Standard p={p} standfirst="A fixed set of sizes keeps every page, post and slide consistent.">
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        {rows.map((r, i) => (
          <div key={r.name} style={{ ...grid(t), alignItems: 'baseline', paddingTop: i === 0 ? 0 : 6, borderTop: i === 0 ? undefined : `1px solid ${t.colour.line}` }}>
            <div style={{ ...span(1, 2), display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontWeight: 600, fontSize: t.type.caption }}>{r.name}</span>
              <Caption p={p}>
                {Math.round(r.size * 0.75)} pt · {r.face.name}
              </Caption>
            </div>
            <div
              style={{
                ...span(3, 12),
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
      </div>
    </Standard>
  );
}

function BusinessCard(p: PageProps) {
  const t = p.tokens;
  const main = p.colours[0];
  const cardW = 300;
  const cardH = Math.round(cardW * (55 / 85));
  const front = fit(p.client.logo.aspect, 120, 44);
  const back = fit(p.client.logo.aspect, 150, 72);
  const card: CSSProperties = { width: cardW, height: cardH, boxShadow: `0 0 0 1px ${t.colour.dark}1a, 0 3px 0 ${t.colour.dark}0f`, flex: 'none' };
  return (
    <Standard p={p} standfirst="Front and back, at 85 × 55 mm. The front carries the details; the back carries the brand.">
      <div style={{ ...grid(t), flex: 1 }}>
        <div style={{ ...span(1, 8), background: t.colour.tint, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: t.space.lg }}>
          {[
            { label: 'Front', node: (
              <div style={{ ...card, background: t.colour.light, padding: t.space.md, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <Logo p={p} w={front.w} h={front.h} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <div style={{ fontFamily: p.fonts.heading.stack, fontWeight: p.fonts.heading.weight, fontSize: t.type.body + 1 }}>Full Name</div>
                  <div style={{ fontSize: t.type.caption - 2, color: t.colour.muted }}>Job title</div>
                  <div style={{ fontSize: t.type.caption - 2, marginTop: t.space.xs }}>name@company.com · 000 000 0000</div>
                </div>
              </div>
            ) },
            { label: 'Back', node: (
              <div style={{ ...card, background: main.hex, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Logo p={p} w={back.w} h={back.h} filter={monoFilter(p, main.hex)} />
              </div>
            ) },
          ].map((c) => (
            <div key={c.label} style={{ display: 'flex', flexDirection: 'column', gap: t.space.sm }}>
              {c.node}
              <Caption p={p}>{c.label}</Caption>
            </div>
          ))}
        </div>
        <div style={{ ...span(9, 12), display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
          <Specs
            p={p}
            rows={[
              ['Size', '85 × 55 mm, 3 mm bleed'],
              ['Front', `Full-colour logo on ${p.client.name}’s lightest ground`],
              ['Back', `One-colour logo on ${main.name}`],
              ['Type', `Name in ${p.fonts.heading.name}, details in ${p.fonts.body.name} at 7–8 pt`],
            ]}
          />
        </div>
      </div>
    </Standard>
  );
}

function SocialPost(p: PageProps) {
  const t = p.tokens;
  const main = p.colours[0];
  const second = p.colours[1] ?? main;
  const size = 330;
  const storyW = Math.round(size * (9 / 16));
  const mark = fit(p.client.logo.aspect, 80, 30);
  return (
    <Standard p={p} standfirst="One message per post, the main colour behind it, and the logo in a corner.">
      <div style={{ ...grid(t), flex: 1 }}>
        <div style={{ ...span(1, 9), background: t.colour.tint, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: t.space.lg }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.sm }}>
            <div style={{ width: size, height: size, background: main.hex, color: main.text, padding: t.space.md, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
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
            <div style={{ width: storyW, height: size, background: second.hex, color: second.text, padding: t.space.sm, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <Logo p={p} w={mark.w * 0.8} h={mark.h * 0.8} filter={monoFilter(p, second.hex)} />
              <Headline p={p} size={t.type.h3 + 4}>
                Coming soon.
              </Headline>
            </div>
            <Caption p={p}>Story · 1080 × 1920 px</Caption>
          </div>
        </div>
        <div style={{ ...span(10, 12), display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
          <Specs
            p={p}
            rows={[
              ['Posts', `${main.name} behind, one short headline`],
              ['Stories', `${second.name} behind, so the feed varies`],
              ['Logo', 'One colour, top left, x from the edges'],
              ['Type', `Headlines in ${p.fonts.heading.name}`],
            ]}
          />
        </div>
      </div>
    </Standard>
  );
}

function BackCover(p: PageProps) {
  const t = p.tokens;
  const main = p.colours[0];
  const logo = fit(p.client.logo.aspect, 260, 140);
  return (
    <Shell p={p} style={{ background: main.hex, color: main.text, padding: t.space.margin, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'center' }}>
      <div />
      <Logo p={p} w={logo.w} h={logo.h} filter={monoFilter(p, main.hex)} />
      <Caption p={p} colour={main.text} style={{ alignSelf: 'stretch', display: 'flex', justifyContent: 'space-between' }}>
        <span>{p.client.name} brand guidelines</span>
        <span>Edition {new Date().getFullYear()}</span>
      </Caption>
    </Shell>
  );
}

/* ---------- Ready-made layouts (src/templates/layouts.ts), in this template's look ---------- */

/** An added page's text for one field, or its starter if it's been cleared. */
function field(p: PageProps, layoutId: string) {
  const spec = findLayout(layoutId)!;
  return (key: string) => fieldText(spec, p.fields, key, p.client);
}

/** Grey bars standing in for running text on a mock-up. */
function TextLines({ p, widths, gap = 7 }: { p: PageProps; widths: number[]; gap?: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap }}>
      {widths.map((w, i) => (
        <div key={i} style={{ height: 3, width: `${w}%`, background: p.tokens.colour.line }} />
      ))}
    </div>
  );
}

function Letterhead(p: PageProps) {
  const t = p.tokens;
  const f = field(p, 'letterhead');
  const main = p.colours[0];
  const address = lines(f('address'), 3);
  const sheetH = 440;
  const sheetW = Math.round(sheetH / Math.SQRT2);
  const mark = fit(p.client.logo.aspect, 96, 34);
  return (
    <Standard p={p} standfirst={f('intro')}>
      <div style={{ ...grid(t), flex: 1, minHeight: 0 }}>
        <div style={{ ...span(1, 8), background: t.colour.tint, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div
            style={{
              width: sheetW,
              height: sheetH,
              background: t.colour.light,
              boxShadow: `0 0 0 1px ${t.colour.line}`,
              padding: t.space.md,
              display: 'flex',
              flexDirection: 'column',
              gap: t.space.md,
            }}
          >
            <Logo p={p} w={mark.w} h={mark.h} />
            <div style={{ marginTop: t.space.md, display: 'flex', flexDirection: 'column', gap: t.space.sm, flex: 1 }}>
              <TextLines p={p} widths={[30, 22]} />
              <TextLines p={p} widths={[100, 96, 100, 88, 100, 62]} />
              <TextLines p={p} widths={[100, 92, 70]} />
            </div>
            <div style={{ borderTop: `2px solid ${main.hex}`, paddingTop: t.space.xs, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: t.space.sm, fontSize: 7, lineHeight: 1.45 }}>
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
        </div>
        <div style={{ ...span(9, 12), display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
          <Specs
            p={p}
            rows={[
              ['Size', 'A4, 210 × 297 mm'],
              ['Logo', 'Top left, 35 mm wide, full colour'],
              ['Letter', `${p.fonts.body.name} at 10 pt, left aligned`],
              ['Details', `At the foot, under a ${main.name} rule`],
              ['Margins', '20 mm all round'],
            ]}
          />
        </div>
      </div>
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
      <div style={{ ...grid(t), flex: 1, minHeight: 0 }}>
        <div style={{ ...span(1, 8), background: t.colour.tint, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: t.space.lg }}>
          <div style={{ width: '100%', maxWidth: 520, background: t.colour.light, boxShadow: `0 0 0 1px ${t.colour.line}`, padding: t.space.md, display: 'flex', flexDirection: 'column', gap: t.space.md }}>
            <TextLines p={p} widths={[24]} />
            <TextLines p={p} widths={[100, 94, 100, 58]} />
            <div style={{ display: 'flex', alignItems: 'center', gap: t.space.sm, paddingTop: t.space.sm, borderTop: `1px solid ${t.colour.line}` }}>
              <Logo p={p} w={mark.w} h={mark.h} />
              <div style={{ alignSelf: 'stretch', width: 2, background: main.hex, flex: 'none' }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                <Headline p={p} size={t.type.h3}>
                  {f('person')}
                </Headline>
                <Caption p={p}>{f('role')}</Caption>
                <div style={{ fontSize: t.type.caption, lineHeight: 1.45, display: 'flex', flexWrap: 'wrap', gap: '0 6px' }}>
                  <span>{f('phone')}</span>
                  <span style={{ color: main.hex }}>·</span>
                  <span>{f('email')}</span>
                  <span style={{ color: main.hex }}>·</span>
                  <span>{f('website')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div style={{ ...span(9, 12), display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
          <Specs
            p={p}
            rows={[
              ['Width', 'Up to 600 px'],
              ['Logo', 'A PNG, 120 px wide on screen, saved at twice that'],
              ['Name', `${p.fonts.heading.name}, or Georgia where email apps can't show it`],
              ['Details', `${p.fonts.body.name}, or Arial, split by ${main.name} dots`],
            ]}
          />
        </div>
      </div>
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
  const mark = fit(p.client.logo.aspect, 150, grounds.length > 4 ? 56 : 80);
  return (
    <Standard p={p} standfirst={f('intro')}>
      <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridAutoRows: '1fr', gap: t.grid.gutter }}>
        {grounds.map((g) => {
          const ink = textOn(g.hex, t.colour.light, t.colour.dark).colour;
          return (
            <div
              key={g.name}
              style={{ background: g.hex, color: ink, boxShadow: contrast(g.hex, t.colour.light) < 1.3 ? `inset 0 0 0 1px ${t.colour.line}` : undefined, padding: t.space.sm, display: 'flex', flexDirection: 'column', minHeight: 0 }}
            >
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 0 }}>
                <Logo p={p} w={mark.w} h={mark.h} filter={g.filter} />
              </div>
              <Caption p={p} colour={ink}>
                {g.name} · {g.how}
              </Caption>
            </div>
          );
        })}
      </div>
      <div style={{ display: 'flex', gap: t.space.md, alignItems: 'baseline', borderTop: `1px solid ${t.colour.dark}`, paddingTop: t.space.sm, marginTop: t.space.md }}>
        <Kicker p={p}>The rule</Kicker>
        <Body p={p}>{f('rule')}</Body>
      </div>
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

export const template1: Template = { id: 'template-1', name: 'Template 1', tokens, pages, layouts };
