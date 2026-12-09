import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { views } from '../config/site';

/**
 * Ruteo por hash, sin librerías. Vistas:
 * - Inicio  →  #/          (solo el banner)
 * - Sitio   →  #/sitio     (Quiénes somos, Proyectos, Servicios, Proceso, Preguntas, Contacto)
 *              #/sitio/<id> lleva directo a una sección (o a cualquier id de la vista),
 *              p. ej. #/sitio/proyectos.
 * - Lab     →  #/lab                  (bocetos de diseño, src/lab/LabPage.tsx)
 *              #/lab/scroll-lateral   (boceto: portfolio de scroll lateral)
 *              #/lab/coffee           (boceto: tienda Slans Coffee)
 *   Las tres se cargan aparte (React.lazy en App.tsx): no pesan en el sitio.
 *
 * Como cada cambio es una entrada del historial, funcionan Atrás/Adelante,
 * los enlaces directos y la recarga. Los enlaces viejos (#servicios,
 * /#contacto, #inicio) se reescriben solos a la ruta nueva.
 *
 * Accesibilidad al cambiar de vista: cambia el <title>, el foco pasa al
 * encabezado principal de la vista nueva y, al volver con Atrás/Adelante, se
 * restauran el scroll y el foco que había en esa entrada (con un aviso en
 * la región #anuncio-vista).
 */

export type View = 'inicio' | 'sitio' | 'lab' | 'lab-scroll' | 'lab-coffee' | 'lab-luz'; // TEMPORAL: 'lab-luz'

export const inicioHref = '#/';
export const sitioHref = (section?: string) => (section ? `#/sitio/${section}` : '#/sitio');
export const labHref = '#/lab';

/** Rutas de los bocetos del Lab (después de #/lab/). */
const labSketches: Record<string, View> = {
  'scroll-lateral': 'lab-scroll',
  coffee: 'lab-coffee',
  // TEMPORAL: vista de desarrollo de la pieza 6 (src/lab/FirmaDeLuz.tsx). No existe en producción.
  ...(import.meta.env.DEV ? { 'firma-de-luz': 'lab-luz' as const } : {}),
};

/**
 * URL completa (carpeta de publicación + hash) para abrir una ruta en una
 * pestaña nueva: funciona en tu compu ('/') y en GitHub Pages ('/slans/').
 * Ej.: pageHref('#/lab/coffee') → '/slans/#/lab/coffee'.
 */
export const pageHref = (hash: string) => `${import.meta.env.BASE_URL}${hash}`;

/** Encabezado principal de cada vista (recibe el foco al llegar). */
const mainHeading: Record<View, string> = {
  inicio: 'hero-title',
  sitio: 'quienes-somos-title',
  lab: 'lab-title',
  'lab-scroll': 'scroll-title',
  'lab-coffee': 'coffee-title',
  'lab-luz': 'luz-title', // TEMPORAL
};
/** Lo que se anuncia al volver a una vista con Atrás/Adelante. */
const viewName: Record<View, string> = {
  inicio: 'Inicio',
  sitio: 'Quiénes somos y servicios',
  lab: 'Slans Lab',
  'lab-scroll': 'Boceto: portfolio de scroll lateral',
  'lab-coffee': 'Boceto: Slans Coffee',
  'lab-luz': 'Firma de luz (temporal)', // TEMPORAL
};

export interface Route {
  view: View;
  section: string | null;
  /** Identifica la entrada del historial (guardada en history.state). */
  key: string;
  /** La entrada ya existía: se llegó con Atrás/Adelante o recargando. */
  restoring: boolean;
  /** Vista anterior (undefined en la carga inicial). */
  from?: View;
  /** Cambia en cada navegación, incluso al repetir el mismo enlace. */
  seq: number;
}

type Parsed = { view: View; section: string | null };

