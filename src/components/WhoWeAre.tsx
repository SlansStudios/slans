import { Compass, Cpu, MessagesSquare, type LucideIcon } from 'lucide-react';
import { brand, founderName, founderPhoto, whoSection, type PillarIcon } from '../config/site';
import { revealStep } from '../lib/style';
import Section from './ui/Section';
import WhatsAppButton from './ui/WhatsAppButton';

const icons: Record<PillarIcon, LucideIcon> = {
  tecnologia: Cpu,
  comunicacion: MessagesSquare,
  estrategia: Compass,
};

export default function WhoWeAre() {
  const hasPhoto = Boolean(founderPhoto);
  const hasName = founderName.trim().length > 0;

  return (
    <Section
      id="quienes-somos"
      labelledBy="quienes-somos-title"
      divider
      ambient="top-[8%] -left-[12rem] size-[34rem] md:size-[44rem]"
    >
      <div className="grid gap-14 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-6">
          <h2 id="quienes-somos-title" data-reveal className="text-h2">
            {whoSection.title}
          </h2>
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

        <div className="lg:col-span-5 lg:col-start-8 lg:pt-3">
          {/* Foto opcional: si no está configurada, no se reserva ningún espacio */}
          {hasPhoto && (
            <figure className="mb-12 overflow-hidden rounded-lg border border-line">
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

          {/* Logo vertical (firma + SANS STUDIO): nombra la marca en el bloque */}
          <div data-reveal className="flex justify-center py-4 lg:justify-start lg:py-0">
            <img
              src={brand.logos.vertical.src}
              alt={brand.logoAlt}
              width={brand.logos.vertical.width}
              height={brand.logos.vertical.height}
              loading="lazy"
              decoding="async"
              translate="no"
              className="h-[clamp(11rem,7rem+12vw,15rem)] w-auto"
            />
          </div>
        </div>
      </div>

      <div className="mt-20 lg:mt-28">
          <h3 className="eyebrow text-muted">{whoSection.pillarsTitle}</h3>
          <ul className="mt-5 grid border-t border-line md:grid-cols-3 md:gap-8">
            {whoSection.pillars.map((pillar, index) => {
              const Icon = icons[pillar.icon];
              return (
                <li
                  key={pillar.title}
                  data-reveal
                  style={revealStep(index)}
                  className="group flex items-start gap-5 border-b border-line py-6 md:flex-col md:gap-4 md:border-b-0"
                >
                  <span
                    aria-hidden="true"
                    className="inline-flex size-11 shrink-0 items-center justify-center rounded-md border border-line text-accent transition-colors duration-300 group-hover:border-accent"
                  >
                    <Icon className="size-5" strokeWidth={1.5} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[1.25rem] leading-snug font-bold tracking-[-0.015em]">
                      {pillar.title}
                    </p>
                    <p className="mt-1.5 text-muted">{pillar.description}</p>
                  </div>
                </li>
              );
            })}
          </ul>
      </div>
    </Section>
  );
}
