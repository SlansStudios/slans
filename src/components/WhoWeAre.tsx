import { Fragment } from 'react';
import { brand, founderName, founderPhoto, projects, whoSection } from '../config/site';
import { sitioHref } from '../lib/route';
import { cssVar, revealStep } from '../lib/style';
import StudioVideo from './StudioVideo';
import { Button } from './ui/Button';
import Section from './ui/Section';

/**
 * Quiénes somos: primera sección del sitio (/sitio), así que su título es
 * el <h1> de la vista y recibe el foco al llegar desde el Inicio.
 * Texto y botón a la izquierda, video 16:9 a la derecha; en celular, el
 * video debajo. Con el video oculto (whoSection.video.visible) y sin foto,
 * la columna derecha no se dibuja.
 * Entrada (index.css, "Quiénes somos: entrada"): el título sube palabra por
 * palabra, el párrafo pasa de borroso a nítido y el video crece desde el centro.
 * El botón "Ver nuestros trabajos" lleva con scroll suave a la sección
 * Proyectos (/sitio/proyectos); si no hay proyectos cargados, no aparece.
 */
export default function WhoWeAre() {
  const hasPhoto = Boolean(founderPhoto);
  const hasName = founderName.trim().length > 0;
  const showVideo = whoSection.video.visible;
  const hasAside = hasPhoto || showVideo;

  return (
    <Section
      id="quienes-somos"
      labelledBy="quienes-somos-title"
      className="who-first"
      ambient="top-[8%] -left-[12rem] size-[34rem] md:size-[44rem]"
    >
      <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
        <div className={hasAside ? 'lg:col-span-5' : 'lg:col-span-8'}>
          <h1 id="quienes-somos-title" data-reveal="entrada" className="text-h2">
            {whoSection.title.split(' ').map((word, index) => (
              <Fragment key={word}>
                {index > 0 && ' '}
                <span className="who-word" style={cssVar('--i', index)}>
                  {word}
                </span>
              </Fragment>
            ))}
          </h1>
          <div className="mt-8 space-y-5 text-lead text-muted">
            {whoSection.paragraphs.map((paragraph) => (
              <div key={paragraph} data-reveal="entrada" className="max-w-(--container-prose)">
                <p className="who-text">{paragraph}</p>
              </div>
            ))}
          </div>
          {projects.length > 0 && (
            <div data-reveal style={revealStep(whoSection.paragraphs.length + 1)}>
              <Button href={sitioHref('proyectos')} className="mt-10 w-full sm:w-auto">
                {whoSection.cta}
              </Button>
            </div>
          )}
        </div>

        {hasAside && (
          <div data-reveal="entrada" className="lg:col-span-6 lg:col-start-7">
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
            {showVideo && (
              <div className="who-video">
                <StudioVideo />
              </div>
            )}
          </div>
        )}
      </div>
    </Section>
  );
}
