// Reading, cleaning and colour-picking for uploaded SVG logos.
import { cssColourToHex, groupColours, isNearWhite } from './colour';

export const MAX_SVG_BYTES = 5 * 1024 * 1024;

export class LogoError extends Error {}

const BLOCKED_ELEMENTS = ['script', 'foreignObject', 'iframe', 'object', 'embed', 'audio', 'video', 'canvas'];

/** Parses an SVG and strips anything that could run code or load from elsewhere. */
export function cleanSvg(text: string): string {
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
  const root = doc.documentElement;
  if (doc.getElementsByTagName('parsererror').length > 0 || root.nodeName.toLowerCase() !== 'svg') {
    throw new LogoError("We couldn't read this SVG. Try exporting it again.");
  }

  for (const name of BLOCKED_ELEMENTS) {
    for (const el of Array.from(doc.getElementsByTagName(name))) el.remove();
  }

  for (const el of Array.from(root.querySelectorAll('*')).concat(root)) {
    for (const attr of Array.from(el.attributes)) {
      const n = attr.name.toLowerCase();
      const v = attr.value.trim().toLowerCase();
      if (n.startsWith('on')) el.removeAttribute(attr.name);
      else if ((n === 'href' || n === 'xlink:href') && !v.startsWith('#') && !v.startsWith('data:image/')) {
        el.removeAttribute(attr.name);
      } else if (v.includes('javascript:')) el.removeAttribute(attr.name);
    }
  }
  // Outside links in <style> (fonts, images) are dropped too.
  for (const style of Array.from(doc.getElementsByTagName('style'))) {
    style.textContent = (style.textContent ?? '').replace(/@import[^;]+;/gi, '').replace(/url\((?!\s*['"]?#)[^)]*\)/gi, 'none');
  }

  // Make sure it scales: give it a viewBox from its width and height if it has none.
  if (!root.getAttribute('viewBox')) {
    const w = parseFloat(root.getAttribute('width') ?? '');
    const h = parseFloat(root.getAttribute('height') ?? '');
    if (w > 0 && h > 0) root.setAttribute('viewBox', `0 0 ${w} ${h}`);
  }
  root.removeAttribute('width');
  root.removeAttribute('height');
  root.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  if (!root.getAttribute('xmlns')) root.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

  return new XMLSerializer().serializeToString(root);
}

const SHAPES = new Set(['path', 'rect', 'circle', 'ellipse', 'polygon', 'polyline', 'line', 'text', 'tspan']);

/** Reads the fill colours of an SVG (fill, stop-color, style attributes and <style> rules). */
export function svgColours(svg: string): string[] {
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
  const counts = new Map<string, number>();
  const add = (raw: string | null | undefined, weight = 1) => {
    if (!raw) return;
    const hex = cssColourToHex(raw);
    if (hex) counts.set(hex, (counts.get(hex) ?? 0) + weight);
  };

  let shapes = 0;
  let shapesWithColour = 0;
  for (const el of Array.from(doc.querySelectorAll('*'))) {
    const tag = el.nodeName.toLowerCase();
    const style = el.getAttribute('style') ?? '';
    const styleFill = style.match(/(?:^|;)\s*fill\s*:\s*([^;]+)/i)?.[1];
    const styleStop = style.match(/stop-color\s*:\s*([^;]+)/i)?.[1];
    add(el.getAttribute('fill'));
    add(styleFill);
    add(el.getAttribute('stop-color'));
    add(styleStop);
    if (SHAPES.has(tag)) {
      shapes += 1;
      if (el.getAttribute('fill') || styleFill || el.getAttribute('class') || el.closest('[fill]')) shapesWithColour += 1;
    }
  }
  for (const style of Array.from(doc.getElementsByTagName('style'))) {
    const css = style.textContent ?? '';
    for (const m of css.matchAll(/(?:fill|stop-color)\s*:\s*([^;}]+)/gi)) add(m[1]);
  }
  // Shapes with no fill anywhere are drawn black.
  if (shapes > shapesWithColour) add('#000000', shapes - shapesWithColour);

  const grouped = groupColours(counts);
  // Near-white fills are often knock-outs: keep them, but after the real colours.
  const strong = grouped.filter((g) => !isNearWhite(g.hex));
  const white = grouped.filter((g) => isNearWhite(g.hex));
  return [...strong, ...white].map((g) => g.hex);
}

export async function readSvgFile(file: File): Promise<string> {
  const isSvg = file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg');
  if (!isSvg) {
    throw new LogoError('Brand Book needs an SVG. In Illustrator: File → Export → SVG.');
  }
  if (file.size > MAX_SVG_BYTES) {
    throw new LogoError("We couldn't read this SVG. Try exporting it again.");
  }
  return cleanSvg(await file.text());
}

/** Width ÷ height from the SVG's viewBox (1 if it has none). */
export function svgAspect(svg: string): number {
  const vb = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement.getAttribute('viewBox');
  const [, , w, h] = (vb ?? '').split(/[\s,]+/).map(Number);
  return w > 0 && h > 0 ? w / h : 1;
}

export function svgDataUrl(svg: string): string {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