function parse(hash: string): Parsed | string {
  const h = hash.replace(/^#/, '');
  if (h === '' || h === '/') return { view: 'inicio', section: null };
  if (h === 'inicio') return inicioHref;
  const m = /^\/sitio(?:\/([\w-]+))?\/?$/.exec(h);
  if (m) return { view: 'sitio', section: m[1] ?? null };
  const lab = /^\/lab(?:\/([\w-]+))?\/?$/.exec(h);
  if (lab) {
    if (!lab[1]) return { view: 'lab', section: null };
    return Object.hasOwn(labSketches, lab[1]) ? { view: labSketches[lab[1]], section: null } : labHref;
  }
  // Enlace viejo a una sección (#servicios): ahora vive en el sitio.
  if (/^[\w-]+$/.test(h)) return sitioHref(h);
  return inicioHref;
}

const newKey = () => Math.random().toString(36).slice(2, 10);

function readLocation(seq: number, from?: View): Route {
  let parsed = parse(location.hash);
  if (typeof parsed === 'string') {
    history.replaceState(history.state, '', parsed);
    parsed = parse(parsed) as Parsed;
  }
  const saved = (history.state as { k?: string } | null)?.k;
  const key = saved ?? newKey();
  if (!saved) history.replaceState({ ...(history.state ?? {}), k: key }, '');
  return { ...parsed, key, restoring: Boolean(saved), from, seq };
}

// Memoria por entrada del historial (solo mientras la pestaña está abierta).
const scrollMemo = new Map<string, number>();
const focusMemo = new Map<string, { id?: string; href?: string }>();

function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Enfoca un elemento aunque no sea interactivo (encabezados, secciones). */
function focusEl(el: HTMLElement) {
  if (el.tabIndex < 0 && !el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}

function focusHeading(view: View) {
  const el = document.getElementById(mainHeading[view]);
  if (el) focusEl(el);
}

function announce(text: string) {
  const region = document.getElementById('anuncio-vista');
  if (!region) return;
  // Vaciar y volver a escribir: así se anuncia aunque el texto se repita.
  region.textContent = '';
  window.setTimeout(() => (region.textContent = text), 60);
}

function goToSection(id: string, smooth: boolean, moveFocus: boolean) {
  const el = document.getElementById(id);
  if (!el) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    return false;
  }
  el.scrollIntoView({ behavior: smooth && !reducedMotion() ? 'smooth' : 'instant', block: 'start' });
  if (moveFocus) focusEl(el.querySelector<HTMLElement>('h1, h2, h3') ?? el);
  return true;
}

export function useViewRouter(): Route {
  const [route, setRoute] = useState<Route>(() => readLocation(0));
  const current = useRef(route);
  const handled = useRef(-1);

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

    // Antes de cambiar de entrada: guardar scroll y foco de la que se deja.
    const remember = () => {
      const k = current.current.key;
      scrollMemo.set(k, window.scrollY);
      const a = document.activeElement;
      if (a instanceof HTMLElement && a !== document.body) {
        focusMemo.set(k, a.id ? { id: a.id } : { href: a.getAttribute('href') ?? undefined });
      }
    };
    const onHash = () => {
      remember();
      setRoute((r) => readLocation(r.seq + 1, r.view));
    };
    // El mismo enlace dos veces no cambia el hash: igual tiene que llevar a la sección.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href^="#/"]');
      if (a && a.getAttribute('href') === location.hash) {
        e.preventDefault();
        setRoute((r) => ({ ...r, restoring: false, from: r.view, seq: r.seq + 1 }));
      }
    };
    window.addEventListener('hashchange', onHash);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('hashchange', onHash);
      document.removeEventListener('click', onClick);
    };
  }, []);

  // Después de pintar la vista nueva: título, scroll y foco.
  useLayoutEffect(() => {
    if (handled.current === route.seq) return;
    const initial = handled.current === -1;
    handled.current = route.seq;
    current.current = route;
    document.title = views[route.view].title;

    // Carga inicial: el foco queda donde lo pone el navegador.
    if (initial) {
      if (route.section) goToSection(route.section, false, false);
      return;
    }

    const viewChanged = route.from !== route.view;
    const savedY = route.restoring ? scrollMemo.get(route.key) : undefined;

    if (savedY !== undefined) {
      // Atrás/Adelante: misma posición y mismo elemento enfocado que antes.
      window.scrollTo({ top: savedY, behavior: 'instant' });
      const f = focusMemo.get(route.key);
      const el = f?.id
        ? document.getElementById(f.id)
        : f?.href
          ? document.querySelector<HTMLElement>(`a[href="${CSS.escape(f.href)}"]`)
          : null;
      if (el) el.focus({ preventScroll: true });
      else if (viewChanged) focusHeading(route.view);
      if (viewChanged) announce(viewName[route.view]);
      return;
    }

    if (route.section && goToSection(route.section, !viewChanged, true)) return;

    window.scrollTo({ top: 0, behavior: 'instant' });
    focusHeading(route.view);
  }, [route]);

  return route;
}
