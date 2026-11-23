import { useRef } from 'react';
import { ArrowDown, Pause, Play } from 'lucide-react';
import { hero } from '../config/site';
import { useHeroMotion } from '../hooks/useHeroMotion';
import HeroVisual from './HeroVisual';
import { ButtonLink } from './ui/Button';
import WhatsAppButton from './ui/WhatsAppButton';

export default function Hero() {
  const visualRef = useRef<HTMLDivElement>(null);
  const { userPaused, running, toggle } = useHeroMotion(visualRef);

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
          <div ref={visualRef} className="hv hero-visual" data-motion={running ? 'running' : 'paused'}>
            {/* Mouse y táctil: un clic o toque sobre el visual pausa o reanuda.
                Es un atajo de puntero; el control accesible es el <button> de abajo. */}
            <div aria-hidden="true" className="hv-clickable absolute inset-0" onClick={toggle}>
              <HeroVisual />
            </div>

            {/* Pausa del movimiento (WCAG 2.2.2): botón real, oculto a la vista
                hasta que recibe el foco con el teclado (Tab). Nombre fijo
                "Pausar animación" + aria-pressed; el texto visible es el mismo
                (WCAG 2.5.3) y el estado se ve en el ícono y el relleno. */}
            <button
              type="button"
              onClick={toggle}
              aria-pressed={userPaused}
              className="hv-toggle sr-only-focusable absolute bottom-1 left-1/2 inline-flex -translate-x-1/2 focus:min-h-11 items-center gap-2 rounded-full border border-accent-strong bg-bg px-4 text-[0.8125rem] font-semibold whitespace-nowrap text-ink aria-pressed:bg-surface"
            >
              {userPaused ? (
                <Play aria-hidden="true" className="size-3.5 text-accent-strong" strokeWidth={2.25} />
              ) : (
                <Pause aria-hidden="true" className="size-3.5 text-accent-strong" strokeWidth={2.25} />
              )}
              Pausar animación
            </button>
          </div>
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
