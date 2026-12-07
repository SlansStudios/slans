import { ArrowDown } from 'lucide-react';
import { useRef } from 'react';
import { hero } from '../config/site';
import { useSignatureMotion } from '../hooks/useSignatureMotion';
import { useSplash } from '../lib/splash';
import { sitioHref } from '../lib/route';
import HeroSignature from './HeroSignature';
import { ButtonLink } from './ui/Button';

/**
 * Inicio (vista #/): el banner solo, del alto exacto de la pantalla.
 * Según el Figma (assets-origen/figma-inicio.png.png): fondo negro, la
 * etiqueta con el nombre (brand.name, en mayúsculas por CSS) arriba y
 * centrada, el titular a la izquierda y la firma 3D enorme detrás.
 * "Información y servicios" lleva al resto del sitio (#/sitio).
 * La firma reacciona al puntero en todo el hero. Se pausa con el botón
 * "Pausar animación" (oculto hasta recibir el foco) o con Escape, y sola
 * fuera de pantalla o con la pestaña oculta. Con "reducir movimiento" o
 * efectos en "bajo" queda quieta.
 * Con la pantalla de bienvenida (src/lib/splash.ts) esta misma firma es la
 * de la bienvenida: su propia entrada se omite, splash.ts la lleva hasta acá
 * y su movimiento arranca recién al terminar.
 */
export default function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const { userPaused, still, running, toggle } = useSignatureMotion(heroRef);
  const splash = useSplash();
  const splashActivo = splash === 'run';

  return (
    <section
      ref={heroRef}
      id="inicio"
      aria-labelledby="hero-title"
      className={splash === 'none' ? 'hero' : 'hero hero--desde-splash'}
    >
      {/* Fondo: recorta la firma (que es más grande que la pantalla). El texto
          queda afuera, en su propia capa por encima: nada lo puede cortar. */}
      <div className="hero-fondo">
        <div className="hero-frame">
          <HeroSignature
            pointerRef={heroRef}
            running={running && !splashActivo}
            still={still}
            label={hero.signatureLabel}
          />
        </div>
      </div>

      <div className="hero-content">
        <p className="hero-eyebrow">{hero.eyebrow}</p>

        <div className="hero-text" data-enter>
          <h1 id="hero-title" className="hero-title">
            <span className="block">{hero.titleStart}</span>
            <span className="block text-accent">{hero.titleAccent}</span>
          </h1>

          <p className="hero-subtitle">{hero.subtitle}</p>

          <div className="hero-acciones mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
            <ButtonLink href={sitioHref()} variant="glass" className="w-full sm:w-auto">
              {hero.secondaryCta}
              <ArrowDown
                aria-hidden="true"
                className="size-4 transition-transform duration-200 group-hover/btn:translate-y-0.5"
              />
            </ButtonLink>
          </div>
        </div>

        {!still && (
          <div className="hero-pause">
            <button
              type="button"
              onClick={toggle}
              aria-pressed={userPaused}
              className="sr-only-focusable inline-flex min-h-11 items-center rounded-md border border-line bg-bg px-4 text-[0.875rem] font-semibold text-ink"
            >
              {userPaused ? hero.resumeLabel : hero.pauseLabel}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
