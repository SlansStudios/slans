import { brand, founderName, founderPhoto, whoSection } from '../config/site';
import { revealStep } from '../lib/style';
import StudioVideo from './StudioVideo';
import Section from './ui/Section';
import WhatsAppButton from './ui/WhatsAppButton';

/**
 * Quiénes somos: primera sección del sitio (#/sitio), así que su título es
 * el <h1> de la vista y recibe el foco al llegar desde el Inicio.
 * Según el Figma (assets-origen/figma-quienes-somos.png.png): texto y botón
 * a la izquierda, video 16:9 a la derecha; en celular, el video debajo.
 */
export default function WhoWeAre() {
  const hasPhoto = Boolean(founderPhoto);
  const hasName = founderName.trim().length > 0;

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
            <WhatsAppButton
              variant="secondary"
              message={whoSection.whatsappMessage}
              className="mt-10 w-full sm:w-auto"
            >
              {whoSection.cta}
            </WhatsAppButton>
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
    </Section>
  );
}
