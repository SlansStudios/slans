import { useEffect, useState } from 'react';
import { splash as config } from '../config/site';
import { firmaCaja } from './firmaCaja';

/**
 * Pantalla de bienvenida (splash). El telón y su CSS mínimo están en
 * index.html y se ven desde el primer pintado; su script marca
 * <html data-splash="on"> solo si corresponde (primera carga de la sesión
 * por #/, sin "reducir movimiento" ni efectos en "bajo"; ver splash en
 * src/config/site.ts). Acá se maneja el resto:
 *
 * 1. 'wait': la firma quieta hasta completar splash.pausaMs desde la carga.
 *    Mientras corre, lo enfocable queda inert (bloquearFoco) y el scroll
 *    está bloqueado (index.html).
 * 2. 'expand': el fondo del telón se desvanece y su firma viaja y crece
 *    hasta el lugar exacto de la firma 3D del hero, que mientras tanto está
 *    oculta; el texto del hero nace desde el centro del telón
 *    (html[data-splash="expand"], CSS en index.html e index.css).
 *    La firma del telón está armada igual que la del hero (mismo relieve,
 *    colores, fundido y opacidad; ver index.html), pero en una sola SVG sin
 *    máscaras: animar la firma 3D del hero en este tramo costaba ~1,2 s de
 *    TBT en Lighthouse móvil, y una capa 3D por capa del relieve, hasta 3 s
 *    (medido).
 * 3. 'done': la firma 3D toma el lugar de la del telón (misma posición,
 *    tamaño, opacidad y aspecto: el cambio no se ve), se retira el telón del
 *    DOM y se quita inert. La del
 *    telón ya venía haciendo la flotación y el zoom de la firma desde que se
 *    abrió: la 3D los continúa en el mismo punto del ciclo (--splash-desfase),
 *    así no hay un momento quieto ni un arranque. El foco queda al principio.
 *
 * Cualquier tecla o clic lo saltea (la tecla no llega a otros atajos: Escape
 * no pausa la firma). Volver al Inicio dentro del sitio no lo repite.
 */

export type SplashPhase = 'none' | 'wait' | 'expand' | 'done';

/** Si la página tardó más que esto en cargar, no se espera: se retira el telón. */
const LIMITE_CARGA_MS = 2500;

let pendiente = typeof document !== 'undefined' && document.documentElement.dataset.splash === 'on';

/**
 * Mientras corre, lo enfocable de la página queda inert: Tab no llega al
 * Inicio. El resto del contenido (título, texto) sigue disponible para los
 * lectores de pantalla; el telón es aria-hidden.
 */
const ENFOCABLES = 'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])';

