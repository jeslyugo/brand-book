// Reading PNG logos: suggested colours from their pixels, and a clean copy to show.
import { groupColours, rgbToHex } from './colour';

export const MAX_PNG_BYTES = 5 * 1024 * 1024;
const MAX_SIDE = 1200; // big enough for every page, small enough to keep in the tab
const MAX_SAMPLES = 60000;
const NEAR_WHITE = 235;
const SEE_THROUGH = 128;
const MIN_SHARE = 0.02; // colours under 2% of the logo are edges and specks

export class PngError extends Error {}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new PngError("We couldn't read this PNG. Try exporting it again."));
    };
    img.src = url;
  });
}

/**
 * If the PNG has a solid white background, make the white around the logo see-through,
 * starting from the edges so white inside the logo stays.
 */
function clearWhiteBackground(data: Uint8ClampedArray, w: number, h: number) {
  const isWhite = (i: number) => data[i + 3] > 250 && data[i] >= 240 && data[i + 1] >= 240 && data[i + 2] >= 240;
  // Only when the border is mostly solid white.
  let border = 0;
  let whiteBorder = 0;
  for (let x = 0; x < w; x += 4) {
    for (const y of [0, h - 1]) {
      border++;
      if (isWhite((y * w + x) * 4)) whiteBorder++;
    }
  }
  if (whiteBorder / Math.max(border, 1) < 0.9) return;

  const seen = new Uint8Array(w * h);
  const stack: number[] = [];
  const push = (x: number, y: number) => {
    const p = y * w + x;
    if (!seen[p] && isWhite(p * 4)) {
      seen[p] = 1;
      stack.push(p);
    }
  };
  for (let x = 0; x < w; x++) {
    push(x, 0);
    push(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    push(0, y);
    push(w - 1, y);
  }
  while (stack.length) {
    const p = stack.pop()!;
    data[p * 4 + 3] = 0;
    const x = p % w;
    const y = (p - x) / w;
    if (x > 0) push(x - 1, y);
    if (x < w - 1) push(x + 1, y);
    if (y > 0) push(x, y - 1);
    if (y < h - 1) push(x, y + 1);
  }
}

/** Samples the pixels, ignores see-through and near-white ones, and groups similar colours. */
export function pixelColours(data: Uint8ClampedArray, pixels: number): string[] {
  const step = Math.max(1, Math.floor(pixels / MAX_SAMPLES));
  // Buckets of near-identical pixels (rounded to steps of 8), keeping the real average of each.
  const buckets = new Map<string, { count: number; r: number; g: number; b: number }>();
  let total = 0;
  for (let p = 0; p < pixels; p += step) {
    const i = p * 4;
    const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
    if (a < SEE_THROUGH) continue;
    if (r >= NEAR_WHITE && g >= NEAR_WHITE && b >= NEAR_WHITE) continue;
    const key = rgbToHex({ r: (r >> 3) * 8 + 4, g: (g >> 3) * 8 + 4, b: (b >> 3) * 8 + 4 });
    const bucket = buckets.get(key) ?? { count: 0, r: 0, g: 0, b: 0 };
    bucket.count++;
    bucket.r += r;
    bucket.g += g;
    bucket.b += b;
    buckets.set(key, bucket);
    total++;
  }
  const counts = new Map([...buckets].map(([key, v]) => [key, v.count]));
  const groups = groupColours(counts, 40);
  // Each group shows the true average colour of its largest bucket, not the rounded one.
  return groups
    .filter((g) => g.count / Math.max(total, 1) >= MIN_SHARE)
    .map((g) => {
      const v = buckets.get(g.hex)!;
      return rgbToHex({ r: v.r / v.count, g: v.g / v.count, b: v.b / v.count });
    });
}

export async function readPngFile(file: File): Promise<{ src: string; aspect: number; colours: string[] }> {
  if (file.size > MAX_PNG_BYTES) throw new PngError("This PNG is over 5 MB. Export a smaller one and try again.");
  const img = await loadImage(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new PngError("We couldn't read this PNG. Try exporting it again.");
  ctx.drawImage(img, 0, 0, w, h);
  const image = ctx.getImageData(0, 0, w, h);
  clearWhiteBackground(image.data, w, h);
  ctx.putImageData(image, 0, 0);
  const colours = pixelColours(image.data, w * h);
  if (colours.length === 0) throw new PngError("We couldn't find any colour in this PNG. Is the logo white on a see-through background?");
  return { src: canvas.toDataURL('image/png'), aspect: w / h, colours };
}
