// Colour helpers: parsing, contrast and grouping.

export type RGB = { r: number; g: number; b: number };

const HEX6 = /^#[0-9a-f]{6}$/i;

export function isHex(value: string): boolean {
  return HEX6.test(value.trim());
}

/** Accepts "#abc", "abc", "#aabbcc" or "aabbcc"; returns "#AABBCC" or null. */
export function normaliseHex(value: string): string | null {
  let v = value.trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(v)) v = v.split('').map((c) => c + c).join('');
  if (/^[0-9a-f]{8}$/i.test(v)) v = v.slice(0, 6);
  if (!/^[0-9a-f]{6}$/i.test(v)) return null;
  return '#' + v.toUpperCase();
}

export function hexToRgb(hex: string): RGB {
  const v = hex.replace('#', '');
  return {
    r: parseInt(v.slice(0, 2), 16),
    g: parseInt(v.slice(2, 4), 16),
    b: parseInt(v.slice(4, 6), 16),
  };
}

export function rgbToHex({ r, g, b }: RGB): string {
  const h = (n: number) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0');
  return ('#' + h(r) + h(g) + h(b)).toUpperCase();
}

let probe: CanvasRenderingContext2D | null = null;

/**
 * Turns any CSS colour (hex, rgb(), hsl(), names) into "#RRGGBB".
 * Returns null for none, transparent, currentColor, url(...) and anything unreadable.
 */
export function cssColourToHex(value: string): string | null {
  const v = value.trim().toLowerCase();
  if (!v || v === 'none' || v === 'transparent' || v === 'currentcolor' || v === 'inherit' || v.startsWith('url(')) {
    return null;
  }
  const direct = normaliseHex(v);
  if (direct && v.startsWith('#')) return direct;
  if (!probe) probe = document.createElement('canvas').getContext('2d');
  if (!probe) return null;
  // Two different sentinels: if neither changes, the value wasn't a colour.
  probe.fillStyle = '#010203';
  probe.fillStyle = v;
  const a = String(probe.fillStyle);
  probe.fillStyle = '#040506';
  probe.fillStyle = v;
  const b = String(probe.fillStyle);
  if (a !== b) return null;
  if (a.startsWith('#')) return a.toUpperCase();
  const m = a.match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const [r, g, bl, alpha] = m[1].split(',').map((s) => parseFloat(s));
  if (alpha !== undefined && alpha < 0.1) return null;
  return rgbToHex({ r, g, b: bl });
}

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function luminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** The text colour to use on a background: the template's light or dark, whichever reads better. */
export function textOn(background: string, light: string, dark: string): { colour: string; ratio: number; isLight: boolean } {
  const onLight = contrast(background, light);
  const onDark = contrast(background, dark);
  return onLight >= onDark
    ? { colour: light, ratio: onLight, isLight: true }
    : { colour: dark, ratio: onDark, isLight: false };
}

export function distance(a: string, b: string): number {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  return Math.sqrt((x.r - y.r) ** 2 + (x.g - y.g) ** 2 + (x.b - y.b) ** 2);
}

export function isNearWhite(hex: string): boolean {
  const { r, g, b } = hexToRgb(hex);
  return r > 240 && g > 240 && b > 240;
}

/**
 * Groups colours that are close to each other. Each group keeps its most used colour.
 * Input is a map of colour → how often it appears. Output is sorted, most used first.
 */
export function groupColours(counts: Map<string, number>, threshold = 28): { hex: string; count: number }[] {
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const groups: { hex: string; count: number }[] = [];
  for (const [hex, count] of sorted) {
    const near = groups.find((g) => distance(g.hex, hex) < threshold);
    if (near) near.count += count;
    else groups.push({ hex, count });
  }
  return groups.sort((a, b) => b.count - a.count);
}

export function rgbLabel(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  return `${r} ${g} ${b}`;
}
