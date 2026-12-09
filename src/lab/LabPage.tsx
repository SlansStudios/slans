import { ArrowLeft } from 'lucide-react';
import { lab } from '../config/site';
import { Button } from '../components/ui/Button';
import { inicioHref } from '../lib/route';
import LabSketches from './LabSketches';
import { useFocusHeading, type ViewProps } from './shared';
import './lab.css';

/**
 * Slans Lab (#/lab): bocetos de diseño. Cada tarjeta lleva al boceto en la
 * misma pestaña (LabSketches), así Atrás vuelve acá.
 * Textos e imágenes: `lab` en src/config/site.ts.
 */
export default function LabPage({ focusOnMount }: ViewProps) {
  useFocusHeading('lab-title', focusOnMount);

  return (
    <div className="lab">
      <div className="lab__wrap">
        <Button href={inicioHref} arrow={false} className="lab__back">
          <ArrowLeft aria-hidden="true" className="size-4" strokeWidth={1.75} />
          {lab.back}
        </Button>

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
