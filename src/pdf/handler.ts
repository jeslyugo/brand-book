// Makes the brand book PDF on the server: the same pages as the preview, opened in a
// headless Chrome with their fonts inside, saved as one PDF with the text kept as text.
// Runs as a Vercel function (api/pdf.js) and, on a laptop, through the dev server (vite.config.ts).
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Browser, Page } from 'puppeteer-core';
import { Zip, ZipPassThrough } from 'fflate';
import { isHex } from '../lib/colour';
import { FONT_PAIRS, findPair } from '../lib/fontPairs';
import type { AddedPage, Client } from '../state';
import { MAX_ADDED_PAGES, findLayout } from '../templates/layouts';
import { TEMPLATES, findTemplate } from '../templates';
import { renderBookHtml } from './renderBook';
import { composeBook } from '../templates/compose';

/** Vercel refuses bodies over 4.5 MB, so the app checks this before it sends. */
export const MAX_BODY_BYTES = 4_400_000;

export class PdfInputError extends Error {}

/** Checks the client the browser sent; nothing from it is trusted as it is. */
export function readClient(input: unknown): Client {
  const c = (input as { client?: unknown })?.client as Partial<Client> | undefined;
  const bad = (why: string) => new PdfInputError(why);
  if (!c || typeof c !== 'object') throw bad('No client');
  if (typeof c.name !== 'string' || !c.name.trim() || c.name.length > 120) throw bad('Name');
  const logo = c.logo;
  if (
    !logo ||
    (logo.kind !== 'svg' && logo.kind !== 'png') ||
    typeof logo.src !== 'string' ||
    !/^data:image\/(svg\+xml|png)[;,]/.test(logo.src) ||
    typeof logo.aspect !== 'number' ||
    !(logo.aspect > 0 && logo.aspect < 100)
  )
    throw bad('Logo');
  if (!Array.isArray(c.colours) || c.colours.length < 2 || c.colours.length > 5) throw bad('Colours');
  const colours = c.colours.map((x, i) => {
    if (!x || typeof x.hex !== 'string' || !isHex(x.hex)) throw bad('Colour');
    return { id: String(i), name: typeof x.name === 'string' ? x.name.slice(0, 24) : '', hex: x.hex.toUpperCase(), fromLogo: false };
  });
  if (typeof c.pairId !== 'string' || !FONT_PAIRS.some((p) => p.id === c.pairId)) throw bad('Fonts');
  if (c.templateId !== undefined && !TEMPLATES.some((t) => t.id === c.templateId)) throw bad('Template');
  const added = readAdded(c.added, bad);
  if (c.order !== undefined && (!Array.isArray(c.order) || c.order.length > 60 || c.order.some((k) => typeof k !== 'string' || k.length > 64))) throw bad('Order');
  return {
    id: 'pdf',
    name: c.name.trim(),
    logo: { kind: logo.kind, src: logo.src, aspect: logo.aspect, fileName: '' },
    logoColours: [],
    colours,
    pairId: c.pairId,
    templateId: c.templateId,
    added,
    order: c.order,
  };
}

/** Added pages: known layouts only, known fields only, each within its length. */
function readAdded(input: unknown, bad: (why: string) => Error): AddedPage[] {
  if (input === undefined) return [];
  if (!Array.isArray(input) || input.length > MAX_ADDED_PAGES) throw bad('Pages');
  return input.map((a) => {
    const spec = a && typeof a === 'object' ? findLayout(String(a.layoutId)) : undefined;
    if (!spec || typeof a.uid !== 'string' || a.uid.length > 64 || !a.fields || typeof a.fields !== 'object') throw bad('Page');
    const fields: Record<string, string> = {};
    for (const f of spec.fields) {
      const v = a.fields[f.key];
      if (v !== undefined && typeof v !== 'string') throw bad('Page text');
      if (typeof v === 'string') fields[f.key] = v.slice(0, f.max);
    }
    return { uid: a.uid, layoutId: spec.id, fields };
  });
}

async function launch(): Promise<Browser> {
  const puppeteer = (await import('puppeteer-core')).default;
  if (process.env.VERCEL) {
    const chromium = (await import('@sparticuz/chromium')).default;
    return puppeteer.launch({ args: chromium.args, executablePath: await chromium.executablePath(), headless: true });
  }
  const executablePath = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  return puppeteer.launch({ executablePath, headless: true });
}

/**
 * Opens the book in headless Chrome, checks every font loaded, then hands the page to
 * `use`. The PDF and the PNG pages both come from here, so both refuse to fall back to
 * another font. `fontOrigin` is only for the dev server, where font files are served
 * from it; in the built function the fonts are inside the page and nothing is fetched.
 */
