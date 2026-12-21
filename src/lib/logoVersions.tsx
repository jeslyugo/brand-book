// The logo in one colour, black or white, with its white details kept cut out.
//
// A plain brightness(0) filter turns white parts black, filling in the holes (a white
// letter inside a badge, the shine on a fruit). These SVG filters instead:
//   1. make an "ink" mask that is solid where the logo has colour and see-through where
//      it is white or near white (alpha = 10·(3 − R − G − B) − 0.5, so pale tints stay),
//   2. keep the logo's own edges by multiplying that mask by the logo's alpha,
//   3. paint what is left one colour.
// The preview and the server PDF both render <LogoFilterDefs/> once, and pages use
// LOGO_FILTER.black or LOGO_FILTER.white on the logo image.

export const LOGO_FILTER = { black: 'url(#bb-logo-black)', white: 'url(#bb-logo-white)' } as const;

const INK = '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -10 -10 -10 0 29.5';

export function LogoFilterDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}>
      <defs>
        <filter id="bb-logo-black" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
          <feColorMatrix in="SourceGraphic" type="matrix" values={INK} result="ink" />
          <feComposite in="ink" in2="SourceAlpha" operator="in" />
        </filter>
        <filter id="bb-logo-white" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
          <feColorMatrix in="SourceGraphic" type="matrix" values={INK} result="ink" />
          <feComposite in="ink" in2="SourceAlpha" operator="in" result="cut" />
          <feColorMatrix in="cut" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0" />
        </filter>
      </defs>
    </svg>
  );
}

/* ---------- The icon: the logo's symbol on its own ---------- */

export type IconCrop = {
  /** The symbol's box, as shares of the logo's width and height. */
  box: { x: number; y: number; w: number; h: number };
  /** True when the logo has a symbol apart from its name; false when the icon is the whole logo. */
  found: boolean;
};

const ANALYSE = 480;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('The logo could not be read.'));
    img.src = src;
  });
}

/** Columns (or rows) that hold any ink, as runs of [start, end]. */
function runs(filled: boolean[]): [number, number][] {
  const out: [number, number][] = [];
  let start = -1;
  filled.forEach((on, i) => {
    if (on && start < 0) start = i;
    if (!on && start >= 0) {
      out.push([start, i - 1]);
      start = -1;
    }
  });
  if (start >= 0) out.push([start, filled.length - 1]);
  return out;
}

/**
 * Finds the symbol in a logo: a mark beside the name (wide logos) or above it (stacked
 * logos), split from the rest by a gap clearly wider than the gaps between letters.
 * Without one, the icon is the whole logo.
 */
export async function findIcon(src: string, aspect: number): Promise<IconCrop> {
  const img = await loadImage(src);
  const w = Math.max(1, Math.round(aspect >= 1 ? ANALYSE : ANALYSE * aspect));
  const h = Math.max(1, Math.round(aspect >= 1 ? ANALYSE / aspect : ANALYSE));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return WHOLE;
  ctx.drawImage(img, 0, 0, w, h);
  const px = ctx.getImageData(0, 0, w, h).data;
  const ink: boolean[] = new Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2], a = px[i * 4 + 3];
    ink[i] = a > 40 && Math.min(r, g, b) < 235;
  }
  const cols = Array.from({ length: w }, (_, x) => {
    for (let y = 0; y < h; y++) if (ink[y * w + x]) return true;
    return false;
  });
  const rows = Array.from({ length: h }, (_, y) => {
    for (let x = 0; x < w; x++) if (ink[y * w + x]) return true;
    return false;
  });
  const colRuns = runs(cols);
  const rowRuns = runs(rows);
  if (!colRuns.length || !rowRuns.length) return WHOLE;
  const left = colRuns[0][0], right = colRuns[colRuns.length - 1][1];
  const top = rowRuns[0][0], bottom = rowRuns[rowRuns.length - 1][1];
  const inkW = right - left + 1, inkH = bottom - top + 1;

  /** The ink's extent across the other axis, inside a band. */
  const extent = (from: number, to: number, horizontal: boolean): [number, number] => {
    let lo = Infinity, hi = -Infinity;
    for (let a = from; a <= to; a++) {
      for (let b = 0; b < (horizontal ? h : w); b++) {
        const on = horizontal ? ink[b * w + a] : ink[a * w + b];
        if (on) {
          lo = Math.min(lo, b);
          hi = Math.max(hi, b);
        }
      }
    }
    return [lo, hi];
  };

  /** Is the first gap clearly the widest, so it splits a mark from a name? */
  const splitAt = (rs: [number, number][], span: number): number => {
    if (rs.length < 2) return -1;
    const gaps = rs.slice(1).map((r, i) => r[0] - rs[i][1] - 1);
    const [first, ...rest] = gaps;
    const widestRest = rest.length ? Math.max(...rest) : 0;
    return first >= span * 0.035 && first >= widestRest * 1.6 ? rs[0][1] : -1;
  };

  // Mark beside the name.
  if (inkW / inkH >= 1.5) {
    const end = splitAt(colRuns, inkW);
    if (end >= 0) {
      const [y0, y1] = extent(left, end, true);
      const mw = end - left + 1, mh = y1 - y0 + 1;
      if (mw <= inkW * 0.5 && mw / mh > 0.4 && mw / mh < 2.5) return crop(left, y0, mw, mh, w, h, true);
    }
  }
  // Mark above the name.
  if (inkW / inkH <= 1.1) {
    const end = splitAt(rowRuns, inkH);
    if (end >= 0) {
      const [x0, x1] = extent(top, end, false);
      const mw = x1 - x0 + 1, mh = end - top + 1;
      if (mh >= inkH * 0.3 && mh <= inkH * 0.8 && mw / mh > 0.4 && mw / mh < 2.5) return crop(x0, top, mw, mh, w, h, true);
    }
  }
  return crop(left, top, inkW, inkH, w, h, false);
}

function crop(x: number, y: number, cw: number, ch: number, w: number, h: number, found: boolean): IconCrop {
  return { box: { x: x / w, y: y / h, w: cw / w, h: ch / h }, found };
}

const WHOLE: IconCrop = { box: { x: 0, y: 0, w: 1, h: 1 }, found: false };

/** Draws the icon centred in a square with a little room around it, see-through behind. */
export async function iconDataUrl(src: string, aspect: number, crop: IconCrop, size = 512): Promise<string> {
  const img = await loadImage(src);
  // Draw the whole logo large, then cut the symbol from it.
  const lw = Math.round(aspect >= 1 ? 2048 : 2048 * aspect);
  const lh = Math.round(aspect >= 1 ? 2048 / aspect : 2048);
  const sx = crop.box.x * lw, sy = crop.box.y * lh, sw = crop.box.w * lw, sh = crop.box.h * lh;
  const full = document.createElement('canvas');
  full.width = lw;
  full.height = lh;
  full.getContext('2d')?.drawImage(img, 0, 0, lw, lh);
  const out = document.createElement('canvas');
  out.width = size;
  out.height = size;
  const ctx = out.getContext('2d');
  if (!ctx) return src;
  const room = size * 0.84;
  const k = room / Math.max(sw, sh);
  const dw = sw * k, dh = sh * k;
  ctx.drawImage(full, sx, sy, sw, sh, (size - dw) / 2, (size - dh) / 2, dw, dh);
  return out.toDataURL('image/png');
}
