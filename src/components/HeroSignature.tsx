import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { firmaCaja, firmaCapas } from '../lib/firmaCaja';
import { firmaContorno, firmaGrupo, firmaSolida } from '../lib/firmaTrazos';

/**
 * Firma 3D del hero: UNA sola imagen SVG (sin máscaras CSS ni capas del
 * tamaño de la pantalla). Ver OPTIMIZACION.md (Fase 2).
 *
 * Antes eran 19 copias de la firma enmascaradas (mask-image) en una escena
 * preserve-3d: cada una era una capa compuesta del tamaño de la firma y el
 * Inicio pedía ~316 MB de memoria de GPU en una Mac retina; con poca memoria
 * Chrome dejaba de dibujar la firma y hasta el texto.
 *
 * Ahora la escena es un único elemento con la pose 3D (.sig-pose: perspectiva
 * 1000 px + rotación, como el original) y adentro un SVG plano, armado acá
 * y mostrado como <img> (se rasteriza una vez; inline, Firefox lo redibujaba
 * en cada cuadro):
 * - Cara (contorno oscuro, --sig-face) arriba, con el reflejo claro del
 *   borde (una copia corrida 0,7 px hacia arriba a la izquierda, como el
 *   drop-shadow del original, sin filter).
 * - Borde (trazo violeta, --sig-edge): copias de la misma S detrás de la
 *   cara. En el original estaban a translateZ(-1 … -18 px); vistas con la
 *   perspectiva, una capa paralela a la cara se ve como la cara escalada
 *   alrededor del pie de la perpendicular desde el ojo (proyección central
 *   entre planos paralelos: exacta). Ese centro y la escala dependen del
 *   tamaño en px de la firma, así que se calculan al medirla.
 * - Fundido hacia la derecha: <mask> dentro del mismo SVG (se rasteriza una
 *   vez con él), no una máscara CSS sobre una capa compuesta.
 * Todo se rasteriza una vez y se mueve con transform (compositor).
 *
 * MOVIMIENTO (transform/opacity, variables --firma-* en index.css): una sola
 * animación continua (.sig-float: deriva, rotación y zoom). JavaScript solo
 * agrega la respuesta al puntero, en escritorio, y solo mientras se acomoda.
 * - running = false (pausa global, fuera de pantalla o pestaña oculta):
 *   .is-paused congela la animación donde esté.
 * - still (reducir movimiento o efectos en "bajo"): .is-still, sin
 *   animaciones, la firma quieta y completa en su pose fija.
 *
 * PANTALLA DE BIENVENIDA (src/lib/splash.ts): esta misma firma es la única
 * de toda la secuencia. Para eso tiene, además:
 * - .sig-viaje: envoltura exterior que la lleva (transform) de la pantalla
 *   violeta a la bienvenida y al Inicio.
 * - .sig-solida: la S rellena del color del fondo, en el plano de la cara.
 *   Solo se ve en la apertura violeta. Es una imagen aparte de .sig-scene (los
 *   contornos) para que sus opacidades cambien por separado en el compositor.
 * - .sig-trazo: caja vacía e invisible sobre el trazo, en el plano de la cara:
 *   su getBoundingClientRect() da dónde se ve la S en pantalla.
 *
 * Para cambiar la firma: reemplazar public/brand/firma.svg (lienzo 440 × 440)
 * y correr `npm run firma` (regenera firma-solida.svg y src/lib/firmaTrazos.ts);
 * luego ajustar src/lib/firmaCaja.ts si cambió el encuadre.
 */

