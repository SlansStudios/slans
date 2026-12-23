import { testimonials, testimonialsTitle } from '../config/site';
import { revealStep } from '../lib/style';
import VideoPlayer from './ui/VideoPlayer';

/** Un dato sin completar en site.ts ('' o '[COMPLETAR]') no se muestra. */
const filled = (text: string) => (text.trim() === '[COMPLETAR]' ? '' : text.trim());

/**
 * Testimonios en video, dentro de Proyectos y debajo del listado: dos
 * columnas en escritorio, apilados en celular. Datos: `testimonials` (site.ts).
 */
export default function Testimonials() {
  if (testimonials.length === 0) return null;

  return (
    <div className="mt-16 md:mt-20">
      <h3 data-reveal className="eyebrow text-lab-accent">
        {testimonialsTitle}
      </h3>
      <ul className="testimonials mt-8">
        {testimonials.map((item, index) => {
          const name = filled(item.name);
          const role = filled(item.role);
          return (
            <li key={item.src} data-reveal style={revealStep(index)}>
              <VideoPlayer
                src={item.src}
                poster={item.poster}
                title={name ? `testimonio de ${name}` : `testimonio ${index + 1}`}
                width={item.width}
                height={item.height}
              />
              {(name || role) && (
                <div className="mt-4">
                  {name && <p className="font-semibold text-ink">{name}</p>}
                  {role && <p className="text-small text-muted">{role}</p>}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
