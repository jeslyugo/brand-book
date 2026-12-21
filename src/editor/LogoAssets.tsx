import { forwardRef, useEffect, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import type { Client } from '../state';
import { LOGO_FILTER, findIcon, iconDataUrl } from '../lib/logoVersions';

type Icon = { src: string; found: boolean } | 'loading' | 'failed';

/** The icon: the logo's symbol, cut from the logo and centred in a square. */
function useIcon(src: string, aspect: number): Icon {
  const [icon, setIcon] = useState<Icon>('loading');
  useEffect(() => {
    let live = true;
    setIcon('loading');
    findIcon(src, aspect)
      .then(async (crop) => ({ src: await iconDataUrl(src, aspect, crop), found: crop.found }))
      .then((r) => live && setIcon(r))
      .catch(() => live && setIcon('failed'));
    return () => {
      live = false;
    };
  }, [src, aspect]);
  return icon;
}

export const LogoAssets = forwardRef<HTMLDialogElement, { client: Client; open: boolean; onClose: () => void }>(function LogoAssets({ client, open, onClose }, ref) {
  const close = () => (ref && typeof ref !== 'function' ? ref.current?.close() : undefined);
  const name = client.name;
  const { src, aspect } = client.logo;
  return (
    <dialog
      className="sheet sheet-wide"
      ref={ref}
      aria-labelledby="logo-assets-heading"
      onClose={onClose}
      onClick={(e) => ref && typeof ref !== 'function' && e.target === ref.current && close()}
    >
      <div className="sheet-body">
        <div className="sheet-head">
          <div className="tile-stat">
            <span className="eyebrow">Logo assets · {name}</span>
            <h2 className="h2" id="logo-assets-heading">
              Logo assets
            </h2>
          </div>
          <button className="icon-btn" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        <p className="small muted" style={{ margin: 0 }}>
          Four versions of the logo, each with a see-through background. White details inside the logo stay cut out, so whatever is behind shows through.
        </p>
        <ul className="asset-grid">
          <Asset name="Full colour" note="For light backgrounds." ground="check">
            <img src={src} alt={`${name} logo in full colour`} />
          </Asset>
          <Asset name="Black" note="For one-colour print and light photos." ground="check">
            <img src={src} alt={`${name} logo in black`} style={{ filter: LOGO_FILTER.black }} />
          </Asset>
          <Asset name="White" note="For dark backgrounds and photos." ground="dark">
            <img src={src} alt={`${name} logo in white`} style={{ filter: LOGO_FILTER.white }} />
          </Asset>
          {open && <IconAsset src={src} aspect={aspect} name={name} />}
        </ul>
      </div>
    </dialog>
  );
});

function IconAsset({ src, aspect, name }: { src: string; aspect: number; name: string }) {
  const icon = useIcon(src, aspect);
  const note =
    icon === 'loading'
      ? 'Finding the symbol…'
      : icon === 'failed'
        ? "We couldn't make the icon from this logo."
        : icon.found
          ? 'The symbol on its own, for profile pictures and app icons.'
          : 'This logo has no separate symbol, so the icon is the whole logo in a square.';
  return (
    <Asset name="Icon" note={note} ground="check" square>
      {typeof icon === 'object' && <img src={icon.src} alt={`${name} icon`} />}
    </Asset>
  );
}

function Asset({ name, note, ground, square, children }: { name: string; note: string; ground: 'check' | 'dark'; square?: boolean; children: ReactNode }) {
  return (
    <li className="asset-card">
      <div className={`asset-preview asset-preview-${ground}`} data-square={square || undefined}>
        {children}
      </div>
      <div className="asset-meta">
        <span className="h3">{name}</span>
        <span className="small muted" aria-live={name === 'Icon' ? 'polite' : undefined}>
          {note}
        </span>
      </div>
    </li>
  );
}
