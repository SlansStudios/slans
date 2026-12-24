import { useEffect, useLayoutEffect, useState } from 'react';
import { splash as config, type SplashEtapa } from '../config/site';
import { bajarNivel, FPS_MINIMO, sondaFps } from './rendimiento';

/**
 * Pantalla de bienvenida (splash). El fondo violeta, el nombre y el mensaje
 * están en index.html y se ven desde el primer pintado; su script marca
 * <html data-splash="on"> solo si corresponde (primera carga de la sesión
 * por /, sin "reducir movimiento" ni efectos en "bajo"; ver splash en
 * src/config/site.ts). Acá se recorre la lista de etapas (escritorio o
 * celular, según el ancho al empezar).
 *
 * LA FIRMA ES UNA SOLA: la firma 3D del hero (HeroSignature), que mientras
 * dura se dibuja encima del violeta. Lo único que cambia entre etapas es:
 * - la opacidad de su relleno sólido (.sig-solida),
 * - la opacidad de sus contornos (.sig-scene: borde violeta y cara, con los
 *   colores del hero; solo aparecen o desaparecen, nunca cambian de color),
 * - la posición y la escala de su envoltura exterior (.sig-viaje, transform).
 * Todo con la Web Animations API, solo transform y opacity (y el color del
 * nombre). Al terminar se cancelan las animaciones y se quita el atributo:
 * todo vuelve a su reposo del CSS, que coincide con el último cuadro.
 *
 * Mientras corre, lo enfocable queda inert y el scroll bloqueado (index.html).
 * Cualquier tecla, clic o toque lo saltea (la tecla no llega a otros atajos:
 * Escape no pausa la firma). Si la pantalla cruza el corte de celular en
 * medio, también se saltea: el Inicio queda armado por el CSS.
 */

export type SplashPhase = 'none' | 'run' | 'done';

let pendiente = typeof document !== 'undefined' && document.documentElement.dataset.splash === 'on';

const ENFOCABLES = 'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])';

/**
 * Lo enfocable de la página queda inert: Tab no llega al Inicio. El resto
 * del contenido (título, texto) sigue disponible para los lectores de
 * pantalla; la bienvenida es aria-hidden.
 */
export function bloquearFoco(bloquear: boolean) {
  if (bloquear) {
    document.querySelectorAll<HTMLElement>(`#root :is(${ENFOCABLES})`).forEach((el) => {
      if (el.inert) return;
      el.inert = true;
      el.dataset.splashInert = '';
    });
  } else {
    document.querySelectorAll<HTMLElement>('[data-splash-inert]').forEach((el) => {
      el.inert = false;
      delete el.dataset.splashInert;
    });
  }
}

/** Posiciones de la firma (fracciones de la pantalla; Figma 1904 × 920). */
const APERTURA = { cx: 0.5, cy: 0.545 };
const BIENVENIDA = { cx: 0.247, cy: 0.507, alto: 1.146 };

interface Piezas {
  sig: HTMLElement;
  viaje: HTMLElement;
  trazo: HTMLElement;
  solida: HTMLElement;
  contornos: HTMLElement;
  violeta: HTMLElement;
  nombre: HTMLElement;
  mensaje: HTMLElement[];
  texto: HTMLElement[];
  eyebrow: HTMLElement | null;
}

function piezas(): Piezas | null {
  const hero = document.getElementById('inicio');
  const splash = document.getElementById('splash');
  const sig = hero?.querySelector<HTMLElement>('.sig');
  const viaje = sig?.querySelector<HTMLElement>('.sig-viaje');
  const trazo = sig?.querySelector<HTMLElement>('.sig-trazo');
  const solida = sig?.querySelector<HTMLElement>('.sig-solida');
  const contornos = sig?.querySelector<HTMLElement>('.sig-scene');
  const violeta = splash?.querySelector<HTMLElement>('.splash-violeta');
  const nombre = splash?.querySelector<HTMLElement>('.splash-nombre');
  if (!hero || !sig || !viaje || !trazo || !solida || !contornos || !violeta || !nombre) return null;
  return {
    sig,
    viaje,
    trazo,
    solida,
    contornos,
    violeta,
    nombre,
    mensaje: Array.from(splash!.querySelectorAll<HTMLElement>('.splash-mensaje > span')),
    texto: Array.from(hero.querySelectorAll<HTMLElement>('.hero-text > *')),
    eyebrow: hero.querySelector<HTMLElement>('.hero-eyebrow'),
  };
}

