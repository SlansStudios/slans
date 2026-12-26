import { lab } from '../config/site';
import LabSketches from './LabSketches';
import { useFocusHeading, type ViewProps } from './shared';
import './lab.css';

/**
 * Slans Lab (/lab): bocetos de diseño, con el header del sitio (App.tsx).
 * Las tarjetas (LabSketches) abren cada boceto.
 * Textos e imágenes: `lab` en src/config/site.ts.
 */
export default function LabPage({ focusOnMount }: ViewProps) {
  useFocusHeading('lab-title', focusOnMount);

  return (
    <div className="lab">
      <div className="lab__wrap">
        <header className="lab__head">
          <p className="eyebrow lab__eyebrow">{lab.eyebrow}</p>
          <h1 id="lab-title" className="lab__title">
            {lab.title}
          </h1>
          <p className="lab__intro">{lab.intro}</p>
        </header>

        <LabSketches />
      </div>
    </div>
  );
}
