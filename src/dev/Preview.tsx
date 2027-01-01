// /preview, in `npm run dev` only (src/main.tsx): the editor with a made-up client, for checking
// templates without signing in. Nothing here is saved, in this browser or in an account.
//
//   /preview                         the editor, on the newest template
//   /preview?client=long             another made-up client (see CLIENTS)
//   /preview?template=template-1     another template
//   /preview?pair=syne-manrope       another font pair
//   /preview?added                   with one of each ready-made layout added
//   /preview?stress                  the most a book can hold: 12 added pages, longest text
//   /preview?json                    the client as the PDF route takes it
//   /preview?sheet                   every page of the book at once
// "All brands" there opens New client, to try a logo upload.
import { useReducer } from 'react';
import { PageFrame } from '../editor/PageFrame';
import { findPair } from '../lib/fontPairs';
import { Editor } from '../screens/Editor';
import { NewClient } from '../screens/NewClient';
import { newClient, reducer, type Client } from '../state';
import { TEMPLATES, findTemplate } from '../templates';
import { composeBook } from '../templates/compose';
import { LAYOUTS, MAX_ADDED_PAGES, starterFields } from '../templates/layouts';
import { resolveColours } from '../templates/resolve';

const svg = (w: number, h: number, body: string) => ({
  kind: 'svg' as const,
  src: `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`)}`,
  aspect: w / h,
  fileName: 'made-up.svg',
});

/** A wide logo: a wave in a circle beside drawn letters. */
const wide = (ink: string, accent: string) =>
  svg(
    360,
    96,
    `<circle cx="48" cy="48" r="46" fill="${ink}"/><path d="M12 56c12-16 24-16 36 0s24 16 36 0" fill="none" stroke="#fff" stroke-width="9"/><circle cx="48" cy="28" r="8" fill="${accent}"/>` +
      `<g fill="none" stroke="${ink}" stroke-width="12"><path d="M118 20h48M142 20v58M186 40v38M214 59a17 17 0 1 0 34 0a17 17 0 1 0-34 0M248 14v64M268 58h34a17 17 0 1 0-5 13M324 14v64"/></g><circle cx="186" cy="22" r="8" fill="${accent}"/>`,
  );
/** A tall logo. */
const tall = (ink: string, accent: string) =>
  svg(120, 200, `<path d="M60 4l56 60v80H4V64z" fill="${ink}"/><path d="M60 50l26 30v40H34V80z" fill="#fff"/><path d="M4 160h112v16H4zM24 184h72v12H24z" fill="${accent}"/>`);

const CLIENTS: Record<string, { name: string; logo: Client['logo']; colours: string[]; pairId?: string }> = {
  tide: { name: 'Tidel Coffee', logo: wide('#17324D', '#F2684A'), colours: ['#17324D', '#F2684A', '#BFD8D2'] },
  long: { name: 'Northwold & Abernathy Landscape Architects', logo: tall('#2F5D3A', '#E9B44C'), colours: ['#E9B44C', '#2F5D3A', '#F6F3EA', '#9C3D2E', '#1D1D1B'], pairId: 'syne-manrope' },
  two: { name: 'Oko', logo: tall('#111111', '#6B4EE6'), colours: ['#6B4EE6', '#F4F1EA'], pairId: 'space-inter' },
  pale: { name: 'Àdùn & Ọmọ', logo: wide('#8A4B08', '#F7D154'), colours: ['#FDFBF5', '#F7D154', '#8A4B08', '#C7C7C7'], pairId: 'playfair-source' },
};

const query = new URLSearchParams(window.location.search);

function madeUp(): Client {
  const c = CLIENTS[query.get('client') ?? ''] ?? CLIENTS.tide;
  const base = newClient(c.name, c.logo, c.colours);
  const client: Client = {
    ...base,
    pairId: query.get('pair') ?? c.pairId ?? base.pairId,
    templateId: query.get('template') ?? TEMPLATES[TEMPLATES.length - 1].id,
  };
  if (query.has('added')) client.added = LAYOUTS.map((l) => ({ uid: l.id, layoutId: l.id, fields: starterFields(l, client) }));
  if (query.has('stress'))
    client.added = Array.from({ length: MAX_ADDED_PAGES }, (_, i) => {
      const l = LAYOUTS[i % LAYOUTS.length];
      const fill = (max: number) => 'Everyone who writes for the brand starts here and keeps to it. '.repeat(4).slice(0, max).trim();
      return { uid: `${l.id}-${i}`, layoutId: l.id, fields: Object.fromEntries(l.fields.map((f) => [f.key, f.kind === 'list' ? Array(3).fill(fill(Math.floor(f.max / 3) - 1)).join('\n') : fill(f.max)])) };
    });
  return client;
}

export function Preview() {
  if (query.has('json')) return <pre id="json">{JSON.stringify({ client: madeUp() })}</pre>;
  return <Book />;
}

function Book() {
  // The same reducer as the app, without the saving around it (useClient).
  const [client, dispatch] = useReducer(reducer, null, madeUp);
  if (!client) return <NewClient dispatch={dispatch} />;
  if (query.has('sheet')) return <Sheet client={client} />;
  return <Editor key={client.id} client={client} dispatch={dispatch} />;
}

function Sheet({ client }: { client: Client }) {
  const template = findTemplate(client.templateId);
  const t = template.tokens;
  const pages = composeBook(template, client);
  const contents = pages.map((pg, i) => ({ title: pg.title, section: pg.section, number: i + 1 }));
  const cols = Number(query.get('cols')) || 2;
  const from = Number(query.get('from')) || 1;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap: 16, padding: 16 }}>
      {pages.map(({ key, title, section, Page, fields }, i) => i + 1 < from ? null : (
        <PageFrame key={key} width={t.page.width} height={t.page.height} label={`Page ${i + 1}: ${title}`}>
          <Page
            client={client}
            tokens={t}
            fonts={findPair(client.pairId)}
            colours={resolveColours(client.colours, t)}
            pageNumber={i + 1}
            pageCount={pages.length}
            title={title}
            section={section}
            contents={contents}
            fields={fields}
          />
        </PageFrame>
      ))}
    </div>
  );
}