/**
 * Geometría, medida con la firma en su lugar del Inicio (sin transform):
 * dónde se ve la S (.sig-trazo) y el centro de la firma, que es el origen
 * de la escala de .sig-viaje. .sig está estirada a lo ancho (scale 1.08 1),
 * así que el desplazamiento horizontal se divide por ese estiramiento.
 */
interface Medidas {
  ancho: number;
  alto: number;
  s: DOMRect;
  ox: number;
  oy: number;
  estiramiento: number;
}

export function medir(p: Pick<Piezas, 'sig' | 'viaje' | 'trazo'>): Medidas {
  const anterior = p.viaje.style.transform;
  p.viaje.style.transform = 'none';
  const caja = p.sig.getBoundingClientRect();
  const s = p.trazo.getBoundingClientRect();
  p.viaje.style.transform = anterior;
  const estiramiento = parseFloat(getComputedStyle(p.sig).scale) || 1;
  return {
    ancho: window.innerWidth,
    alto: window.innerHeight,
    s,
    ox: caja.left + caja.width / 2,
    oy: caja.top + caja.height / 2,
    estiramiento,
  };
}

/** Pose de la firma: centro de la S en (cx, cy) px y alto de la S h px. */
interface Pose {
  transform: string;
  cx: number;
  cy: number;
  alto: number;
}

