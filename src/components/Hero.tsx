import { ArrowDown } from 'lucide-react';
import { hero } from '../config/site';
import { useOrbitMotion } from '../hooks/useOrbitMotion';
import HeroVisual from './HeroVisual';
import { ButtonLink } from './ui/Button';
import WhatsAppButton from './ui/WhatsAppButton';

/**
 * Hero.
 * - Escritorio (desde 1024 px): texto a la izquierda y la órbita en una
 *   columna lateral acotada y tenue.
 * - Celular y tablet: titular, subtítulo y CTAs primero; debajo, la órbita compacta.
 * La órbita gira en bucle y ella misma es el botón de pausa (clic, toque o
 * teclado). Se pausa sola con la pestaña oculta o fuera de pantalla; con
 * "reducir movimiento" arranca quieta. El gráfico nunca queda detrás del texto.
 */
export default function Hero() {
  const { buttonRef, userPaused, running, toggle } = useOrbitMotion();

  return (
    <section id="inicio" aria-labelledby="hero-title" className="hero relative isolate overflow-hidden lg:flex lg:min-h-svh lg:items-center">
      {/* Resplandor fijo de fondo (decorativo) */}
      <div aria-hidden="true" className="hero-ambient" />

      <div className="container-site relative grid w-full items-center pt-[calc(var(--header-h)+1.75rem)] pb-14 md:pt-[calc(var(--header-h)+3rem)] lg:grid-cols-12 lg:gap-8 lg:py-[calc(var(--header-h)+2rem)]">
        <div className="lg:col-span-7" data-enter>
          <h1 id="hero-title" className="hero-title">
            <span className="block">{hero.titleStart}</span>
            <span className="block text-accent">{hero.titleAccent}</span>
          </h1>

          <p className="mt-6 max-w-[34rem] text-lead text-muted md:mt-8">{hero.subtitle}</p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4 md:mt-10">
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

        {/* Columna lateral: la órbita (decorativa) */}
        <div className="mt-12 flex justify-center lg:col-span-4 lg:col-start-9 lg:mt-0">
          <button
            ref={buttonRef}
            type="button"
            onClick={toggle}
            aria-label={userPaused ? hero.resumeLabel : hero.pauseLabel}
            className="hero-stage hv-button"
          >
            <div aria-hidden="true" className="hv hero-visual" data-motion={running ? 'running' : 'paused'}>
              <HeroVisual />
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}
