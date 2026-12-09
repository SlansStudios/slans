// TEMPORAL: vista de desarrollo para iterar la pieza 6 (Firma de luz) sin recorrer la tira.
// Solo existe con `npm run dev` (import.meta.env.DEV, ver src/lib/route.ts). Borrar este
// archivo, firma-de-luz.css y las líneas marcadas TEMPORAL en route.ts, App.tsx y site.ts.
import { useEffect, useRef, useState } from 'react';
import { labHref } from '../lib/route';
import { loadMark, mountSlans } from './scroll-lateral/motion.mjs';
import { loadSlansMarks } from './scroll-lateral/marks';
import { useFocusHeading, type ViewProps } from './shared';
import '@fontsource-variable/inter/wght.css';
import './scroll.css';
import './firma-de-luz.css';

type Source = 'solida' | 'horizontal';

const sources: Record<Source, string> = {
  solida: 'Firma de la tira (firma-solida.svg)',
  horizontal: 'logo-horizontal.webp',
};

export default function FirmaDeLuz({ focusOnMount }: ViewProps) {
  useFocusHeading('luz-title', focusOnMount);
  const stripRef = useRef<HTMLUListElement>(null);
  const [source, setSource] = useState<Source>('solida');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const controller = new AbortController();
    const { signal } = controller;
    (async () => {
      const marks = await loadSlansMarks();
      if (source === 'horizontal') marks.signature = await loadMark(`${import.meta.env.BASE_URL}brand/logo-horizontal.webp`);
      if (signal.aborted) return;
      await mountSlans(strip, { marks, signal });
      if (!signal.aborted) setError(null);
    })().catch((err: unknown) => {
      if (!signal.aborted) setError(err instanceof Error ? err.message : String(err));
    });
    return () => controller.abort();
  }, [source]);

  return (
    <div className="luz">
      <h1 id="luz-title" className="sr-only">
        Firma de luz (vista temporal)
      </h1>
      <div className="luz__bar">
        <a className="luz__btn" href={labHref}>
          ← Volver al Lab
        </a>
        <label className="luz__btn">
          Máscara:{' '}
          <select value={source} onChange={(e) => setSource(e.target.value as Source)}>
            {Object.entries(sources).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
      </div>
      {error && (
        <p className="hs-error" role="alert">
          {error}
        </p>
      )}
      {/* key: al cambiar la máscara se vuelve a montar el panel desde cero */}
      <ul ref={stripRef} key={source} className="luz__strip">
        <li className="hs-tile hs-tile--light">
          <h2 className="hs-tile__label">06 · Firma de luz</h2>
        </li>
      </ul>
    </div>
  );
}
