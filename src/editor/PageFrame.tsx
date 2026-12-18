import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

/** Shows a page built at its real size (A4 landscape), scaled to fit the space it has. */
export function PageFrame({ width, height, children, label }: { width: number; height: number; children: ReactNode; label: string }) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  useLayoutEffect(() => {
    const el = outer.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / width);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);

  return (
    <div ref={outer} className="page-frame" role="img" aria-label={label} style={{ height: height * scale }}>
      <div style={{ width, height, transform: `scale(${scale})`, transformOrigin: '0 0', visibility: scale ? 'visible' : 'hidden' }}>{children}</div>
    </div>
  );
}
