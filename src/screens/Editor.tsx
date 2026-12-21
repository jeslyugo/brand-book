import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronLeft, LayoutGrid, ChevronRight, Download, LoaderCircle, Pipette, Plus, RotateCcw, Trash2, TriangleAlert } from 'lucide-react';
import { normaliseHex } from '../lib/colour';
import { FONT_PAIRS, findPair } from '../lib/fontPairs';
import { MAX_COLOURS, MIN_COLOURS, type BrandColour, type Client, type ClientDispatch } from '../state';
import { TEMPLATES, findTemplate } from '../templates';
import type { ResolvedColour } from '../templates/types';
import { PageFrame } from '../editor/PageFrame';
import { useSaveState } from '../brands';
import { resolveColours } from '../templates/resolve';

const READABLE = 4.5;
const CONTROL_TABS = [
  { id: 'colours', label: 'Colours' },
  { id: 'fonts', label: 'Fonts' },
  { id: 'readability', label: 'Readability' },
] as const;
type ControlTab = (typeof CONTROL_TABS)[number]['id'];
/** Vercel refuses requests over 4.5 MB (src/pdf/handler.ts). */
const MAX_PDF_REQUEST = 4_400_000;
const PDF_TIMEOUT_MS = 60_000;
type PdfState = { kind: 'idle' } | { kind: 'making' } | { kind: 'error'; message: string };