export function pose(m: Medidas, cx: number, cy: number, alto: number): Pose {
  const k = alto / m.s.height;
  const px = m.s.left + m.s.width / 2;
  const py = m.s.top + m.s.height / 2;
  const tx = (cx - m.ox - k * (px - m.ox)) / m.estiramiento;
  const ty = cy - m.oy - k * (py - m.oy);
  return { transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${k.toFixed(4)})`, cx, cy, alto };
}

/** Apertura: S grande y centrada, sin pasarse del ancho en celular. */
export function poseApertura(m: Medidas): Pose {
  const proporcion = m.s.height / m.s.width;
  const alto = Math.min(config.firmaAlto * m.alto, config.firmaAnchoMax * m.ancho * proporcion);
  const cy = Math.max(APERTURA.cy * m.alto, 0.08 * m.alto + alto / 2);
  return pose(m, APERTURA.cx * m.ancho, cy, alto);
}

/** Inicio: la firma en su lugar (sin transform). */
function poseInicio(m: Medidas): Pose {
  return { transform: 'none', cx: m.s.left + m.s.width / 2, cy: m.s.top + m.s.height / 2, alto: m.s.height };
}

function poseBienvenida(m: Medidas): Pose {
  return pose(m, BIENVENIDA.cx * m.ancho, BIENVENIDA.cy * m.alto, BIENVENIDA.alto * m.alto);
}

/** Curva cubic-bezier (la de config.curva) para calcular en qué momento pasa algo. */
export function curva(def: string) {
  const n = /cubic-bezier\(([^)]*)\)/.exec(def)?.[1].split(',').map(Number);
  const [x1, y1, x2, y2] = n && n.length === 4 && n.every(Number.isFinite) ? n : [0.22, 1, 0.36, 1];
  const b = (t: number, a1: number, a2: number) => 3 * a1 * t * (1 - t) ** 2 + 3 * a2 * t * t * (1 - t) + t ** 3;
  /** Fracción del tiempo en que la curva alcanza el avance y (0–1). */
  return (y: number) => {
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 30; i++) {
      const t = (lo + hi) / 2;
      if (b(t, y1, y2) < y) lo = t;
      else hi = t;
    }
    return b((lo + hi) / 2, x1, x2);
  };
}

/**
 * Corre la secuencia. Devuelve una función que la corta. `fin` se llama al
 * terminar la última etapa.
 */
function secuencia(p: Piezas, etapas: SplashEtapa[], fin: () => void) {
  const animaciones: Animation[] = [];
  const timers: number[] = [];
  const easing = config.curva;
  const sigOpacidad = getComputedStyle(p.sig).getPropertyValue('--sig-opacity').trim() || '1';
  const m = medir(p);

  const anim = (el: Element, frames: Keyframe[], opciones: KeyframeAnimationOptions) => {
    const a = el.animate(frames, { easing, fill: 'both', ...opciones });
    animaciones.push(a);
    return a;
  };

  // Estado actual (lo que cada etapa toma como punto de partida).
  let firma = poseApertura(m);
  let cuadradoVisible = true;
  /** Escala del violeta al cerrarse en cuadrado (1, 1 = pantalla completa). */
  let cuadro = { sx: 1, sy: 1 };
  let mensajeVisible = false;

  // Apertura: la firma sólida, grande y centrada; el violeta, con su origen
  // en el centro de la S (para que el cuadrado se cierre sobre ella).
  p.viaje.style.transform = firma.transform;
  p.violeta.style.setProperty('--cx', `${firma.cx.toFixed(1)}px`);
  p.violeta.style.setProperty('--cy', `${firma.cy.toFixed(1)}px`);

  const etapa: Record<SplashEtapa['tipo'], (e: SplashEtapa) => number> = {
    apertura: (e) => e.ms,
    pausa: (e) => e.ms,

    cierre: (e) => {
      const lado = config.cuadrado * firma.alto;
      cuadro = { sx: lado / m.ancho, sy: lado / m.alto };
      const { sy } = cuadro;
      anim(p.violeta, [{ transform: 'none' }, { transform: `scale(${cuadro.sx.toFixed(5)}, ${sy.toFixed(5)})` }], {
        duration: e.ms,
      });
      // El nombre pasa a violeta cuando el borde del violeta (que baja
      // desde arriba) llega a él: así queda claro sobre oscuro.
      const r = p.nombre.getBoundingClientRect();
      const avance = Math.min(1, r.bottom / firma.cy / (1 - sy));
      const llega = curva(easing)(avance) * e.ms;
      anim(
        p.nombre,
        [{ color: config.fondo }, { color: getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim() || '#907ae8' }],
        { duration: config.nombreMs, delay: Math.max(0, llega - config.nombreMs / 2), easing: 'linear' },
      );
      return e.ms;
    },

    bienvenida: (e) => {
      const destino = poseBienvenida(m);
      fundirCuadrado(destino, e.ms);
      anim(p.viaje, [{ transform: firma.transform }, { transform: destino.transform }], { duration: e.ms });
      firma = destino;
      p.mensaje.forEach((linea, i) =>
        anim(linea, [{ opacity: 0, transform: 'translateX(32px)' }, { opacity: 1, transform: 'none' }], {
          duration: config.textoMs,
          delay: e.ms * 0.45 + i * config.cascadaMs,
        }),
      );
      mensajeVisible = p.mensaje.length > 0;
      return e.ms;
    },

    inicio: (e) => {
      const entrada = e.tipo === 'inicio' ? e.entrada : 'izquierda';
      document.documentElement.dataset.splash = 'inicio'; // el texto pasa por encima de la firma (index.css)
      const destino = poseInicio(m);
      fundirCuadrado(destino, e.ms);
      anim(p.viaje, [{ transform: firma.transform }, { transform: 'none' }], { duration: e.ms });
      firma = destino;
      if (mensajeVisible) {
        p.mensaje.forEach((linea) =>
          anim(linea, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(48px)' }], {
            duration: config.fundidoMs * 1.4,
            easing: 'ease-in',
          }),
        );
      }
      // El nombre del Inicio: si está en el mismo lugar que el de la
      // bienvenida (escritorio), lo reemplaza al terminar sin que se note;
      // si no (celular: abajo a la derecha), entra con el texto.
      const otroLugar = p.eyebrow && Math.abs(p.eyebrow.getBoundingClientRect().top - p.nombre.getBoundingClientRect().top) > 2;
      const entran = otroLugar && p.eyebrow ? [...p.texto, p.eyebrow] : p.texto;
      if (otroLugar) anim(p.nombre, [{ opacity: 1 }, { opacity: 0 }], { duration: config.fundidoMs });
      const desde = entrada === 'abajo' ? 'translateY(24px)' : 'translateX(-48px)';
      const inicioTexto = e.ms * 0.25;
      entran.forEach((el, i) =>
        anim(
          el,
          el === p.eyebrow
            ? [{ opacity: 0 }, { opacity: 1 }]
            : [
                { opacity: 0.01, transform: desde },
                { opacity: 1, transform: 'none' },
              ],
          { duration: config.textoMs, delay: inicioTexto + i * config.cascadaMs },
        ),
      );
      return Math.max(e.ms, inicioTexto + (entran.length - 1) * config.cascadaMs + config.textoMs);
    },
  };

  /**
   * El cuadrado y el relleno se desvanecen y aparecen los contornos, mientras
   * la firma va hacia `destino` en `ms`: el cuadrado la acompaña (mismo
   * movimiento y misma curva), así no queda fuera de la S.
   */
  function fundirCuadrado(destino: Pose, ms: number) {
    if (!cuadradoVisible) return;
    cuadradoVisible = false;
    const r = destino.alto / firma.alto;
    const dx = destino.cx - firma.cx;
    const dy = destino.cy - firma.cy;
    anim(
      p.violeta,
      [
        { transform: `scale(${cuadro.sx.toFixed(5)}, ${cuadro.sy.toFixed(5)})` },
        { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${(cuadro.sx * r).toFixed(5)}, ${(cuadro.sy * r).toFixed(5)})` },
      ],
      { duration: ms },
    );
    const opciones = { duration: config.fundidoMs, easing: 'linear' };
    anim(p.violeta, [{ opacity: 1 }, { opacity: 0 }], opciones);
    anim(p.solida, [{ opacity: 1 }, { opacity: 0 }], opciones);
    anim(p.contornos, [{ opacity: 0 }, { opacity: sigOpacidad }], opciones);
  }

  let i = 0;
  const siguiente = () => {
    const e = etapas[i++];
    if (!e) {
      fin();
      return;
    }
    timers.push(window.setTimeout(siguiente, etapa[e.tipo](e)));
  };
  siguiente();

  return () => {
    timers.forEach(clearTimeout);
    animaciones.forEach((a) => a.cancel());
    p.viaje.style.transform = '';
  };
}

