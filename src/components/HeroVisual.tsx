import type { CSSProperties } from 'react';
import { services } from '../config/site';

/**
 * Visual del hero: tres nodos —Web, Ecommerce y Publicidad— que orbitan
 * alrededor de un centro de color de marca. Es decorativo (aria-hidden): los
 * servicios reales están en las pastillas del hero, que sí son enlaces.
 *
 * Cada nodo lleva su rótulo en HTML. El rótulo gira al revés que su órbita
 * (misma duración), así el texto queda siempre derecho sin JavaScript.
 *
 * Está armado en capas HTML apiladas; cada capa lleva un SVG estático y lo
 * único que se anima es la capa entera (transform / opacity), así Chrome lo
 * resuelve en la GPU. Velocidades e intensidad: variables --hero-* en
 * src/styles/index.css. Colores: tokens --color-*.
 */

const SIZE = 520;
const C = SIZE / 2; // centro

interface OrbitNode {
  id: 1 | 2 | 3;
  radius: number; // sobre qué anillo gira
  angle: number; // posición inicial, en grados (0 = derecha, sentido horario)
  sparkDelay: string; // desfase del destello, para que nunca coincidan
  label: string; // servicio que representa
}

const nodes: OrbitNode[] = [
  { id: 1, radius: 196, angle: -145, sparkDelay: '0s', label: services[0].title },
  { id: 2, radius: 132, angle: -25, sparkDelay: 'calc(var(--hero-spark) / var(--hero-speed) / 3)', label: services[1].title },
  { id: 3, radius: 196, angle: 105, sparkDelay: 'calc(var(--hero-spark) / var(--hero-speed) * 2 / 3)', label: services[2].title },
];

const toXY = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return { x: C + r * Math.cos(a), y: C + r * Math.sin(a) };
};

const stop = (token: string, opacity: number) => ({
  stopColor: `var(--color-${token})`,
  stopOpacity: opacity,
});

function NodeShape({ id, x, y }: { id: OrbitNode['id']; x: number; y: number }) {
  if (id === 1) {
    // Web: punto claro con anillo
    return (
      <g>
        <circle cx={x} cy={y} r="22" className="fill-bg stroke-line" />
        <circle cx={x} cy={y} r="5" className="fill-ink" />
      </g>
    );
  }
  if (id === 2) {
    // Ecommerce: rombo
    return (
      <g transform={`translate(${x} ${y}) rotate(45)`}>
        <rect x="-15" y="-15" width="30" height="30" rx="3" className="fill-bg stroke-accent-strong" strokeWidth="1.5" />
        <rect x="-4" y="-4" width="8" height="8" rx="1" className="fill-accent-strong" />
      </g>
    );
  }
  // Publicidad: anillo con cruz
  return (
    <g>
      <circle cx={x} cy={y} r="18" className="fill-bg stroke-ink" strokeOpacity="0.6" />
      <path
        d={`M ${x - 7} ${y} H ${x + 7} M ${x} ${y - 7} V ${y + 7}`}
        className="stroke-ink"
        strokeOpacity="0.85"
        strokeLinecap="round"
      />
    </g>
  );
}

export default function HeroVisual() {
  return (
    <div className="hv-parallax">
      {/* Base estática: trama de puntos y anillos */}
      <div className="hv-layer">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} focusable="false">
          <defs>
            <pattern id="hv-dots" width="26" height="26" patternUnits="userSpaceOnUse" x="0" y="0">
              <circle cx="13" cy="13" r="1.1" className="fill-line" />
            </pattern>
            {/* Máscara por luminancia: el tono claro deja ver, el transparente oculta */}
            <radialGradient id="hv-fade" cx="50%" cy="50%" r="50%">
              <stop offset="0%" style={stop('ink', 1)} />
              <stop offset="70%" style={stop('ink', 0.55)} />
              <stop offset="100%" style={stop('ink', 0)} />
            </radialGradient>
            <mask id="hv-mask">
              <rect width={SIZE} height={SIZE} fill="url(#hv-fade)" />
            </mask>
          </defs>
          <rect width={SIZE} height={SIZE} fill="url(#hv-dots)" mask="url(#hv-mask)" />
          <g fill="none">
            <circle cx={C} cy={C} r="196" className="stroke-line" />
            <circle cx={C} cy={C} r="132" className="stroke-line" strokeDasharray="2 7" strokeLinecap="round" />
          </g>
        </svg>
      </div>

      {/* Resplandor central que respira */}
      <div className="hv-glow hv-anim" />

      {/* Arco de marca que gira despacio */}
      <div className="hv-layer hv-arc hv-anim">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} focusable="false">
          <path
            d={`M ${toXY(196, -145).x} ${toXY(196, -145).y} A 196 196 0 0 1 ${toXY(196, -55).x} ${toXY(196, -55).y}`}
            fill="none"
            className="stroke-accent-strong"
            strokeWidth="1.5"
            strokeOpacity="0.7"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Tres órbitas: cada capa lleva su nodo, la línea al centro y su destello */}
      {nodes.map((n) => {
        const p = toXY(n.radius, n.angle);
        const armStyle: CSSProperties = {
          width: `${(n.radius / SIZE) * 100}%`,
          transform: `rotate(${n.angle}deg)`,
        };
        return (
          <div key={n.id} className={`hv-layer hv-orbit hv-orbit--${n.id} hv-anim`}>
            <svg viewBox={`0 0 ${SIZE} ${SIZE}`} focusable="false">
              <defs>
                <linearGradient id={`hv-beam-${n.id}`} gradientUnits="userSpaceOnUse" x1={C} y1={C} x2={p.x} y2={p.y}>
                  <stop offset="0%" style={stop('accent', 0.08)} />
                  <stop offset="100%" style={stop(n.id === 2 ? 'accent-strong' : 'accent', 0.85)} />
                </linearGradient>
              </defs>
              <line x1={C} y1={C} x2={p.x} y2={p.y} stroke={`url(#hv-beam-${n.id})`} strokeWidth="1.5" strokeLinecap="round" />
              <NodeShape id={n.id} x={p.x} y={p.y} />
            </svg>
            {/* Rótulo del nodo: anclado al centro del nodo, contra-rotado */}
            <div className="hv-node-anchor" style={{ left: `${(p.x / SIZE) * 100}%`, top: `${(p.y / SIZE) * 100}%` }}>
              <div className={`hv-label hv-label--${n.id} hv-anim`}>
                <span>{n.label}</span>
              </div>
            </div>
            <div className="hv-arm" style={armStyle}>
              <div className="hv-track hv-anim" style={{ animationDelay: n.sparkDelay }}>
                <span className="hv-spark" />
              </div>
            </div>
          </div>
        );
      })}

      {/* Núcleo (encima de las líneas) */}
      <div className="hv-layer">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} focusable="false">
          <circle cx={C} cy={C} r="40" fill="none" className="stroke-accent" strokeOpacity="0.5" />
          <circle cx={C} cy={C} r="10" className="fill-accent" />
        </svg>
      </div>
    </div>
  );
}