export function Editor({ client, dispatch }: { client: Client; dispatch: ClientDispatch }) {
  const [pageIndex, setPageIndex] = useState(0);
  const [selectedId, setSelectedId] = useState(client.colours[0]?.id);
  const [tab, setTab] = useState<ControlTab>('colours');
  const [pdf, setPdf] = useState<PdfState>({ kind: 'idle' });
  const saveState = useSaveState();
  const stripRef = useRef<HTMLOListElement>(null);
  const controlsRef = useRef<HTMLElement>(null);
  const fonts = findPair(client.pairId);
  const template = findTemplate(client.templateId);
  const t = template.tokens;

  const colours: ResolvedColour[] = useMemo(() => resolveColours(client.colours, t), [client.colours, t]);

  const selected = client.colours.find((c) => c.id === selectedId) ?? client.colours[0];
  const pages = template.pages;
  const current = pages[Math.min(pageIndex, pages.length - 1)];
  const CurrentPage = current.Page;
  const contents = pages.map((pg, i) => ({ title: pg.title, section: pg.section, number: i + 1 }));

  async function downloadPdf() {
    const body = JSON.stringify({ client });
    if (body.length > MAX_PDF_REQUEST) {
      setPdf({ kind: 'error', message: 'This logo file is too large for the PDF. Upload a smaller SVG or PNG (under 3 MB).' });
      return;
    }
    setPdf({ kind: 'making' });
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), PDF_TIMEOUT_MS);
    try {
      const res = await fetch('/api/pdf', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, signal: abort.signal });
      if (!res.ok || res.headers.get('Content-Type') !== 'application/pdf') throw new Error(`PDF ${res.status}`);
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement('a');
      a.href = url;
      a.download = `${fileSlug(client.name)}-brand-book.pdf`;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setPdf({ kind: 'idle' });
    } catch {
      setPdf({ kind: 'error', message: "We couldn't make the PDF. Try again; your answers are kept." });
    } finally {
      clearTimeout(timer);
    }
  }

  // Keep the current page's chip in view when the strip scrolls sideways (phone).
  useEffect(() => {
    const strip = stripRef.current;
    const chip = strip?.children[pageIndex] as HTMLElement | undefined;
    if (!strip || !chip) return;
    const left = chip.offsetLeft - strip.offsetLeft;
    if (left < strip.scrollLeft || left + chip.offsetWidth > strip.scrollLeft + strip.clientWidth) {
      strip.scrollLeft = left - (strip.clientWidth - chip.offsetWidth) / 2;
    }
  }, [pageIndex]);

  return (
    <div className="editor">
      <header className="editor-head">
        <div className="editor-title">
          <span className="eyebrow">
            Brand book · {template.name} ·{' '}
            <span className={saveState === 'error' ? 'save-state save-state-error' : 'save-state'} role="status">
              {saveState === 'saved' ? 'Saved' : saveState === 'saving' ? 'Saving…' : "Couldn't save. We'll keep trying."}
            </span>
          </span>
          <h1 className="display">{client.name}</h1>
        </div>
        <div className="editor-actions">
          <div className="seg template-switch" role="group" aria-label="Template">
            {TEMPLATES.map((tp) => (
              <button key={tp.id} aria-pressed={tp.id === template.id} onClick={() => dispatch({ type: 'setTemplate', templateId: tp.id })}>
                {tp.name}
              </button>
            ))}
          </div>
          <button className="btn btn-secondary" onClick={() => dispatch({ type: 'clear' })}>
            <LayoutGrid aria-hidden="true" />
            All brands
          </button>
          <button className="btn btn-accent btn-lg" onClick={downloadPdf} disabled={pdf.kind === 'making'} aria-describedby="pdf-status">
            {pdf.kind === 'making' ? <LoaderCircle className="spin" aria-hidden="true" /> : <Download aria-hidden="true" />}
            {pdf.kind === 'making' ? 'Making your brand book…' : 'Download PDF'}
          </button>
        </div>
        <p id="pdf-status" className={pdf.kind === 'error' ? 'pdf-status pdf-status-error' : 'pdf-status'} role="status">
          {pdf.kind === 'making' ? 'About 10 seconds. Keep this tab open.' : pdf.kind === 'error' ? pdf.message : ''}
        </p>
      </header>

      <div className="editor-body">
        <nav className="pages-nav tile" aria-label="Pages">
          <div className="pages-nav-head">
            <span className="eyebrow">Pages</span>
            <span className="h3">{pages.length}</span>
          </div>
          <ol className="pages-list">
            {pages.map((pg, i) => (
              <li key={pg.id}>
                <button className="page-row" aria-current={i === pageIndex ? 'page' : undefined} onClick={() => setPageIndex(i)}>
                  <span className="mono page-row-n">{String(i + 1).padStart(2, '0')}</span>
                  <span className="page-row-title">{pg.title}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <section className="book card" aria-label="Brand book preview">
          <div className="book-stage" style={{ ['--page-ratio' as string]: t.page.width / t.page.height }}>
          <div className="book-fit">
          <PageFrame width={t.page.width} height={t.page.height} label={`Page ${pageIndex + 1}: ${current.title}`}>
            <CurrentPage
              client={client}
              tokens={t}
              fonts={fonts}
              colours={colours}
              pageNumber={pageIndex + 1}
              pageCount={pages.length}
              title={current.title}
              section={current.section}
              contents={contents}
            />
          </PageFrame>
          </div>
          </div>
          <div className="book-pager">
            <button className="icon-btn" aria-label="Previous page" disabled={pageIndex === 0} onClick={() => setPageIndex((i) => i - 1)}>
              <ChevronLeft />
            </button>
            <span className="small muted">
              {current.title} · {pageIndex + 1} / {pages.length}
            </span>
            <button className="icon-btn" aria-label="Next page" disabled={pageIndex === pages.length - 1} onClick={() => setPageIndex((i) => i + 1)}>
              <ChevronRight />
            </button>
          </div>
          <ol className="page-strip" ref={stripRef} aria-label="Pages">
            {pages.map((pg, i) => (
              <li key={pg.id}>
                <button
                  className="page-chip mono"
                  aria-label={`${i + 1}: ${pg.title}`}
                  title={pg.title}
                  aria-current={i === pageIndex ? 'page' : undefined}
                  onClick={() => setPageIndex(i)}
                >
                  {String(i + 1).padStart(2, '0')}
                </button>
              </li>
            ))}
          </ol>
        </section>

        <aside className="controls" aria-label="Colours and fonts" ref={controlsRef}>
          <div className="control-tabs seg" role="group" aria-label="Show controls">
            {CONTROL_TABS.map((c) => (
              <button key={c.id} aria-pressed={tab === c.id} aria-controls={`ctl-${c.id}`} onClick={() => {
                  setTab(c.id);
                  if (controlsRef.current) controlsRef.current.scrollTop = 0;
                }}>
                {c.label}
              </button>
            ))}
          </div>
          <div className="ctl" id="ctl-colours" data-active={tab === 'colours' || undefined}>
            <ColoursTile client={client} dispatch={dispatch} selected={selected} onSelect={setSelectedId} />
          </div>
          <div className="ctl" id="ctl-fonts" data-active={tab === 'fonts' || undefined}>
            <FontsTile pairId={client.pairId} dispatch={dispatch} />
          </div>
          <div className="ctl" id="ctl-readability" data-active={tab === 'readability' || undefined}>
            <ReadabilityTile colours={colours} light={t.colour.light} />
          </div>
        </aside>
      </div>
    </div>
  );
}

function ColoursTile({
  client,
  dispatch,
  selected,
  onSelect,
}: {
  client: Client;
  dispatch: ClientDispatch;
  selected: BrandColour;
  onSelect: (id: string) => void;
}) {
  const [draft, setDraft] = useState(selected.hex);
  const [error, setError] = useState('');
  const nameId = useId();
  const hexId = useId();
  const pickId = useId();
  const errId = useId();
  const anyFromLogo = client.colours.some((c) => c.fromLogo);

  useEffect(() => {
    setDraft(selected.hex);
    setError('');
  }, [selected.id, selected.hex]);

  function commitHex() {
    const hex = normaliseHex(draft);
    if (!hex) {
      setError("That's not a hex code. Use 6 characters after #.");
      return;
    }
    setError('');
    setDraft(hex);
    if (hex !== selected.hex) dispatch({ type: 'setColour', id: selected.id, patch: { hex } });
  }

  return (
    <section className="tile" aria-labelledby="colours-heading">
      <div className="tile-head">
        <div className="tile-stat">
          <span className="eyebrow" id="colours-heading">
            Colours
          </span>
          <span className="big-number">{client.colours.length}</span>
        </div>
        {anyFromLogo && (
          <span className="tag tag-accent">
            <Pipette aria-hidden="true" strokeWidth={1.75} />
            From the logo
          </span>
        )}
      </div>

      <div className="swatch-row" role="group" aria-label="Brand colours">
        {client.colours.map((c) => (
          <button
            key={c.id}
            className="swatch"
            style={{ background: c.hex }}
            aria-label={`${c.name || 'Colour'}, ${c.hex}`}
            aria-pressed={c.id === selected.id}
            onClick={() => onSelect(c.id)}
          />
        ))}
        {client.colours.length < MAX_COLOURS && (
          <button
            className="swatch swatch-add"
            aria-label="Add a colour"
            onClick={() => {
              dispatch({ type: 'addColour' });
            }}
          >
            <Plus aria-hidden="true" strokeWidth={1.75} />
          </button>
        )}
      </div>

      <div className="colour-detail">
        <div className="field">
          <label className="field-label" htmlFor={nameId}>
            Name
          </label>
          <input
            id={nameId}
            className="input"
            value={selected.name}
            maxLength={24}
            onChange={(e) => dispatch({ type: 'setColour', id: selected.id, patch: { name: e.target.value } })}
          />
        </div>
        <div className="field">
          <label className="field-label" htmlFor={hexId}>
            Hex code
          </label>
          <div className="hex-field">
            <label className="hex-picker" htmlFor={pickId} style={{ background: selected.hex }}>
              <span className="visually-hidden">Pick a colour</span>
              <input
                id={pickId}
                type="color"
                value={selected.hex.toLowerCase()}
                onChange={(e) => dispatch({ type: 'setColour', id: selected.id, patch: { hex: e.target.value.toUpperCase() } })}
              />
            </label>
            <input
              id={hexId}
              className="input mono"
              value={draft}
              spellCheck={false}
              aria-invalid={error ? 'true' : 'false'}
              aria-describedby={error ? errId : undefined}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={commitHex}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitHex();
              }}
            />
          </div>
          {error && (
            <span id={errId} className="field-error">
              {error}
            </span>
          )}
        </div>
        <div className="colour-detail-actions">
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => dispatch({ type: 'resetColours' })}
            title="Go back to the colours suggested from the logo"
          >
            <RotateCcw aria-hidden="true" />
            Logo colours
          </button>
          <button
            className="btn btn-danger btn-sm"
            disabled={client.colours.length <= MIN_COLOURS}
            title={client.colours.length <= MIN_COLOURS ? 'A brand book needs at least 2 colours' : undefined}
            onClick={() => {
              const next = client.colours.find((c) => c.id !== selected.id);
              dispatch({ type: 'removeColour', id: selected.id });
              if (next) onSelect(next.id);
            }}
          >
            <Trash2 aria-hidden="true" />
            Remove
          </button>
        </div>
      </div>
    </section>
  );
}

