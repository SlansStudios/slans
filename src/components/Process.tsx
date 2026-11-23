import { revealStep } from '../lib/style';
import { processSection, processSteps } from '../config/site';
import Section, { SectionHeader } from './ui/Section';
import WhatsAppButton from './ui/WhatsAppButton';

/**
 * Línea de tiempo: vertical en móvil (línea a la izquierda) y horizontal
 * desde 1024 px (línea arriba, cuatro columnas).
 */
export default function Process() {
  return (
    <Section id="proceso" labelledBy="proceso-title" divider>
      <SectionHeader id="proceso-title" title={processSection.title} />

      <ol className="process relative mt-16 grid gap-0 lg:mt-20 lg:grid-cols-4 lg:gap-8">
        {/* Línea continua */}
        <span
          aria-hidden="true"
          className="process__line absolute top-2 bottom-2 left-[7px] w-px bg-line lg:top-[7px] lg:right-0 lg:bottom-auto lg:left-0 lg:h-px lg:w-full"
        />
        {processSteps.map((step, index) => (
          <li
            key={step.number}
            data-reveal
            style={revealStep(index)}
            className="group relative pb-12 pl-12 last:pb-0 lg:pb-0 lg:pl-0"
          >
            <span
              aria-hidden="true"
              className="absolute top-0 left-0 flex size-[15px] items-center justify-center rounded-full border border-accent bg-bg transition-colors duration-300 group-hover:bg-accent"
            >
              <span className="size-[5px] rounded-full bg-accent transition-colors duration-300 group-hover:bg-bg" />
            </span>

            <div className="lg:pt-12">
              <span aria-hidden="true" className="font-display text-[0.9375rem] font-bold tracking-[0.08em] text-accent">
                {step.number}
              </span>
              <h3 className="mt-3 font-display text-[1.375rem] leading-tight font-bold tracking-[-0.02em] lg:mt-5">
                {step.title}
              </h3>
              <dl className="mt-4 max-w-[34ch] space-y-3 text-[0.9375rem]">
                <div>
                  <dt className="font-bold text-ink">{processSection.weDoLabel}</dt>
                  <dd className="mt-0.5 text-muted">{step.weDo}</dd>
                </div>
                <div>
                  <dt className="font-bold text-ink">{processSection.youDoLabel}</dt>
                  <dd className="mt-0.5 text-muted">{step.youDo}</dd>
                </div>
              </dl>
            </div>
          </li>
        ))}
      </ol>

      <div data-reveal className="mt-16 flex flex-col gap-5 border-t border-line pt-10 sm:flex-row sm:items-center sm:justify-between lg:mt-20">
        <p className="max-w-[28ch] font-display text-[1.5rem] leading-tight font-bold tracking-[-0.02em] text-ink sm:max-w-none">
          {processSection.closing}
        </p>
        <WhatsAppButton variant="secondary" icon className="w-full shrink-0 sm:w-auto">
          {processSection.closingCta}
        </WhatsAppButton>
      </div>
    </Section>
  );
}