async function withBook<T>(client: Client, fontOrigin: string | undefined, scale: number, use: (page: Page) => Promise<T>): Promise<T> {
  const { width, height } = findTemplate(client.templateId).tokens.page;
  const html = renderBookHtml(client, fontOrigin);
  const browser = await launch();
  try {
    const page = await browser.newPage();
    await page.setJavaScriptEnabled(false);
    await page.setRequestInterception(true);
    page.on('request', (req) => {
      const url = req.url();
      const allowed = url.startsWith('data:') || (fontOrigin !== undefined && url.startsWith(fontOrigin));
      if (allowed) void req.continue();
      else void req.abort();
    });
    await page.setViewport({ width, height, deviceScaleFactor: scale });
    // Dev only: put the page on the dev server's origin, so its font files load as same-origin.
    if (fontOrigin) await page.goto(fontOrigin, { waitUntil: 'load', timeout: 10_000 });
    await page.setContent(html, { waitUntil: 'load', timeout: 20_000 });
    await page.evaluateHandle('document.fonts.ready');
    // Never ship a file that fell back to another font.
    const pair = findPair(client.pairId);
    const missing = (await page.evaluate(
      `(${JSON.stringify([pair.heading, pair.body])}).filter(f => !document.fonts.check(f.weight + ' 16px "' + f.family + '"', 'Aa')).map(f => f.family)`,
    )) as string[];
    if (missing.length) throw new Error(`Fonts not loaded: ${missing.join(', ')}`);
    return await use(page);
  } finally {
    await browser.close();
  }
}

/** The brand book as one PDF. */
export async function makePdf(client: Client, fontOrigin?: string): Promise<Uint8Array> {
  const { width, height } = findTemplate(client.templateId).tokens.page;
  return withBook(client, fontOrigin, 1, (page) =>
    page.pdf({ width: `${width}px`, height: `${height}px`, printBackground: true, preferCSSPageSize: true, timeout: 30_000 }),
  );
}

/** PNG pages are made at twice the page's size, so they stay sharp on high-density screens. */
export const PNG_SCALE = 2;

/**
 * The brand book as PNG pages in a zip, one file per page, named in page order.
 * `onStart` runs once the fonts have loaded, before the first byte; `onChunk` gets the
 * zip as it is made, so a long book streams out instead of being held in memory.
 */
export async function makePngZip(
  client: Client,
  fontOrigin: string | undefined,
  onStart: () => void,
  onChunk: (chunk: Uint8Array) => void,
): Promise<void> {
  const slug = fileSlug(client.name);
  await withBook(client, fontOrigin, PNG_SCALE, async (page) => {
    const sheets = await page.$$('.pdf-page');
    const titles = composeBook(findTemplate(client.templateId), client).map((b) => b.title);
    onStart();
    await new Promise<void>((resolve, reject) => {
      const zip = new Zip((err, data, final) => {
        if (err) return reject(err);
        onChunk(data);
        if (final) resolve();
      });
      (async () => {
        for (let i = 0; i < sheets.length; i++) {
          const png = await sheets[i].screenshot({ type: 'png' });
          // PNGs are already compressed, so they are stored as they are.
          const file = new ZipPassThrough(`${slug}-brand-book/${String(i + 1).padStart(2, '0')}-${fileSlug(titles[i] ?? 'page')}.png`);
          zip.add(file);
          file.push(png, true);
        }
        zip.end();
      })().catch(reject);
    });
  });
}

/** "Àdùn Juice Co." → "adun-juice-co", for file names. */
export function fileSlug(text: string): string {
  return (
    text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'brand'
  );
}

async function readJson(req: IncomingMessage & { body?: unknown }): Promise<unknown> {
  if (req.body !== undefined) return typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  let size = 0;
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new PdfInputError('Too large');
    chunks.push(chunk as Buffer);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

export async function handlePdf(req: IncomingMessage, res: ServerResponse, fontOrigin?: string) {
  const fail = (status: number, message: string) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: message }));
  };
  if (req.method !== 'POST') return fail(405, 'Use POST');
  let client: Client;
  let format: 'pdf' | 'png';
  try {
    const body = await readJson(req);
    client = readClient(body);
    const asked = (body as { format?: unknown }).format;
    if (asked !== undefined && asked !== 'pdf' && asked !== 'png') throw new PdfInputError('Format');
    format = asked === 'png' ? 'png' : 'pdf';
  } catch {
    return fail(400, 'That brand book could not be read.');
  }
  if (format === 'png') return sendPngs(res, client, fontOrigin, fail);
  try {
    const pdf = await makePdf(client, fontOrigin);
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Length', String(pdf.byteLength));
    res.setHeader('Cache-Control', 'no-store');
    res.end(Buffer.from(pdf));
  } catch (err) {
    console.error('PDF failed', err);
    fail(500, 'The PDF could not be made.');
  }
}

/** Streams the PNG zip; once bytes have gone out, a failure can only cut the download short. */
async function sendPngs(res: ServerResponse, client: Client, fontOrigin: string | undefined, fail: (status: number, message: string) => void) {
  let started = false;
  try {
    await makePngZip(
      client,
      fontOrigin,
      () => {
        started = true;
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/zip');
        res.setHeader('Content-Disposition', `attachment; filename="${fileSlug(client.name)}-brand-book-png.zip"`);
        res.setHeader('Cache-Control', 'no-store');
      },
      (chunk) => res.write(Buffer.from(chunk)),
    );
    res.end();
  } catch (err) {
    console.error('PNG pages failed', err);
    if (started) res.destroy(err as Error);
    else fail(500, 'The PNG pages could not be made.');
  }
}

/** The Vercel function. */
export default function handler(req: IncomingMessage, res: ServerResponse) {
  return handlePdf(req, res);
}
