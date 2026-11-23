import { revealStep } from '../lib/style';
import { CodeXml, Megaphone, Store, type LucideIcon } from 'lucide-react';
import { services, servicesSection, type IconName } from '../config/site';
import Section, { SectionHeader } from './ui/Section';

const icons: Record<IconName, LucideIcon> = {
  code: CodeXml,
  store: Store,
  megaphone: Megaphone,
};

export default function Services() {
  return (
    <Section id="servicios" labelledBy="servicios-title">
      <SectionHeader
        id="servicios-title"
        title={servicesSection.title}
        intro={servicesSection.intro}
        layout="split"
      />

      <ul className="mt-16 grid border-t border-line lg:mt-20 lg:grid-cols-3">
        {services.map((service, index) => {
          const Icon = icons[service.icon];
          return (
            <li
              key={service.id}
              id={`servicio-${service.id}`}
              data-reveal
              style={revealStep(index)}
              data-tilt
              className={`service-card fx-card fx-card--soft group border-b border-line py-10 lg:border-b-0 lg:px-8 lg:py-12 ${
                index === 0 ? 'lg:pl-0' : 'lg:border-l'
              } ${index === services.length - 1 ? 'lg:pr-0' : ''}`}
            >
              <article aria-labelledby={`servicio-${service.number}`}>
                {/* Línea de acento que se dibuja al pasar el cursor */}
                <span
                  aria-hidden="true"
                  className="service-card__line absolute top-[-1px] left-0 h-px w-full origin-left scale-x-0 bg-accent transition-transform duration-500 ease-out-soft group-hover:scale-x-100 lg:left-8 lg:w-[calc(100%-4rem)] group-first:lg:left-0 group-first:lg:w-[calc(100%-2rem)] group-last:lg:w-[calc(100%-2rem)]"
                />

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

                <h3 id={`servicio-${service.number}`} className="mt-10 text-h3">
                  {service.title}
                </h3>
                {/* En tablet la tarjeta ocupa todo el ancho: el texto se ensancha para no dejar media fila vacía */}
                <p className="mt-4 max-w-[34ch] text-muted md:max-w-[52ch] md:text-lead lg:max-w-[34ch] lg:text-body">
                  {service.description}
                </p>

                <ul aria-label={`Incluye en ${service.title}`} className="mt-8 flex flex-wrap gap-2">
                  {service.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-sm border border-line px-2.5 py-1.5 text-[0.8125rem] leading-none font-semibold text-muted"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </article>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
