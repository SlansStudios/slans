/**
 * Visual del hero: tres nodos —diseño, estrategia y tecnología— que
 * convergen en un punto turquesa. Es decorativo (aria-hidden), quieto
 * y sin animaciones permanentes: aparece una sola vez al cargar (opacidad
 * y escala, ver .hero-visual en index.css).
 */
export default function HeroVisual({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 520 520"
      aria-hidden="true"
      focusable="false"
      className={`hero-visual h-auto w-full ${className}`}
    >
      <defs>
        <pattern id="hv-dots" width="26" height="26" patternUnits="userSpaceOnUse">
          <circle cx="13" cy="13" r="1.1" fill="#303039" />
        </pattern>
        <radialGradient id="hv-fade" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff" stopOpacity="1" />
          <stop offset="70%" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="hv-mask">
          <rect width="520" height="520" fill="url(#hv-fade)" />
        </mask>
        <linearGradient id="hv-beam-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#65DDD7" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#65DDD7" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id="hv-beam-b" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#907AE8" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#907AE8" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="hv-beam-c" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#F7F7F8" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#F7F7F8" stopOpacity="0.6" />
        </linearGradient>
        <radialGradient id="hv-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#65DDD7" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#65DDD7" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Trama de puntos que se desvanece hacia los bordes */}
      <rect width="520" height="520" fill="url(#hv-dots)" mask="url(#hv-mask)" />

      {/* Órbitas */}
      <g fill="none" strokeLinecap="round">
        <circle cx="262" cy="268" r="196" stroke="#303039" strokeWidth="1" />
        <circle
          
          cx="262"
          cy="268"
          r="132"
          stroke="#303039"
          strokeWidth="1"
          strokeDasharray="2 7"
        />
        {/* Arco púrpura: solo un tramo de la órbita mayor */}
        <path
         
          d="M 102 154 A 196 196 0 0 1 398 127"
          stroke="#907AE8"
          strokeWidth="1.5"
          strokeOpacity="0.8"
        />
      </g>

      {/* Triángulo que une los tres nodos */}
      <path
       
        d="M 120 178 L 414 214 L 214 432 Z"
        fill="none"
        stroke="#303039"
        strokeWidth="1"
        strokeLinejoin="round"
      />

      {/* Haces hacia el centro */}
      <g strokeWidth="1.5" strokeLinecap="round">
        <line x1="120" y1="178" x2="262" y2="268" stroke="url(#hv-beam-a)" />
        <line x1="414" y1="214" x2="262" y2="268" stroke="url(#hv-beam-b)" />
        <line x1="214" y1="432" x2="262" y2="268" stroke="url(#hv-beam-c)" />
      </g>

      {/* Nodo 1 — diseño: punto con anillo */}
      <g>
        <circle cx="120" cy="178" r="22" fill="#101014" stroke="#303039" />
        <circle cx="120" cy="178" r="5" fill="#F7F7F8" />
      </g>

      {/* Nodo 2 — estrategia: rombo púrpura */}
      <g transform="translate(414 214) rotate(45)">
        <rect x="-15" y="-15" width="30" height="30" rx="3" fill="#101014" stroke="#907AE8" strokeWidth="1.5" />
        <rect x="-4" y="-4" width="8" height="8" rx="1" fill="#907AE8" />
      </g>

      {/* Nodo 3 — tecnología: anillo con cruz */}
      <g>
        <circle cx="214" cy="432" r="18" fill="#101014" stroke="#F7F7F8" strokeOpacity="0.6" />
        <path d="M 207 432 H 221 M 214 425 V 439" stroke="#F7F7F8" strokeOpacity="0.85" strokeLinecap="round" />
      </g>

      {/* Convergencia */}
      <circle cx="262" cy="268" r="86" fill="url(#hv-glow)" />
      <circle cx="262" cy="268" r="40" fill="none" stroke="#65DDD7" strokeOpacity="0.45" />
      <circle cx="262" cy="268" r="10" fill="#65DDD7" />
    </svg>
  );
}
