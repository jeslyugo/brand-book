import { useId, useRef, useState, type DragEvent, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, LogOut, FileUp, LoaderCircle, Pipette, Sparkles } from 'lucide-react';
import { LogoError, cleanSvg, svgAspect, svgColours, svgDataUrl, MAX_SVG_BYTES } from '../lib/svg';
import { PngError, readPngFile } from '../lib/png';
import { newClient, type ClientDispatch, type Logo } from '../state';

type Picked = { logo: Logo; colours: string[] };

const isSvg = (f: File) => f.type === 'image/svg+xml' || f.name.toLowerCase().endsWith('.svg');
const isPng = (f: File) => f.type === 'image/png' || f.name.toLowerCase().endsWith('.png');

function fromSvgText(text: string, fileName: string): Picked {
  const svg = cleanSvg(text);
  return { logo: { kind: 'svg', src: svgDataUrl(svg), aspect: svgAspect(svg), fileName }, colours: svgColours(svg) };
}

export function NewClient({ dispatch, onBack, onSignOut }: { dispatch: ClientDispatch; onBack?: () => void; onSignOut?: () => void }) {
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState('');
  const [logo, setLogo] = useState<Picked | null>(null);
  const [reading, setReading] = useState(false);
  const [logoError, setLogoError] = useState('');
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const nameId = useId();
  const nameErrId = useId();
  const logoErrId = useId();

  async function takeFile(file: File | undefined) {
    if (!file) return;
    setLogoError('');
    setReading(true);
    try {
      if (isSvg(file)) {
        if (file.size > MAX_SVG_BYTES) throw new LogoError("We couldn't read this SVG. Try exporting it again.");
        setLogo(fromSvgText(await file.text(), file.name));
      } else if (isPng(file)) {
        const png = await readPngFile(file);
        setLogo({ logo: { kind: 'png', src: png.src, aspect: png.aspect, fileName: file.name }, colours: png.colours });
      } else {
        throw new LogoError('Brand Book needs the logo as an SVG or a PNG. In Illustrator: File → Export → SVG.');
      }
    } catch (e) {
      setLogo(null);
      setLogoError(e instanceof LogoError || e instanceof PngError ? e.message : "We couldn't read this file. Try exporting it again.");
    } finally {
      setReading(false);
    }
  }

  async function trySample() {
    setLogoError('');
    setReading(true);
    try {
      const res = await fetch('/samples/adun.svg');
      setLogo(fromSvgText(await res.text(), 'adun.svg'));
      if (!name.trim()) setName('Àdùn Juice Co.');
      setNameError('');
    } catch {
      setLogoError("The sample logo didn't load. Try again.");
    } finally {
      setReading(false);
    }
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    void takeFile(e.dataTransfer.files[0]);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setNameError('Add the brand name; it goes on the cover.');
      return;
    }
    if (!logo) return;
    dispatch({ type: 'start', client: newClient(name, logo.logo, logo.colours) });
  }

  return (
    <div className="start">
      <header className="topbar">
        <span className="wordmark">Brand Book</span>
        {onBack && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={onBack}>
            <ArrowLeft aria-hidden="true" />
            All brands
          </button>
        )}
        {onSignOut && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={onSignOut}>
            <LogOut aria-hidden="true" />
            Sign out
          </button>
        )}
      </header>

      <form className="start-card card" onSubmit={submit} noValidate>
        <div className="start-intro">
          <span className="eyebrow">New client</span>
          <h1 className="display">Start a brand book</h1>
          <p className="body-lg muted" style={{ margin: 0 }}>
            Add the client's name and logo. Brand Book suggests colours from the logo, and you can change any of them.
          </p>
        </div>

        <div className="field">
          <label className="field-label" htmlFor={nameId}>
            Client name
          </label>
          <input
            id={nameId}
            className="input"
            value={name}
            autoComplete="off"
            placeholder="For example, Àdùn Juice Co."
            aria-invalid={nameError ? 'true' : 'false'}
            aria-describedby={nameError ? nameErrId : undefined}
            onChange={(e) => {
              setName(e.target.value);
              if (e.target.value.trim()) setNameError('');
            }}
          />
          {nameError && (
            <span id={nameErrId} className="field-error">
              {nameError}
            </span>
          )}
        </div>

        <div className="field">
          <span className="field-label">Logo</span>
          {!logo ? (
            <label
              className="dropzone"
              data-dragging={dragging}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
            >
              <input
                ref={fileInput}
                type="file"
                accept=".svg,image/svg+xml,.png,image/png"
                className="visually-hidden"
                aria-describedby={logoError ? logoErrId : undefined}
                onChange={(e) => void takeFile(e.target.files?.[0])}
              />
              {reading ? (
                <>
                  <LoaderCircle className="spin" aria-hidden="true" />
                  <span className="h3">Reading your logo…</span>
                </>
              ) : (
                <>
                  <span className="dropzone-icon">
                    <FileUp aria-hidden="true" />
                  </span>
                  <span className="h3">Drop the logo here</span>
                  <span className="small muted">or click to choose a file · SVG or PNG, up to 5 MB</span>
                </>
              )}
            </label>
          ) : (
            <div className="logo-picked">
              <div className="logo-picked-preview">
                <img src={logo.logo.src} alt="Uploaded logo" />
              </div>
              <div className="logo-picked-info">
                <span className="small">{logo.logo.fileName}</span>
                <span className="eyebrow" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Pipette size={14} strokeWidth={1.75} aria-hidden="true" /> Colours in the logo
                </span>
                <div className="chip-row">
                  {logo.colours.slice(0, 8).map((hex) => (
                    <span key={hex} className="hex-chip">
                      <span className="hex-chip-dot" style={{ background: hex }} aria-hidden="true" />
                      <span className="mono">{hex}</span>
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ alignSelf: 'flex-start', marginLeft: -12 }}
                  onClick={() => {
                    setLogo(null);
                    setTimeout(() => fileInput.current?.click(), 0);
                  }}
                >
                  Change logo
                </button>
              </div>
            </div>
          )}
          {logoError && (
            <span id={logoErrId} className="field-error" role="alert">
              {logoError}
            </span>
          )}
        </div>

        <div className="start-actions">
          <button type="button" className="btn btn-ghost" onClick={() => void trySample()} disabled={reading}>
            <Sparkles aria-hidden="true" />
            Try a sample logo
          </button>
          <button type="submit" className="btn btn-accent btn-lg" disabled={!logo || reading}>
            Make the brand book
            <ArrowRight aria-hidden="true" />
          </button>
        </div>
      </form>
    </div>
  );
}
