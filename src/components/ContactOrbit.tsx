import { useId } from 'react';

/**
 * Decoración de la sección de contacto: tres capas SVG estáticas apiladas.
 * Cada capa gira entera (transform en el <svg>, compuesto en la GPU: el SVG
 * no se vuelve a pintar). Sin librerías ni filtros.
 *
 * 1. `__dot`: círculo exterior, arco violeta y el punto en su extremo. El
 *    punto encabeza el giro (horario) y el arco lo sigue como estela, con
 *    un degradé que se desvanece hacia la cola.
 * 2. `__ring`: círculo punteado, gira al revés y muy despacio.
 * 3. `__inner`: arco interior, a otra velocidad.
 *
 * Velocidades, punto de partida y tamaños: variables --fx-orbit-* y
 * .contact-orbit en index.css. Se mueve solo con la sección en pantalla
 * (.is-inview), nunca con la página pausada (html[data-motion="paused"]),
 * y queda quieta y completa con "reducir movimiento" o efectos en "bajo".
 * En celular solo se ven (y giran) el círculo exterior y el punto.
 */
export default function ContactOrbit() {
  const trail = `orbit-trail-${useId().replace(/:/g, '')}`;

  return (
    <div aria-hidden="true" data-reveal className="contact-orbit">
      <svg viewBox="0 0 600 600" focusable="false" className="contact-orbit__layer contact-orbit__dot">
        <defs>
          {/* Estela: de la cola (9 en punto) al punto (12 en punto) */}
          <linearGradient id={trail} gradientUnits="userSpaceOnUse" x1="10" y1="300" x2="300" y2="10">
            <stop offset="0" style={{ stopColor: 'var(--color-accent)', stopOpacity: 0.12 }} />
            <stop offset="0.6" style={{ stopColor: 'var(--color-accent)', stopOpacity: 0.7 }} />
            <stop offset="1" style={{ stopColor: 'var(--color-accent)', stopOpacity: 1 }} />
          </linearGradient>
        </defs>
        <circle cx="300" cy="300" r="290" fill="none" className="stroke-line" vectorEffect="non-scaling-stroke" />
        <path d="M 10 300 A 290 290 0 0 1 300 10" fill="none" stroke={`url(#${trail})`} strokeWidth="1.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        <circle cx="300" cy="10" r="12" className="contact-orbit__halo fill-accent" fillOpacity="0.18" />
        <circle cx="300" cy="10" r="5" className="contact-orbit__point fill-accent" />
      </svg>
      <svg viewBox="0 0 600 600" focusable="false" className="contact-orbit__layer contact-orbit__ring">
        <circle cx="300" cy="300" r="220" fill="none" className="stroke-line" strokeDasharray="2 8" />
      </svg>
      <svg viewBox="0 0 600 600" focusable="false" className="contact-orbit__layer contact-orbit__inner">
        <path d="M 80 300 A 220 220 0 0 1 145 145" fill="none" className="stroke-accent-strong" strokeOpacity="0.6" strokeWidth="1.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}