/** Profundidad total del borde (18 px, igual que el original) y copias. */
const EDGE_DEPTH = firmaCapas.profundidad;
const EDGE_LAYERS = firmaCapas.capas;
const EDGE_LAYERS_LITE = firmaCapas.capasLite;
const LITE_QUERY = firmaCapas.liteQuery;
/** Perspectiva y pose (deben coincidir con .sig-pose en index.css). */
const PERSPECTIVA = 1000;
const POSE = 'rotateX(7deg) rotateY(-10deg) rotateZ(-3deg)';
/** Lienzo de firma.svg. */
const LIENZO = 440;
/** Reflejo claro del borde de la cara (el drop-shadow del original), en px. */
const REFLEJO = 0.7;
/** Caja de la S en el lienzo (.sig-trazo; la mide src/lib/splash.ts). */
const pct = (n: number) => `${(n * 100).toFixed(2)}%`;
const TRAZO = {
  left: pct(firmaCaja.x),
  top: pct(firmaCaja.y),
  width: pct(firmaCaja.ancho),
  height: pct(firmaCaja.alto),
};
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

/**
 * Transformaciones (en unidades del lienzo) de las copias del borde para una
 * firma de `lado` px: la capa a `z` px detrás de la cara se ve como la cara
 * escalada por d0 / (d0 + z) alrededor del pie F de la perpendicular desde el
 * ojo. d0 = distancia del ojo al plano de la cara.
 */
function relieve(lado: number, capas: number) {
  const R = new DOMMatrix(POSE);
  // Normal de la cara = R·(0,0,1); su componente z es m33. El ojo está a
  // PERSPECTIVA px del centro; la cara, 1 px por delante (translateZ(1px)).
  const d0 = PERSPECTIVA * R.m33 - 1;
  // Pie de la perpendicular, en coordenadas del plano (px desde el centro):
  // las dos primeras componentes de Rᵀ·(0,0,PERSPECTIVA) = (R31, R32).
  const u = LIENZO / lado;
  const fx = LIENZO / 2 + PERSPECTIVA * R.m13 * u;
  const fy = LIENZO / 2 + PERSPECTIVA * R.m23 * u;
  const out: string[] = [];
  for (let i = capas; i > 0; i--) {
    const z = (i * EDGE_DEPTH) / capas + 1; // detrás de la cara (que está a +1 px)
    const k = d0 / (d0 + z);
    out.push(`matrix(${k.toFixed(5)},0,0,${k.toFixed(5)},${(fx * (1 - k)).toFixed(3)},${(fy * (1 - k)).toFixed(3)})`);
  }
  return { capas: out, reflejo: REFLEJO * u };
}

/** Colores de la firma: variables CSS (index.css), con respaldo. */
function colores() {
  const cs = typeof document === 'undefined' ? null : getComputedStyle(document.documentElement);
  const v = (n: string, d: string) => cs?.getPropertyValue(n).trim() || d;
  return { borde: v('--sig-edge', '#6532ac'), cara: v('--sig-face', '#141414'), fondo: v('--color-bg', '#101014') };
}

const svgUrl = (cuerpo: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${LIENZO} ${LIENZO}">${cuerpo}</svg>`,
  )}`;

/**
 * Contornos (borde violeta, reflejo y cara, con el fundido hacia la derecha)
 * como imagen SVG. Una imagen se rasteriza una vez y después solo se mueve:
 * un <svg> inline, en cambio, Firefox lo vuelve a dibujar en cada cuadro de
 * la animación (medido: 3 FPS → 70 FPS a 1920 × 1080).
 */
function contornosUrl(lado: number, capas: number, c: ReturnType<typeof colores>) {
  const r = relieve(lado, capas);
  const usar = (extra: string) => `<use href="#t" xlink:href="#t" ${extra}/>`;
  return svgUrl(
    `<defs><path id="t" d="${firmaContorno}" transform="${firmaGrupo}" fill-rule="evenodd"/>` +
      `<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${LIENZO}" y2="0">` +
      `<stop offset="0.3" stop-color="#fff"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.94"/>` +
      `<stop offset="0.7" stop-color="#fff" stop-opacity="0.76"/><stop offset="1" stop-color="#fff" stop-opacity="0.5"/></linearGradient>` +
      `<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="${LIENZO}" height="${LIENZO}"><rect width="${LIENZO}" height="${LIENZO}" fill="url(#g)"/></mask></defs>` +
      `<g mask="url(#m)"><g fill="${c.borde}">${r.capas.map((t) => usar(`transform="${t}"`)).join('')}</g>` +
      usar(`fill="rgba(248,245,255,0.48)" transform="translate(${-r.reflejo} ${-r.reflejo})"`) +
      usar(`fill="${c.cara}"`) +
      `</g>`,
  );
}

