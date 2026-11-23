import { revealStep } from '../lib/style';
import { benefits, benefitsSection } from '../config/site';
import CountUp from './ui/CountUp';
import Section, { SectionHeader } from './ui/Section';

export default function Benefits() {
  return (
    <Section id="beneficios" labelledBy="beneficios-title" divider>
      <SectionHeader id="beneficios-title" title={benefitsSection.title} />

      <ol className="mt-16 grid gap-12 md:grid-cols-3 md:gap-8 lg:mt-20 lg:gap-12">
        {benefits.map((benefit, index) => (
          <li
            key={benefit.number}
            data-reveal
            style={revealStep(index)}
            className="group relative border-t border-line pt-8"
          >
            <span
              aria-hidden="true"
              className="absolute top-[-1px] left-0 h-px w-full origin-left scale-x-[0.16] bg-accent transition-transform duration-500 ease-out-soft group-hover:scale-x-100"
            />
            <CountUp
              value={benefit.number}
              className="benefit-number block font-display text-[clamp(3.5rem,2.6rem+3vw,5.5rem)] leading-none font-extrabold tracking-[-0.05em]"
            />
            <h3 className="mt-8 text-h3">{benefit.title}</h3>
            <p className="mt-4 max-w-[36ch] text-muted">{benefit.description}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
