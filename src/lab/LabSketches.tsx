import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { lab } from '../config/site';
import './lab.css';

/**
 * Tarjetas de los bocetos del Lab, en fila y pegadas. Las usan la página del
 * Lab (LabPage) y la ventana del Lab en Proyectos (LabModal); este archivo se
 * descarga aparte, con lab.css.
 * - Los bocetos del sitio (/lab/...) se abren en la misma pestaña: así Atrás
 *   vuelve al Lab (o a Proyectos).
 * - Los que tienen `aparte` son webs completas (public/bocetos/) y se abren en
 *   una pestaña nueva. Con rel="opener" (mismo dominio), su botón "Volver a
 *   Slans" puede cerrar esa pestaña.
 */
export default function LabSketches({ idPrefix = 'lab' }: { idPrefix?: string }) {
  return (
    <ul className="lab__grid">
      {lab.sketches.map((sketch, i) => {
        const descId = `${idPrefix}-${sketch.id}-desc`;
        const Arrow = sketch.aparte ? ArrowUpRight : ArrowRight;
        return (
          <li key={sketch.id}>
            <a
              className="lab-card"
              href={sketch.route}
              {...(sketch.aparte ? { target: '_blank', rel: 'opener' } : {})}
              aria-label={`Abrir el boceto ${sketch.title}${sketch.aparte ? ' (en una pestaña nueva)' : ''}`}
              aria-describedby={descId}
            >
              <span className="lab-card__media" aria-hidden="true">
                <img src={sketch.image} width={860} height={800} alt="" decoding="async" />
              </span>
              <span className="lab-card__body">
                <span className="lab-card__top">
                  <span className="lab-card__num" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="lab-card__tag">{sketch.tag}</span>
                  <Arrow aria-hidden="true" className="lab-card__icon" strokeWidth={1.75} />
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