function FontsTile({ pairId, dispatch }: { pairId: string; dispatch: ClientDispatch }) {
  const pair = findPair(pairId);
  return (
    <section className="tile" aria-labelledby="fonts-heading">
      <div className="tile-head">
        <div className="tile-stat" style={{ minWidth: 0 }}>
          <span className="eyebrow" id="fonts-heading">
            Fonts
          </span>
          <span className="h3">
            {pair.heading.name} + {pair.body.name}
          </span>
        </div>
        <span aria-hidden="true" style={{ fontFamily: pair.heading.stack, fontWeight: pair.heading.weight, fontSize: 40, lineHeight: 1 }}>
          Aa
        </span>
      </div>
      <div className="pair-grid" role="group" aria-label="Font pair">
        {FONT_PAIRS.map((p) => (
          <button key={p.id} className="pair" aria-pressed={p.id === pairId} onClick={() => dispatch({ type: 'setPair', pairId: p.id })}>
            <span style={{ fontFamily: p.heading.stack, fontWeight: p.heading.weight, fontSize: 22, lineHeight: 1 }} aria-hidden="true">
              Aa
            </span>
            <span className="pair-name">
              {p.heading.name}
              <span className="muted"> + {p.body.name}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

function ReadabilityTile({ colours, light }: { colours: ResolvedColour[]; light: string }) {
  const hard = colours.filter((c) => c.ratio < READABLE);
  return (
    <section className="tile tile-dark" aria-labelledby="read-heading">
      <div className="read-head">
        <span className={hard.length ? 'read-icon read-icon-warn' : 'read-icon'}>
          {hard.length ? <TriangleAlert aria-hidden="true" /> : <Check aria-hidden="true" />}
        </span>
        <div className="tile-stat">
          <span className="eyebrow" id="read-heading">
            Readability
          </span>
          <span style={{ fontWeight: 500 }}>
            {hard.length
              ? `Text on ${hard.map((c) => c.name).join(', ')} is hard to read in light or dark`
              : `Text on all ${colours.length} colours is easy to read`}
          </span>
        </div>
      </div>
      <ul className="read-list">
        {colours.map((c, i) => (
          <li key={c.name + i}>
            <span className="read-dot" style={{ background: c.hex, color: c.text }} aria-hidden="true">
              A
            </span>
            <span className="read-name">{c.name}</span>
            <span className="read-note">{c.ratio < READABLE ? 'Hard to read' : c.text === light ? 'Light text' : 'Dark text'}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** "Àdùn Juice Co." → "adun-juice-co", for the file name. */
function fileSlug(name: string) {
  const slug = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return slug || 'brand';
}
