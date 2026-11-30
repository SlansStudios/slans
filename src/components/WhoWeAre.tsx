import { useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { brand, founderName, founderPhoto, whoSection } from '../config/site';
import { revealStep } from '../lib/style';
import StudioVideo from './StudioVideo';
import { Button } from './ui/Button';
import Section from './ui/Section';
import WorksModal from './ui/WorksModal';

/**
 * Quiénes somos: primera sección del sitio (#/sitio), así que su título es
 * el <h1> de la vista y recibe el foco al llegar desde el Inicio.
 * Según el Figma (assets-origen/figma-quienes-somos.png.png): texto y botón
 * a la izquierda, video 16:9 a la derecha; en celular, el video debajo.
 * El botón "Ver nuestros trabajos" abre la ventana con los trabajos
 * (works en site.ts; ver WorksModal).
 */
export default function WhoWeAre() {
  const hasPhoto = Boolean(founderPhoto);
  const hasName = founderName.trim().length > 0;
  const [worksOpen, setWorksOpen] = useState(false);
  const worksButtonRef = useRef<HTMLButtonElement>(null);

  return (
    <Section
      id="quienes-somos"
      labelledBy="quienes-somos-title"
      className="who-first"
      ambient="top-[8%] -left-[12rem] size-[34rem] md:size-[44rem]"
    >
      <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <h1 id="quienes-somos-title" data-reveal className="text-h2">
            {whoSection.title}
          </h1>
          <div className="mt-8 space-y-5 text-lead text-muted">
            {whoSection.paragraphs.map((paragraph, index) => (
              <p key={paragraph} data-reveal style={revealStep(index + 1)} className="max-w-(--container-prose)">
                {paragraph}
              </p>
            ))}
          </div>
          <div data-reveal style={revealStep(whoSection.paragraphs.length + 1)}>
            <Button
              ref={worksButtonRef}
              variant="glass"
              aria-haspopup="dialog"
              onClick={() => setWorksOpen(true)}
              className="mt-10 w-full sm:w-auto"
            >
              {whoSection.cta}
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 transition-transform duration-200 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
              />
            </Button>
          </div>
        </div>

        <div data-reveal style={revealStep(1)} className="lg:col-span-6 lg:col-start-7">
          {/* Foto opcional: si no está configurada, no se reserva ningún espacio */}
          {hasPhoto && (
            <figure className="mb-8 overflow-hidden rounded-lg border border-line">
              <img
                src={founderPhoto!}
                alt={hasName ? founderName : `Fundador de ${brand.name}`}
                className="aspect-[4/5] w-full object-cover"
                loading="lazy"
                decoding="async"
                width={640}
                height={800}
              />
            </figure>
          )}
          <StudioVideo />
        </div>
      </div>

      <WorksModal open={worksOpen} onClose={() => setWorksOpen(false)} returnFocusRef={worksButtonRef} />
    </Section>
  );
}
