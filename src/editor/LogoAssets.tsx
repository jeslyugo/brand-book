import { forwardRef } from 'react';
import { X } from 'lucide-react';
import type { Client } from '../state';

/** The three versions of the logo every client asks for. */
export const LOGO_VERSIONS = [
  { id: 'colour', name: 'Colour', note: 'For light backgrounds.', filter: undefined, ground: 'light' },
  { id: 'black', name: 'Black', note: 'For one-colour print and light photos.', filter: 'brightness(0)', ground: 'light' },
  { id: 'white', name: 'White', note: 'For dark backgrounds and photos.', filter: 'brightness(0) invert(1)', ground: 'dark' },
] as const;

export const LogoAssets = forwardRef<HTMLDialogElement, { client: Client }>(function LogoAssets({ client }, ref) {
  const close = () => (ref && typeof ref !== 'function' ? ref.current?.close() : undefined);
  return (
    <dialog
      className="sheet sheet-wide"
      ref={ref}
      aria-labelledby="logo-assets-heading"
      onClick={(e) => ref && typeof ref !== 'function' && e.target === ref.current && close()}
    >
      <div className="sheet-body">
        <div className="sheet-head">
          <div className="tile-stat">
            <span className="eyebrow">Logo files · {client.name}</span>
            <h2 className="h2" id="logo-assets-heading">
              Logo assets
            </h2>
          </div>
          <button className="icon-btn" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        <p className="small muted" style={{ margin: 0 }}>
          The logo in colour, black and white, each shown on a background it suits. The files have see-through backgrounds.
        </p>
        <ul className="asset-grid">
          {LOGO_VERSIONS.map((v) => (
            <li key={v.id} className="asset-card">
              <div className={`asset-preview asset-preview-${v.ground}`}>
                <img src={client.logo.src} alt={`${client.name} logo, ${v.name.toLowerCase()}`} style={{ filter: v.filter }} />
              </div>
              <div className="asset-meta">
                <span className="h3">{v.name}</span>
                <span className="small muted">{v.note}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
});
