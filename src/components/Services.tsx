import { Check, CodeXml, Info, Megaphone, Store, type LucideIcon } from 'lucide-react';
import { services, servicesSection, type IconName } from '../config/site';
import { revealStep } from '../lib/style';
import Section, { SectionHeader } from './ui/Section';
import WhatsAppButton from './ui/WhatsAppButton';

const icons: Record<IconName, LucideIcon> = {
  code: CodeXml,
  store: Store,
  megaphone: Megaphone,
};

/**
 * Servicios (absorbe a la antigua sección Planes): tres tarjetas con qué
 * recibís, para quién es, entrega orientativa, precio y un CTA propio a
 * WhatsApp con su mensaje. Debajo, la franja de compromisos.
 */
export default function Services() {
  const s = servicesSection;

  return (
    <Section id="servicios" labelledBy="servicios-title">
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
                <p className="mt-3 text-muted lg:min-h-[6.6em]">{service.description}</p>

                <h4 className="mt-8 font-sans text-[0.8125rem] font-bold tracking-[0.04em] text-muted">
                  {s.includesLabel}
                </h4>
                <ul className="mt-4 space-y-3">
                  {service.includes.map((item) => (
                    <li key={item} className="flex gap-3">
                      <Check aria-hidden="true" className="mt-[0.2em] size-[1.1rem] shrink-0 text-accent" strokeWidth={2} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <dl className="mt-8 space-y-4 border-t border-line pt-6 text-[0.9375rem]">
                  <div>
                    <dt className="font-bold text-ink">{s.audienceLabel}</dt>
                    <dd className="mt-1 text-muted">{service.audience}</dd>
                  </div>
                  <div>
                    <dt className="inline font-bold text-ink">{s.deliveryLabel}: </dt>
                    <dd className="inline text-muted">{s.delivery}</dd>
                  </div>
                  <div>
                    <dt className="inline font-bold text-ink">{s.priceLabel}: </dt>
                    {/* priceFrom queda preparado pero hoy vacío: siempre "presupuesto a medida" */}
                    <dd className="inline text-muted">{s.customPrice}</dd>
                  </div>
                </dl>

                <div className="mt-auto pt-8">
                  <WhatsAppButton variant="secondary" message={service.whatsappMessage} className="w-full">
                    {service.cta}
                  </WhatsAppButton>
                </div>
              </article>
            </li>
          );
        })}
      </ul>

      <p className="mt-8 flex max-w-(--container-prose) gap-3 text-[0.9375rem] text-muted">
        <Info aria-hidden="true" className="mt-[0.2em] size-[1.1rem] shrink-0 text-accent" strokeWidth={1.75} />
        <span>{s.note}</span>
      </p>

      {/* Franja de compromisos (solo los dos confirmados) */}
      <div data-reveal className="mt-12 rounded-lg border border-line px-6 py-6 sm:px-9">
        <h3 className="sr-only">{s.commitmentsLabel}</h3>
        <ul className="flex flex-col gap-4 sm:flex-row sm:gap-12">
          {s.commitments.map((item) => (
            <li key={item} className="flex items-center gap-3 font-display text-[1.125rem] font-bold tracking-[-0.01em] text-ink">
              <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-accent" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
