import { ArrowDown } from 'lucide-react';
import { hero } from '../config/site';
import HeroVisual from './HeroVisual';
import { ButtonLink } from './ui/Button';
import WhatsAppButton from './ui/WhatsAppButton';

export default function Hero() {
  return (
    <section
      id="inicio"
      aria-labelledby="hero-title"
      className="relative flex min-h-svh items-center overflow-hidden pt-[calc(var(--header-h)+2.5rem)] pb-20 lg:pb-28"
    >
      <div className="container-site grid w-full items-center gap-14 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7" data-enter>
          <p className="eyebrow flex items-center gap-3 text-accent">
            <span aria-hidden="true" className="h-px w-8 bg-accent" />
            {hero.eyebrow}
          </p>

          <h1 id="hero-title" className="mt-7 text-display">
            {hero.titleStart}
            <span className="block text-accent">{hero.titleAccent}</span>
          </h1>

          <p className="mt-7 max-w-[36rem] text-lead text-muted">{hero.subtitle}</p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
            <WhatsAppButton size="md" icon className="w-full sm:w-auto">
              {hero.primaryCta}
            </WhatsAppButton>
            <ButtonLink href="#servicios" variant="secondary" className="w-full sm:w-auto">
              {hero.secondaryCta}
              <ArrowDown
                aria-hidden="true"
                className="size-4 transition-transform duration-200 group-hover/btn:translate-y-0.5"
              />
            </ButtonLink>
          </div>
        </div>

        <div className="mx-auto w-full max-w-[19rem] sm:max-w-sm lg:col-span-5 lg:max-w-none">
          <HeroVisual />
        </div>
      </div>

      {/* Indicación de desplazamiento (decorativa) */}
      <div
        aria-hidden="true"
        className="scroll-hint pointer-events-none absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 text-muted lg:flex"
      >
        <span className="text-label tracking-[0.2em] uppercase">{hero.scrollHint}</span>
        <span className="relative h-10 w-px overflow-hidden bg-line">
          <span className="scroll-hint__bar absolute inset-x-0 top-0 h-1/2 bg-accent" />
        </span>
      </div>
    </section>
  );
}
