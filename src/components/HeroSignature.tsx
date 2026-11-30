import { useEffect, useRef, useState, type RefObject } from 'react';

/**
 * Firma 3D del hero. Reproduce assets-origen/motion/banner.html en React,
 * sin iframe: la misma firma (public/brand/firma.svg) apilada en capas.
 * - Borde: EDGE_LAYERS capas violeta desplazadas en profundidad
 *   (translateZ -1 px … -18 px).
 * - Cara: una capa oscura encima (translateZ 1 px) con un reflejo claro.
 *
 * Diferencia con el original, solo de rendimiento: en vez de aplicar la
 * cadena de `filter` a cada capa, el color se pinta directo (CSS mask con el
 * SVG + background-color). El color final es el mismo, medido en Chrome:
 * borde #6532ac, cara #141414 (variables --sig-edge y --sig-face en index.css).
 *
 * Para cambiar la firma alcanza con reemplazar public/brand/firma.svg
 * (lienzo 440 × 440, fondo transparente). El color del SVG no importa.
 *
 * El puntero se escucha en todo el hero (`pointerRef`).
 */

/** Profundidad total del borde, en px (igual que el original). */
const EDGE_DEPTH = 18;
/** Capas de borde: 18 como el original; 8 en pantallas táctiles o angostas. */
const EDGE_LAYERS = 18;
const EDGE_LAYERS_LITE = 8;
const LITE_QUERY = '(pointer: coarse), (max-width: 47.99rem)';
/** Inercia del parallax (banner.html: .045). */
const EASE = 0.045;
const PHASE_MS = 18000;
const MOTION_AMPLITUDE = 1.15;
const MOTION_SPEED = 1.20;
/** Celular/táctil: la oscilación se multiplica por esto (allí se notaba poco y no hay mouse). */
const MOBILE_AMPLITUDE_BOOST = 1.7;
/** Escritorio: "respiración" de la firma (acerca y aleja). ±ZOOM_AMOUNT, un ciclo cada ~ZOOM_CYCLE_MS. */
const ZOOM_AMOUNT = 0.06;
const ZOOM_CYCLE_MS = 12000;

interface Props {
  /** Elemento que escucha el puntero (el hero completo). */
  pointerRef: RefObject<HTMLElement | null>;
  /** Se mueve (false = queda en la pose en la que esté). */
  running: boolean;
  /** Pose fija del CSS: reducir movimiento o efectos en "bajo". */
  still: boolean;
  label: string;
}

function useLiteLayers() {
  const [lite, setLite] = useState(() => typeof window !== 'undefined' && window.matchMedia(LITE_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(LITE_QUERY);
    const onChange = () => setLite(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return lite;
}

export default function HeroSignature({ pointerRef, running, still, label }: Props) {
  const sculptureRef = useRef<HTMLDivElement>(null);
  // Estado del bucle fuera de React: no provoca renders.
  const motion = useRef({ x: 0, y: 0, dx: 0, dy: 0, phase: 0 });
  const lite = useLiteLayers();
  const layers = lite ? EDGE_LAYERS_LITE : EDGE_LAYERS;

  // Puntero sobre todo el hero.
  useEffect(() => {
    const stage = pointerRef.current;
    if (!stage) return;
    const onMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      motion.current.x = (2 * (e.clientX - r.left)) / r.width - 1;
      motion.current.y = 1 - (2 * (e.clientY - r.top)) / r.height;
    };
    const reset = () => {
      motion.current.x = 0;
      motion.current.y = 0;
    };
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', reset);
    stage.addEventListener('pointerup', reset);
    stage.addEventListener('pointercancel', reset);
    return () => {
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', reset);
      stage.removeEventListener('pointerup', reset);
      stage.removeEventListener('pointercancel', reset);
    };
  }, [pointerRef]);

  // Bucle de oscilación y parallax.
  useEffect(() => {
    const el = sculptureRef.current;
    if (!el) return;
    if (still) {
      el.style.transform = ''; // pose estática del CSS
      return;
    }
    if (!running) return; // pausa: queda donde está
    let frame = 0;
    let last = 0;
    const m = motion.current;
    const amplitude = MOTION_AMPLITUDE * (lite ? MOBILE_AMPLITUDE_BOOST : 1);
    // Fase del zoom derivada de la fase general (sigue la misma pausa).
    const zoomRatio = (2 * PHASE_MS) / (MOTION_SPEED * ZOOM_CYCLE_MS);
    const draw = (now: number) => {
      if (last) m.phase += ((now - last) * Math.PI * MOTION_SPEED) / PHASE_MS;
      last = now;
      m.dx += (m.x - m.dx) * EASE;
      m.dy += (m.y - m.dy) * EASE;
      const swing = Math.sin(m.phase) * amplitude;
      const drift = Math.cos(m.phase) * amplitude;
      // Solo escritorio: zoom suave (en celular la firma tiene que entrar entera).
      const zoom = lite ? 1 : 1 + ZOOM_AMOUNT * Math.sin(m.phase * zoomRatio);
      el.style.transform = `scale(${zoom.toFixed(4)}) translateY(${-0.4 * drift}%) rotateX(${6 + 2 * swing + m.dy * 2}deg) rotateY(${-8 + 8 * swing + m.dx * 3}deg) rotateZ(${-3 + drift}deg)`;
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [running, still, lite]);

  const edges = [];
  for (let i = layers; i > 0; i--) {
    const z = (i * EDGE_DEPTH) / layers;
    edges.push(<div key={i} aria-hidden="true" className="sig-layer sig-edge" style={{ transform: `translateZ(-${z}px)` }} />);
  }

  return (
    <div className="sig" role="img" aria-label={label}>
      <div className="sig-scene">
        <div ref={sculptureRef} className="sig-sculpture">
          {edges}
          <div aria-hidden="true" className="sig-face">
            <div className="sig-layer" />
          </div>
        </div>
      </div>
    </div>
  );
}