/** La S rellena del color del fondo (bienvenida), también como imagen. */
function solidaUrl(c: ReturnType<typeof colores>) {
  return svgUrl(`<path d="${firmaSolida}" transform="${firmaGrupo}" fill-rule="evenodd" fill="${c.fondo}"/>`);
}

export default function HeroSignature({ pointerRef, running, still, label }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const shiftRef = useRef<HTMLDivElement>(null);
  const poseRef = useRef<HTMLDivElement>(null);
  const lite = useMedia(LITE_QUERY);
  const finePointer = useMedia(POINTER_QUERY);
  const layers = lite ? EDGE_LAYERS_LITE : EDGE_LAYERS;
  const pointerOn = finePointer && running && !still;
  // Lado de la firma en px (el relieve depende de él). 1000 hasta medir.
  const [lado, setLado] = useState(1000);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const medir = () => {
      const w = root.offsetWidth; // sin transform ni scale
      if (w > 0) setLado((anterior) => (Math.abs(anterior - w) > 2 ? w : anterior));
    };
    medir();
    // Al cambiar el tamaño, una medición por cuadro como mucho.
    let frame = 0;
    const ro = new ResizeObserver(() => {
      if (!frame) frame = requestAnimationFrame(() => ((frame = 0), medir()));
    });
    ro.observe(root);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  // Respuesta al puntero (escritorio): desplazamiento de ±--firma-puntero px
  // y una inclinación 3D mínima, con suavizado. El bucle corre solo mientras
  // la firma no llegó a su destino; quieta, no gasta nada.
  useEffect(() => {
    const stage = pointerRef.current;
    const root = rootRef.current;
    const shift = shiftRef.current;
    const pose = poseRef.current;
    if (!stage || !root || !shift || !pose) return;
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
      // Igual que el original: perspectiva > inclinación > pose > cara a +1 px
      pose.style.transform = `perspective(${PERSPECTIVA}px) rotateX(${(-m.y * tiltRange).toFixed(3)}deg) rotateY(${(m.x * tiltRange).toFixed(3)}deg) ${POSE} translateZ(1px)`;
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

    stage.addEventListener('pointermove', onMove, { passive: true });
    stage.addEventListener('pointerleave', reset, { passive: true });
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
    if ((still || !finePointer) && shiftRef.current && poseRef.current) {
      shiftRef.current.style.transform = '';
      poseRef.current.style.transform = '';
    }
  }, [still, finePointer]);

  const c = useMemo(colores, []);
  const contornos = useMemo(() => contornosUrl(lado, layers, c), [lado, layers, c]);
  const solida = useMemo(() => solidaUrl(c), [c]);
  const state = still ? ' is-still' : running ? '' : ' is-paused';

  return (
    <div ref={rootRef} className={`sig${state}`} role="img" aria-label={label}>
      <div className="sig-viaje">
        <div className="sig-float">
          <div ref={shiftRef} className="sig-shift">
            <div ref={poseRef} className="sig-pose">
              {/* Imágenes (no svg inline): se rasterizan una vez. alt vacío: el
                  nombre accesible lo da .sig (role="img"). */}
              <img className="sig-scene" src={contornos} alt="" decoding="sync" draggable={false} />
              <img className="sig-solida" src={solida} alt="" decoding="sync" draggable={false} />
              <div aria-hidden="true" className="sig-trazo" style={TRAZO} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
