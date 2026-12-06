import { Check, CodeXml, Compass, Cpu, FileText, Megaphone, MessagesSquare, Store, type LucideIcon } from 'lucide-react';
import { services, servicesSection, type IconName, type PillarIcon } from '../config/site';
import { revealStep } from '../lib/style';
import { ButtonLink } from './ui/Button';
import Section, { SectionHeader } from './ui/Section';
import WhatsAppButton from './ui/WhatsAppButton';

const icons: Record<IconName, LucideIcon> = {
  code: CodeXml,
  store: Store,
  megaphone: Megaphone,
};

const pillarIcons: Record<PillarIcon, LucideIcon> = {
  tecnologia: Cpu,
  comunicacion: MessagesSquare,
  estrategia: Compass,
};

/**
 * Servicios: tres tarjetas con una línea de descripción, qué recibís, para
 * quién es, "Ver plan" (abre el PDF del plan, services[].planPdf; sin PDF no
 * se muestra) y debajo un enlace secundario a WhatsApp con su mensaje. Plazos y presupuesto
 * se responden en las preguntas frecuentes. Debajo, los tres pilares
 * (Tecnología, Comunicación, Estrategia), que reemplazan a la franja de compromisos.
 */
export default function Services() {
  const s = servicesSection;

  return (
    <Section id="servicios" labelledBy="servicios-title" divider>
      <SectionHeader id="servicios-title" title={s.title} intro={s.intro} layout="split" />

      <ul className="mt-16 grid gap-6 lg:mt-20 lg:grid-cols-3">
        {services.map((service, index) => {
          const Icon = icons[service.icon];
          const titleId = `servicio-${service.id}-title`;
          return (
            <li
              key={service.id}
              id={`servicio-${service.id}`}
              data-reveal
              style={revealStep(index)}
              className="service-card fx-card group flex flex-col rounded-lg border border-line bg-surface p-7 sm:p-9"
            >
              <article aria-labelledby={titleId} className="flex flex-1 flex-col">
                <div className="flex items-start justify-between">
                  <span aria-hidden="true" className="font-display text-[0.9375rem] font-bold tracking-[0.08em] text-accent">
                    {service.number}
                  </span>
                  <span
                    aria-hidden="true"
                    className="inline-flex size-12 items-center justify-center rounded-md border border-line text-ink transition-colors duration-300 group-hover:border-accent group-hover:text-accent"
                  >
                    <Icon className="size-[1.35rem]" strokeWidth={1.5} />
                  </span>
                </div>

                <h3 id={titleId} className="mt-8 text-h3">
                  {service.title}
                </h3>
                <p className="mt-3 text-muted lg:min-h-[3.4em]">{service.description}</p>

                <h4 className="mt-8 font-sans text-[0.8125rem] font-bold tracking-[0.04em] text-muted">
                  {s.includesLabel}
                </h4>
                <ul className="mt-4 mb-8 space-y-3">
                  {service.includes.map((item) => (
                    <li key={item} className="flex gap-3">
                      <Check aria-hidden="true" className="mt-[0.2em] size-[1.1rem] shrink-0 text-accent" strokeWidth={2} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <dl className="mt-auto space-y-4 border-t border-line pt-6 text-[0.9375rem]">
                  <div>
                    <dt className="font-bold text-ink">{s.audienceLabel}</dt>
                    <dd className="mt-1 text-muted">{service.audience}</dd>
                  </div>
                </dl>

                <div className="flex flex-col items-center gap-2 pt-8">
                  {service.planPdf && (
                    <ButtonLink
                      variant="glass"
                      href={service.planPdf}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${s.planCta} ${service.title}, PDF${service.planPdfSize ? `, ${service.planPdfSize}` : ''}, se abre en una pestaña nueva`}
                      className="w-full"
                    >
                      <FileText aria-hidden="true" className="size-[1.1em] shrink-0" strokeWidth={1.75} />
                      <span>{s.planCta}</span>
                      {service.planPdfSize && (
                        <span className="font-semibold text-muted">· PDF {service.planPdfSize}</span>
                      )}
                    </ButtonLink>
                  )}
                  <p className="text-center text-[0.875rem] text-muted">
                    {s.planQuestion}{' '}
                    <WhatsAppButton asText message={service.whatsappMessage} className="text-[0.875rem]">
                      {s.planWhatsapp}
                    </WhatsAppButton>
                  </p>
                </div>
              </article>
            </li>
          );
        })}
      </ul>

      {/* Pilares: cómo pensamos cada proyecto */}
      <div className="mt-16 lg:mt-20">
        <h3 className="eyebrow text-muted">{s.pillarsTitle}</h3>
        <ul className="mt-5 grid border-t border-line md:grid-cols-3 md:gap-8">
          {s.pillars.map((pillar, index) => {
            const Icon = pillarIcons[pillar.icon];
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
                  <p className="font-display text-[1.25rem] leading-snug font-bold tracking-[-0.015em]">{pillar.title}</p>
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
