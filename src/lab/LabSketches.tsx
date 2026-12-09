import { ArrowRight } from 'lucide-react';
import { lab } from '../config/site';
import './lab.css';

/**
 * Tarjetas de los bocetos del Lab. Cada una es un enlace a la ruta del boceto
 * (#/lab/...) en la MISMA pestaña: así Atrás vuelve al Lab (o a Proyectos).
 * Las usan la página del Lab (LabPage) y la ventana del Lab en Proyectos
 * (LabModal); este archivo se descarga aparte, con lab.css.
 */
export default function LabSketches({ idPrefix = 'lab' }: { idPrefix?: string }) {
  return (
    <ul className="lab__grid">
      {lab.sketches.map((sketch, i) => {
        const descId = `${idPrefix}-${sketch.id}-desc`;
        return (
          <li key={sketch.id}>
            <a
              className="lab-card"
              href={sketch.route}
              aria-label={`Abrir el boceto ${sketch.title}`}
              aria-describedby={descId}
            >
              <span className="lab-card__media" aria-hidden="true">
                <img
                  src={sketch.image}
                  srcSet={`${sketch.image} 800w, ${sketch.imageLarge} 1280w`}
                  sizes="(min-width: 48rem) 37rem, 100vw"
                  width={800}
                  height={500}
                  alt=""
                  decoding="async"
                />
              </span>
              <span className="lab-card__body">
                <span className="lab-card__top">
                  <span className="lab-card__num" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="lab-card__tag">{lab.sketchLabel}</span>
                  <ArrowRight aria-hidden="true" className="lab-card__icon" strokeWidth={1.75} />
                </span>
                <span className="lab-card__title">{sketch.title}</span>
                <span id={descId} className="lab-card__desc">
                  {sketch.description}
                </span>
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
