import { useEffect, useRef, useState, type RefObject } from 'react';
import { firmaCaja, firmaCapas } from '../lib/firmaCaja';

/**
 * Firma 3D del hero. Reproduce assets-origen/motion/banner.html en React,
 * sin iframe: la misma firma (public/brand/firma.svg) apilada en capas.
 * - Borde (trazo violeta): EDGE_LAYERS capas desplazadas en profundidad
 *   (translateZ -1 px … -18 px).
 * - Cara (contorno oscuro): una capa encima (translateZ 1 px) con un reflejo claro.
 * Sin halo ni destello: la firma sola, sobria.
 *
 * El color se pinta directo (CSS mask con el SVG + background-color):
 * borde #6532ac, cara #141414 (variables --sig-edge y --sig-face en index.css).
 *
 * MOVIMIENTO (todo transform/opacity, ajustable con variables --firma-* en
 * index.css): lo continuo es CSS (zoom leve, deriva y rotación sutil,
 * en envolturas 2D fuera de la escena 3D), así lo
 * resuelve el compositor sin ocupar el hilo principal. JavaScript solo
 * agrega la respuesta al puntero, en escritorio, y solo mientras se acomoda.
 * - running = false (pausa global, fuera de pantalla o pestaña oculta):
 *   .is-paused congela todas las animaciones donde estén.
 * - still (reducir movimiento o efectos en "bajo"): .is-still, sin
 *   animaciones, la firma quieta y completa en su pose fija.
 *
 * PANTALLA DE BIENVENIDA (src/lib/splash.ts): esta misma firma es la única
 * de toda la secuencia. Para eso tiene, además:
 * - .sig-viaje: envoltura exterior que la lleva (transform) de la pantalla
 *   violeta a la bienvenida y al Inicio.
 * - .sig-solida: la S rellena (public/brand/firma-solida.svg, mismo lienzo y
 *   mismo path que firma.svg), en el plano de la cara, con la misma pose. Solo
 *   se ve en la apertura violeta; fuera de la bienvenida tiene opacidad 0.
 *   Está fuera de .sig-scene para que su opacidad y la de los contornos
 *   (.sig-scene entera, así no se ve una capa a través de otra) cambien por
 *   separado.
 * - .sig-trazo: caja vacía e invisible sobre el trazo, en el plano de la cara:
 *   su getBoundingClientRect() da dónde se ve la S en pantalla.
 *
 * Para cambiar la firma alcanza con reemplazar public/brand/firma.svg
 * (lienzo 440 × 440, fondo transparente; luego `npm run firma-solida` y
 * src/lib/firmaCaja.ts). El color del SVG no importa.
 */

/**
 * Profundidad total del borde (18 px, igual que el original) y capas: 18
 * como el original; 8 en pantallas táctiles o angostas (src/lib/firmaCaja.ts).
 */
const EDGE_DEPTH = firmaCapas.profundidad;
const EDGE_LAYERS = firmaCapas.capas;
const EDGE_LAYERS_LITE = firmaCapas.capasLite;
const LITE_QUERY = firmaCapas.liteQuery;
/** Caja de la S en el lienzo (.sig-trazo; la mide src/lib/splash.ts). */
const pct = (n: number) => `${(n * 100).toFixed(2)}%`;
const TRAZO = { left: pct(firmaCaja.x), top: pct(firmaCaja.y), width: pct(firmaCaja.ancho), height: pct(firmaCaja.alto) };
/** Puntero: solo con mouse/trackpad. */
const POINTER_QUERY = '(hover: hover) and (pointer: fine)';
/** Suavizado del puntero (0–1 por cuadro: más chico = más lento). */
const POINTER_EASE = 0.06;

interface Props {
  /** Elemento que escucha el puntero (el hero completo). */
  pointerRef: RefObject<HTMLElement | null>;
  /** Se mueve (false = queda en la pose en la que esté). */
  running: boolean;
  /** Pose fija del CSS: reducir movimiento o efectos en "bajo". */
  still: boolean;
  label: string;
}