function bloquearFoco(bloquear: boolean) {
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

/** Momento (performance.now) en que empezó la apertura: fase del movimiento. */
let inicioApertura = 0;

/** Escala desde la que nace el Inicio (como el original de referencia). */
const NACE_DESDE = 0.28;

/**
 * La caja de la firma del telón pasa a medir lo que la del hero y se dibuja
 * reducida 1/base (ver .splash-mueve en index.html): así su relieve y su
 * perspectiva son los del hero en píxeles reales (--l: lado, --p: perspectiva). El script que
 * sigue al telón en index.html hace esta cuenta antes del primer pintado;
 * acá se repite con la firma ya dibujada. Devuelve la escala final (k).
 */
function ajustarFirma(mueve: HTMLElement, sig: HTMLElement) {
  const lienzo = mueve.getBoundingClientRect().height;
  const lado = sig.getBoundingClientRect().height;
  if (!(lienzo > 0 && lado > 0)) return 0;
  const k = lado / lienzo;
  mueve.style.setProperty('--base', k.toFixed(4));
  mueve.style.setProperty('--l', lado.toFixed(1));
  // Reflejo de la cara: 0,7 px en la firma del hero (drop-shadow de .sig-face),
  // expresado en unidades del lienzo del SVG (440); ver .splash-brillo.
  mueve.style.setProperty('--brillo', `${((0.7 * 440) / lado).toFixed(3)}px`);
  // Perspectiva de la escena del hero, en px sin unidad (la usa el relieve).
  const perspectiva = parseFloat(getComputedStyle(sig.querySelector('.sig-scene') ?? sig).perspective);
  if (Number.isFinite(perspectiva)) mueve.style.setProperty('--p', perspectiva.toFixed(1));
  return k;
}

function prepararApertura(hero: HTMLElement) {
  const mueve = document.querySelector<HTMLElement>('#splash .splash-mueve');
  if (!mueve) return;
  const sig = hero.querySelector<HTMLElement>('.sig');
  const k = sig ? ajustarFirma(mueve, sig) : 0;
  const lienzo = mueve.getBoundingClientRect();
  const cx = lienzo.left + lienzo.width * firmaCaja.cx;
  const cy = lienzo.top + lienzo.height * firmaCaja.cy;

  // El texto nace desde el centro de la firma del telón.
  const content = hero.querySelector<HTMLElement>('.hero-content');
  if (content) {
    const r = content.getBoundingClientRect();
    content.style.setProperty('--nace-x', `${(cx - r.left).toFixed(1)}px`);
    content.style.setProperty('--nace-y', `${(cy - r.top).toFixed(1)}px`);
    content.style.setProperty('--nace-desde', String(NACE_DESDE));
  }

  // La firma del telón se convierte en la del hero: viaja hasta su centro y
  // crece hasta su tamaño. Su opacidad ya es la del hero (--sig-opacity) y se
  // mantiene. Sin firma que medir, se expande y se desvanece (valores por
  // defecto del CSS).
  if (!sig || !k) return;
  const s = sig.getBoundingClientRect();
  mueve.style.setProperty('--hacia-x', `${(s.left + s.width * firmaCaja.cx - cx).toFixed(1)}px`);
  mueve.style.setProperty('--hacia-y', `${(s.top + s.height * firmaCaja.cy - cy).toFixed(1)}px`);
  mueve.style.setProperty('--hacia-escala', k.toFixed(4));
  mueve.style.setProperty('--hacia-opacidad', getComputedStyle(sig).opacity);
}

export function useSplash(): SplashPhase {
  const [phase, setPhase] = useState<SplashPhase>(() => (pendiente ? 'wait' : 'none'));

  useEffect(() => {
    if (phase !== 'wait' && phase !== 'expand') return;
    const html = document.documentElement;
    const timers: number[] = [];

    const terminar = () => {
      if (!pendiente) return;
      pendiente = false;
      // La firma 3D continúa el movimiento en el punto del ciclo en que lo dejó
      // la del telón (que lo empezó al abrirse), sin arrancar de cero.
      const sig = document.querySelector<HTMLElement>('#inicio .sig');
      if (sig && inicioApertura) {
        sig.style.setProperty('--splash-desfase', `${-Math.round(performance.now() - inicioApertura)}ms`);
      }
      document.getElementById('splash')?.remove();
      delete html.dataset.splash;
      bloquearFoco(false);
      setPhase('done');
    };
    const onKey = (event: KeyboardEvent) => {
      event.stopPropagation();
      terminar();
    };

    window.addEventListener('keydown', onKey, true);
    window.addEventListener('pointerdown', terminar, true);
    window.addEventListener('hashchange', terminar);

    if (phase === 'wait') {
      bloquearFoco(true);
      const mueve = document.querySelector<HTMLElement>('#splash .splash-mueve');
      const sig = document.querySelector<HTMLElement>('#inicio .sig');
      if (mueve && sig) ajustarFirma(mueve, sig);
      const transcurrido = performance.now();
      if (!document.getElementById('splash') || transcurrido > LIMITE_CARGA_MS) {
        terminar();
      } else {
        timers.push(
          window.setTimeout(
            () => {
              const hero = document.getElementById('inicio');
              if (hero) prepararApertura(hero);
              inicioApertura = performance.now();
              html.dataset.splash = 'expand';
              setPhase('expand');
            },
            Math.max(0, config.pausaMs - transcurrido),
          ),
        );
      }
    } else {
      timers.push(window.setTimeout(terminar, config.expansionMs + 50));
    }

    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('pointerdown', terminar, true);
      window.removeEventListener('hashchange', terminar);
    };
  }, [phase]);

  return phase;
}
