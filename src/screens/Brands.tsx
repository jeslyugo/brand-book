import { useMemo, useState } from 'react';
import { LogOut, Plus, Trash2 } from 'lucide-react';
import { findPair } from '../lib/fontPairs';
import type { Client } from '../state';
import { findTemplate } from '../templates';
import { resolveColours } from '../templates/resolve';
import { PageFrame } from '../editor/PageFrame';
import { composeBook } from '../templates/compose';

const ago = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

/** "just now", "5 minutes ago", "yesterday", "3 weeks ago". */
function edited(at: number | undefined): string {
  if (!at) return 'Edited a while ago';
  const s = Math.round((at - Date.now()) / 1000);
  if (s > -60) return 'Edited just now';
  const steps: [Intl.RelativeTimeFormatUnit, number][] = [
    ['minute', 60],
    ['hour', 3600],
    ['day', 86400],
    ['week', 604800],
    ['month', 2629800],
    ['year', 31557600],
  ];
  let unit = steps[0];
  for (const step of steps) if (-s >= step[1]) unit = step;
  return `Edited ${ago.format(Math.round(s / unit[1]), unit[0])}`;
}

/** The brand's cover, drawn by its own template with its own colours and fonts. */
function Cover({ brand }: { brand: Client }) {
  const template = findTemplate(brand.templateId);
  const t = template.tokens;
  const colours = useMemo(() => resolveColours(brand.colours, t), [brand.colours, t]);
  const book = composeBook(template, brand);
  const first = book[0];
  const Page = first.Page;
  const contents = book.map((pg, i) => ({ title: pg.title, section: pg.section, number: i + 1 }));
  return (
    <PageFrame width={t.page.width} height={t.page.height} label={`${brand.name} cover`}>
      <Page
        client={brand}
        tokens={t}
        fonts={findPair(brand.pairId)}
        colours={colours}
        pageNumber={1}
        pageCount={book.length}
        title={first.title}
        section={first.section}
        contents={contents}
        fields={first.fields}
      />
    </PageFrame>
  );
}

export function Brands({
  brands,
  email,
  imported,
  onSignOut,
  onOpen,
  onNew,
  onDelete,
}: {
  brands: Client[];
  email: string;
  imported: number;
  onSignOut: () => void;
  onOpen: (brand: Client) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
}) {
  const [confirming, setConfirming] = useState<string | null>(null);

  return (
    <div className="start">
      <header className="topbar">
        <span className="wordmark">Brand Book</span>
        <span className="account">
          <span className="small muted account-email">{email}</span>
          <button className="btn btn-ghost btn-sm" onClick={onSignOut}>
            <LogOut aria-hidden="true" />
            Sign out
          </button>
        </span>
      </header>

      <main className="brands">
        <div className="brands-head">
          <div className="start-intro">
            <span className="eyebrow">Your brands · {brands.length}</span>
            <h1 className="display">All brands</h1>
            <p className="body-lg muted" style={{ margin: 0 }}>
              Every brand book you've made, saved to your account.
            </p>
          </div>
          <button className="btn btn-accent btn-lg" onClick={onNew}>
            <Plus aria-hidden="true" />
            New brand
          </button>
        </div>

        {imported > 0 && (
          <p className="tag tag-accent brands-imported" role="status">
            {imported === 1 ? 'We brought over 1 brand from this browser.' : `We brought over ${imported} brands from this browser.`}
          </p>
        )}

        <ul className="brands-grid">
          {brands.map((b) => (
            <li key={b.id} className="brand-card">
              <button className="brand-open" onClick={() => onOpen(b)}>
                <Cover brand={b} />
                <span className="h3 brand-name">{b.name}</span>
              </button>
              {confirming === b.id ? (
                <div className="brand-meta brand-confirm" role="alert">
                  <span className="small">Delete {b.name}? This can't be undone.</span>
                  <span className="brand-confirm-actions">
                    <button className="btn btn-ghost btn-sm" onClick={() => setConfirming(null)}>
                      Cancel
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => {
                        setConfirming(null);
                        onDelete(b.id);
                      }}
                    >
                      Delete
                    </button>
                  </span>
                </div>
              ) : (
                <div className="brand-meta">
                  <span className="small muted">
                    {findTemplate(b.templateId).name} · {edited(b.updatedAt)}
                  </span>
                  <button className="icon-btn" aria-label={`Delete ${b.name}`} onClick={() => setConfirming(b.id)}>
                    <Trash2 aria-hidden="true" />
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