export function useSplash(): SplashPhase {
  const [phase, setPhase] = useState<SplashPhase>(() => (pendiente ? 'run' : 'none'));

  // Sin bienvenida: la misma sonda de FPS, una vez, al ver el Inicio. Si el
  // equipo no llega, un nivel de efectos menos (src/lib/rendimiento.ts).
  useEffect(() => {
    if (phase !== 'none' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let vigente = true;
    const t = window.setTimeout(() => {
      sondaFps().then((fps) => {
        if (vigente && fps < FPS_MINIMO) bajarNivel();
      });
    }, 1000);
    return () => {
      vigente = false;
      window.clearTimeout(t);
    };
    // Solo al montar: después de la bienvenida ya se midió durante la entrada.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Antes del primer pintado de la firma: inert y la firma ya en su pose de
  // apertura (si no, se vería un cuadro en su lugar del Inicio).
  useLayoutEffect(() => {
    if (phase !== 'run') return;
    const p = piezas();
    if (!p) return;
    bloquearFoco(true);
    const m = medir(p);
    const a = poseApertura(m);
    p.viaje.style.transform = a.transform;
    p.violeta.style.setProperty('--cx', `${a.cx.toFixed(1)}px`);
    p.violeta.style.setProperty('--cy', `${a.cy.toFixed(1)}px`);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'run') return;
    const html = document.documentElement;
    const celular = window.matchMedia(config.celular);
    let cortar = () => {};

    const terminar = () => {
      if (!pendiente) return;
      pendiente = false;
      document.getElementById('splash')?.remove();
      delete html.dataset.splash;
      cortar();
      bloquearFoco(false);
      // El foco, al principio de la página.
      if (document.activeElement instanceof HTMLElement && document.activeElement !== document.body) {
        document.activeElement.blur();
      }
      setPhase('done');
    };
    const onKey = (event: KeyboardEvent) => {
      event.stopPropagation();
      terminar();
    };

    window.addEventListener('keydown', onKey, true);
    window.addEventListener('pointerdown', terminar, true);
    window.addEventListener('popstate', terminar);
    celular.addEventListener('change', terminar);

    const p = piezas();
    if (!p || html.dataset.motion === 'paused') {
      terminar();
    } else {
      html.dataset.splash = 'run';
      bloquearFoco(true);
      // La firma se arma en la página (imágenes SVG en data: URL, sin pedidos
      // de red): está lista con el primer pintado. Si la página tardó
      // demasiado en arrancar, directo al Inicio.
      if (performance.now() > config.limiteCargaMs + 1000) {
        terminar();
      } else {
        const etapas: SplashEtapa[] = celular.matches ? config.etapas.celular : config.etapas.escritorio;
        cortar = secuencia(p, etapas, terminar);
        // Sonda de FPS durante la entrada: si el equipo no llega, baja un
        // nivel de efectos y la secuencia termina ya, en el estado final.
        sondaFps().then((fps) => {
          if (pendiente && fps < FPS_MINIMO) {
            bajarNivel();
            terminar();
          }
        });
      }
    }
    // Tope: pase lo que pase, a config.topeMs de empezar la secuencia, el
    // Inicio queda en su estado final completo.
    const tope = window.setTimeout(terminar, config.topeMs);

    return () => {
      window.clearTimeout(tope);
      cortar();
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('pointerdown', terminar, true);
      window.removeEventListener('popstate', terminar);
      celular.removeEventListener('change', terminar);
    };
  }, [phase]);

  return phase;
}
