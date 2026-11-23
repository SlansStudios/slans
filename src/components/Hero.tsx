import { useRef } from 'react';
import { ArrowDown, CodeXml, Megaphone, Pause, Play, Store, type LucideIcon } from 'lucide-react';
import { hero, services, type IconName } from '../config/site';
import { useHeroMotion } from '../hooks/useHeroMotion';
import HeroVisual from './HeroVisual';
import { ButtonLink } from './ui/Button';
import WhatsAppButton from './ui/WhatsAppButton';

const icons: Record<IconName, LucideIcon> = {
  code: CodeXml,
  store: Store,
  megaphone: Megaphone,
};

/**
 * Hero a pantalla completa, tipo "portada".
 * - Fondo: el visual orbital agrandado, con resplandor violeta y degradados
 *   estáticos (sin repintados por cuadro).
 * - Escritorio: pastillas de servicios arriba a la izquierda, párrafo arriba
 *   a la derecha y el titular grande anclado abajo a la izquierda.
 * - Celular: eyebrow, titular, subtítulo y CTAs entran en la primera
 *   pantalla; las pastillas quedan en una fila debajo.
 * El orden del DOM es el de lectura (titular → subtítulo → CTAs → servicios);
 * la grilla solo reubica en escritorio.
 */
export default function Hero() {
  const visualRef = useRef<HTMLDivElement>(null);
  const { userPaused, running, toggle } = useHeroMotion(visualRef);

  return (
    <section
      id="inicio"
      aria-labelledby="hero-title"
      className="hero relative isolate flex min-h-svh flex-col overflow-hidden"
    >
      {/* Ambiente: resplandor y degradados fijos (decorativo) */}
      <div aria-hidden="true" className="hero-ambient" />

      {/* Visual orbital como protagonista de fondo */}
      <div className="hero-stage">
        <div ref={visualRef} className="hv hero-visual" data-motion={running ? 'running' : 'paused'}>
          {/* Mouse y táctil: un clic o toque sobre el visual pausa o reanuda.
              Es un atajo de puntero; el control accesible es el <button> de abajo. */}
          <div aria-hidden="true" className="hv-clickable absolute inset-0" onClick={toggle}>
            <HeroVisual />
          </div>
        </div>
      </div>

      {/* Velo para que el texto siempre se lea sobre el visual */}
      <div aria-hidden="true" className="hero-scrim" />

      <div
        className="hero-grid container-site pointer-events-none relative flex flex-1 flex-col pt-[calc(var(--header-h)+1.25rem)] pb-8 md:pt-[calc(var(--header-h)+2.5rem)] md:pb-12 lg:grid lg:grid-cols-12 lg:grid-rows-[auto_1fr_auto_auto] lg:gap-x-8"
        data-enter
      >
        <div className="pointer-events-auto mt-auto lg:col-span-9 lg:row-start-3 lg:mt-0">
          <p className="eyebrow flex items-center gap-3 text-accent">
            <span aria-hidden="true" className="h-px w-8 bg-accent" />
            {hero.eyebrow}
          </p>
          <h1 id="hero-title" className="hero-title mt-5 md:mt-7">
            <span className="block">{hero.titleStart}</span>
            <span className="hero-accent block text-accent">{hero.titleAccent}</span>
          </h1>
        </div>

        <p className="pointer-events-auto mt-5 max-w-[34rem] text-lead text-muted md:mt-7 lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:mt-0 lg:max-w-[22rem] lg:justify-self-end lg:text-ink/90">
          {hero.subtitle}
        </p>

        <div className="pointer-events-auto mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4 md:mt-10 lg:col-span-8 lg:row-start-4 lg:mt-10">
          <WhatsAppButton size="md" icon className="w-full sm:w-auto">
            {hero.primaryCta}
          </WhatsAppButton>
          <ButtonLink href="#servicios" variant="secondary" className="w-full bg-bg/40 sm:w-auto">
            {hero.secondaryCta}
            <ArrowDown
              aria-hidden="true"
              className="size-4 transition-transform duration-200 group-hover/btn:translate-y-0.5"
            />
          </ButtonLink>
        </div>

        {/* Pastillas de servicios: fila en celular, columna en escritorio */}
        <ul
          aria-label={hero.pillsLabel}
          className="pointer-events-auto mt-8 flex flex-wrap gap-2 lg:col-span-3 lg:row-start-1 lg:mt-0 lg:flex-col lg:items-start lg:gap-2.5"
        >
          {services.map((service) => {
            const Icon = icons[service.icon];
            return (
              <li key={service.id}>
                <a href={`#servicio-${service.id}`} className="hero-pill">
                  <Icon aria-hidden="true" className="size-4 text-accent" strokeWidth={1.75} />
                  {service.title}
                </a>
              </li>
            );
          })}
        </ul>

        {/* Aviso discreto de la pausa + botón real (WCAG 2.2.2), oculto a la
            vista hasta que recibe el foco con Tab. Nombre fijo "Pausar
            animación" + aria-pressed; el estado se ve en el ícono y el relleno. */}
        <div className="pointer-events-auto mt-6 flex flex-col items-start gap-2 lg:col-span-4 lg:col-start-9 lg:row-start-4 lg:mt-10 lg:items-end lg:self-end lg:text-right">
          <p className="max-w-[24rem] text-[0.8125rem] leading-snug text-muted">{hero.motionNote}</p>
          <button
            type="button"
            onClick={toggle}
            aria-pressed={userPaused}
            className="hv-toggle sr-only-focusable inline-flex items-center gap-2 rounded-full border border-accent-strong bg-bg px-4 text-[0.8125rem] font-semibold whitespace-nowrap text-ink focus:min-h-11 aria-pressed:bg-surface"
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
    </section>
  );
}