function useMedia(query: string) {
  const [match, setMatch] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatch(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  return match;
}

/** Lee una variable CSS numérica (px o deg) del elemento. */
function cssNumber(el: HTMLElement, name: string, fallback: number) {
  const value = parseFloat(getComputedStyle(el).getPropertyValue(name));
  return Number.isFinite(value) ? value : fallback;
}

export default function HeroSignature({ pointerRef, running, still, label }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const shiftRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const lite = useMedia(LITE_QUERY);
  const finePointer = useMedia(POINTER_QUERY);
  const layers = lite ? EDGE_LAYERS_LITE : EDGE_LAYERS;
  const pointerOn = finePointer && running && !still;

  // Respuesta al puntero (escritorio): desplazamiento de ±--firma-puntero px
  // y una inclinación 3D mínima, con suavizado. El bucle corre solo mientras
  // la firma no llegó a su destino; quieta, no gasta nada.
  useEffect(() => {
    const stage = pointerRef.current;
    const root = rootRef.current;
    const shift = shiftRef.current;
    const tilt = tiltRef.current;
    if (!stage || !root || !shift || !tilt) return;
    if (!pointerOn) return; // pausa: queda donde está; still: el CSS la vuelve a 0

    const range = cssNumber(root, '--firma-puntero', 12);
    const tiltRange = cssNumber(root, '--firma-puntero-giro', 2);
    const m = { tx: 0, ty: 0, x: 0, y: 0 };
    let frame = 0;
    // Medidas del hero guardadas (leerlas en cada pointermove forzaría un layout).
    let rect = stage.getBoundingClientRect();
    const measure = () => {
      rect = stage.getBoundingClientRect();
    };
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    window.addEventListener('scroll', measure, { passive: true });

    const draw = () => {
      m.x += (m.tx - m.x) * POINTER_EASE;
      m.y += (m.ty - m.y) * POINTER_EASE;
      shift.style.transform = `translate3d(${(m.x * range).toFixed(2)}px, ${(m.y * range).toFixed(2)}px, 0)`;
      tilt.style.transform = `rotateX(${(-m.y * tiltRange).toFixed(3)}deg) rotateY(${(m.x * tiltRange).toFixed(3)}deg)`;
      frame = Math.abs(m.tx - m.x) + Math.abs(m.ty - m.y) > 0.001 ? requestAnimationFrame(draw) : 0;
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      m.tx = Math.max(-1, Math.min(1, (2 * (e.clientX - rect.left)) / rect.width - 1));
      m.ty = Math.max(-1, Math.min(1, (2 * (e.clientY - rect.top)) / rect.height - 1));
      kick();
    };
    const reset = () => {
      m.tx = 0;
      m.ty = 0;
      kick();
    };

    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', reset);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener('scroll', measure);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', reset);
    };
  }, [pointerRef, pointerOn]);

  // Quieta (reducir movimiento / "bajo") o sin mouse: sin desplazamiento.
  useEffect(() => {
    if ((still || !finePointer) && shiftRef.current && tiltRef.current) {
      shiftRef.current.style.transform = '';
      tiltRef.current.style.transform = '';
    }
  }, [still, finePointer]);

  const edges = [];
  for (let i = layers; i > 0; i--) {
    const z = (i * EDGE_DEPTH) / layers;
    edges.push(<div key={i} aria-hidden="true" className="sig-layer sig-edge" style={{ transform: `translateZ(-${z}px)` }} />);
  }

  const state = still ? ' is-still' : running ? '' : ' is-paused';

  return (
    <div ref={rootRef} className={`sig${state}`} role="img" aria-label={label}>
      <div className="sig-viaje">
        <div className="sig-float">
          <div className="sig-zoom">
            <div ref={shiftRef} className="sig-shift">
              <div className="sig-scene">
                <div ref={tiltRef} className="sig-tilt">
                  <div className="sig-sculpture">
                    {edges}
                    <div aria-hidden="true" className="sig-face">
                      <div className="sig-layer" />
                    </div>
                    <div aria-hidden="true" className="sig-trazo" style={TRAZO} />
                  </div>
                </div>
              </div>
              <div aria-hidden="true" className="sig-solida" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
