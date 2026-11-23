import { ArrowDown } from 'lucide-react';
import { useRef } from 'react';
import { hero } from '../config/site';
import { useSignatureMotion } from '../hooks/useSignatureMotion';
import HeroSignature from './HeroSignature';
import { ButtonLink } from './ui/Button';
import WhatsAppButton from './ui/WhatsAppButton';

/**
 * Hero según el boceto (assets-origen/nuevo_inicio.pdf): fondo negro, la
 * etiqueta "SANS STUDIO" arriba al centro, el titular abajo a la izquierda y
 * la firma 3D enorme detrás, recortada por el hero.
 * La firma reacciona al puntero en todo el hero. Se pausa con el botón
 * "Pausar animación" (oculto hasta recibir el foco) o con Escape, y sola
 * fuera de pantalla o con la pestaña oculta. Con "reducir movimiento" o
 * efectos en "bajo" queda quieta.
 */
export default function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const { userPaused, still, running, toggle } = useSignatureMotion(heroRef);

  return (
    <section ref={heroRef} id="inicio" aria-labelledby="hero-title" className="hero">
      <div className="hero-frame">
        <HeroSignature pointerRef={heroRef} running={running} still={still} label={hero.signatureLabel} />
      </div>

      <div className="hero-content">
        <p className="hero-eyebrow">{hero.eyebrow}</p>

        <div className="hero-text" data-enter>
          <h1 id="hero-title" className="hero-title">
            <span className="block">{hero.titleStart}</span>
            <span className="block text-accent">{hero.titleAccent}</span>
          </h1>

          <p className="hero-subtitle">{hero.subtitle}</p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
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
