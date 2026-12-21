import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, Download, FileImage, FileText, LoaderCircle } from 'lucide-react';

export type DownloadFormat = 'pdf' | 'png';

const CHOICES: { format: DownloadFormat; label: string; note: string; Icon: typeof FileText }[] = [
  { format: 'pdf', label: 'PDF', note: 'One file, ready to send', Icon: FileText },
  { format: 'png', label: 'PNG pages', note: 'A zip with one image per page', Icon: FileImage },
];

/** The Download button: opens a menu of PDF or PNG pages. */
export function DownloadMenu({ making, onPick, describedBy }: { making: DownloadFormat | null; onPick: (f: DownloadFormat) => void; describedBy: string }) {
  const [open, setOpen] = useState(false);
  // Which edge of the button the menu lines up with: the one that keeps it on screen.
  const [side, setSide] = useState<'left' | 'right'>('right');
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();

  // While a file is made the button is disabled, which drops focus; hand it back after.
  const wasBusy = useRef(false);
  useEffect(() => {
    if (wasBusy.current && making === null && (document.activeElement === document.body || document.activeElement === null)) button.current?.focus();
    wasBusy.current = making !== null;
  }, [making]);

  // Close on a click outside or when focus leaves the menu.
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent | FocusEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', away);
    document.addEventListener('focusin', away);
    items.current[0]?.focus();
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('focusin', away);
    };
  }, [open]);

  function placeMenu() {
    const r = button.current?.getBoundingClientRect();
    if (r) setSide(r.right - 300 < 8 ? 'left' : 'right');
  }

  function onKey(e: React.KeyboardEvent) {
    const list = items.current.filter(Boolean) as HTMLButtonElement[];
    const at = list.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      button.current?.focus();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = (at + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length;
      list[next]?.focus();
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      list[e.key === 'Home' ? 0 : list.length - 1]?.focus();
    }
  }

  const busy = making !== null;
  return (
    <div className="download-menu" ref={wrap} onKeyDown={onKey}>
      <button
        ref={button}
        className="btn btn-accent btn-lg"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        aria-describedby={describedBy}
        disabled={busy}
        onClick={() => {
          placeMenu();
          setOpen((o) => !o);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && !open) {
            e.preventDefault();
            placeMenu();
            setOpen(true);
          }
        }}
      >
        {busy ? <LoaderCircle className="spin" aria-hidden="true" /> : <Download aria-hidden="true" />}
        {making === 'pdf' ? 'Making your PDF…' : making === 'png' ? 'Making your PNG pages…' : 'Download'}
        {!busy && <ChevronDown aria-hidden="true" className="download-chevron" data-open={open || undefined} />}
      </button>
      {open && (
        <div className="download-list" data-side={side} role="menu" id={id} aria-label="Download as">
          {CHOICES.map((c, i) => (
            <button
              key={c.format}
              ref={(el) => {
                items.current[i] = el;
              }}
              role="menuitem"
              className="download-item"
              onClick={() => {
                setOpen(false);
                button.current?.focus();
                onPick(c.format);
              }}
            >
              <c.Icon aria-hidden="true" />
              <span className="download-item-text">
                <span className="download-item-label">{c.label}</span>
                <span className="small muted">{c.note}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
