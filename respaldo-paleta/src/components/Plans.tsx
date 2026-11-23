import { revealDelay } from '../lib/style';
import { Check, Info } from 'lucide-react';
import { plans, plansSection } from '../config/site';
import Section, { SectionHeader } from './ui/Section';
import WhatsAppButton from './ui/WhatsAppButton';

export default function Plans() {
  return (
    <Section id="planes" labelledBy="planes-title" divider>
      <SectionHeader id="planes-title" title={plansSection.title} />

      <ul className="mt-16 grid gap-6 lg:mt-20 lg:grid-cols-3">
        {plans.map((plan, index) => (
          <li
            key={plan.id}
            data-reveal
            style={revealDelay(index * 90)}
            className="plan-card group relative flex flex-col rounded-lg border border-line bg-surface p-7 transition-[border-color,translate] duration-300 ease-out-soft hover:-translate-y-1 hover:border-accent/70 sm:p-9"
          >
            <article aria-labelledby={`plan-${plan.id}`} className="flex flex-1 flex-col">
              <h3 id={`plan-${plan.id}`} className="eyebrow text-[0.8125rem] tracking-[0.18em] text-ink">
                {plan.name}
              </h3>
              {/* Alto mínimo de 3 líneas en escritorio: alinea el bloque de precio entre tarjetas */}
              <p className="mt-4 text-muted lg:min-h-[4.95em]">{plan.audience}</p>

              <p className="mt-8 border-y border-line py-6 font-display text-[1.5rem] leading-tight font-bold tracking-[-0.02em] text-ink">
                {plan.price.trim() || plansSection.customPriceLabel}
              </p>

              <p className="mt-8 text-[0.8125rem] font-bold tracking-[0.04em] text-muted">
                {plansSection.includesLabel}
              </p>
              <ul className="mt-4 space-y-3.5">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-3">
                    <Check aria-hidden="true" className="mt-[0.2em] size-[1.1rem] shrink-0 text-accent" strokeWidth={2} />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-10">
                <WhatsAppButton variant="secondary" message={plan.whatsappMessage} className="w-full">
                  {plan.cta}
                  <span className="sr-only">: {plan.name}</span>
                </WhatsAppButton>
              </div>
            </article>
          </li>
        ))}
      </ul>

      <p className="mt-10 flex max-w-(--container-prose) gap-3 text-[0.9375rem] text-muted">
        <Info aria-hidden="true" className="mt-[0.2em] size-[1.1rem] shrink-0 text-accent" strokeWidth={1.75} />
        <span>{plansSection.note}</span>
      </p>
    </Section>
  );
}
