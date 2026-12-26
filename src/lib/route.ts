import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BASE, views } from '../config/site';

/**
 * Ruteo con rutas limpias (History API), sin librerías. Vistas:
 * - Inicio  →  /          (solo el banner)
 * - Sitio   →  /sitio     (Quiénes somos, Proyectos, Servicios, Proceso, Preguntas, Contacto)
 *              /sitio/<id> lleva directo a una sección (o a cualquier id de la vista),
 *              p. ej. /sitio/proyectos.
 * - Lab     →  /lab                  (bocetos de diseño, src/lab/LabPage.tsx)
 *              /lab/scroll-lateral   (boceto: portfolio de scroll lateral)
 *   Se cargan aparte (React.lazy en App.tsx): no pesan en el sitio.
 * La Política (/privacidad/) es otra página, fuera de este ruteo.
 *
 * Los enlaces son <a href> comunes: un clic normal cambia de vista con
 * history.pushState; con Ctrl, rueda, etc. los abre el navegador. El servidor
 * tiene que devolver index.html en cualquier ruta (public/_redirects).
 * Funcionan Atrás/Adelante, los enlaces directos y la recarga. Los enlaces
 * viejos con hash (/#/sitio, /#contacto, #inicio) y las rutas que no existen
 * se reescriben solos a la ruta limpia.
 *
 * Accesibilidad al cambiar de vista: cambia el <title>, el foco pasa al
 * encabezado principal de la vista nueva y, al volver con Atrás/Adelante, se
 * restauran el scroll y el foco que había en esa entrada (con un aviso en
 * la región #anuncio-vista).
 */

export type View = 'inicio' | 'sitio' | 'lab' | 'lab-scroll' | 'lab-luz'; // TEMPORAL: 'lab-luz'

export const inicioHref = BASE;
export const sitioHref = (section?: string) => `${BASE}sitio${section ? `/${section}` : ''}`;
export const labHref = `${BASE}lab`;

/** Rutas de los bocetos del Lab (después de /lab/). */
const labSketches: Record<string, View> = {
  'scroll-lateral': 'lab-scroll',
  // TEMPORAL: vista de desarrollo de la pieza 6 (src/lab/FirmaDeLuz.tsx). No existe en producción.
  ...(import.meta.env.DEV ? { 'firma-de-luz': 'lab-luz' as const } : {}),
};

/** Encabezado principal de cada vista (recibe el foco al llegar). */
const mainHeading: Record<View, string> = {
  inicio: 'hero-title',
  sitio: 'quienes-somos-title',
  lab: 'lab-title',
  'lab-scroll': 'scroll-title',
  'lab-luz': 'luz-title', // TEMPORAL
};
/** Lo que se anuncia al volver a una vista con Atrás/Adelante. */
const viewName: Record<View, string> = {
  inicio: 'Inicio',
  sitio: 'Quiénes somos y servicios',
  lab: 'Slans Lab',
  'lab-scroll': 'Boceto: portfolio de scroll lateral',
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
  /** Llegó con la transición del logo: sin el fundido de vista. */
  porLogo?: boolean;
}

/** href: la ruta limpia (con la carpeta de publicación). */
type Parsed = { view: View; section: string | null; href: string };

const inicio: Parsed = { view: 'inicio', section: null, href: inicioHref };
const sitio = (section: string | null): Parsed => ({ view: 'sitio', section, href: sitioHref(section ?? undefined) });

/** Vista de una ruta sin la carpeta de publicación ('sitio/proyectos'), o null si no existe. */
function parsePath(path: string): Parsed | null {
  const [page, sub, ...rest] = path.replace(/^\/+|\/+$/g, '').split('/');
  if (rest.length > 0) return null;
  if (!sub && (page === '' || page === 'index.html')) return inicio;
  if (page === 'sitio' && (!sub || /^[\w-]+$/.test(sub))) return sitio(sub ?? null);
  if (page === 'lab') {
    if (sub && Object.hasOwn(labSketches, sub)) return { view: labSketches[sub], section: null, href: `${labHref}/${sub}` };
    return { view: 'lab', section: null, href: labHref };
  }
  return null;
}

/** Ruta de una URL sin la carpeta de publicación. */
const withoutBase = (pathname: string) => (pathname.startsWith(BASE) ? pathname.slice(BASE.length) : '');

function parseLocation(): Parsed {
  const hash = location.hash.slice(1);
  // Enlace viejo con hash (/#/sitio/proyectos).
  if (hash.startsWith('/')) return parsePath(hash) ?? inicio;
  const parsed = parsePath(withoutBase(location.pathname)) ?? inicio;
  // Ancla a una sección (/#contacto, /sitio#contacto): vive en el sitio.
  if (/^[\w-]+$/.test(hash) && (parsed.view === 'inicio' || parsed.view === 'sitio')) {
    return hash === 'inicio' ? inicio : sitio(hash);
  }
  return parsed;
}

const newKey = () => Math.random().toString(36).slice(2, 10);

function readLocation(seq: number, from?: View): Route {
  const { href, ...parsed } = parseLocation();
  // Ruta limpia, sin perder los parámetros (?utm_source=…).
  if (location.pathname + location.hash !== href) history.replaceState(history.state, '', href + location.search);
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

/** Cuadro pendiente de goToSection: una navegación nueva lo cancela, para que no la pise. */
let reubicacion = 0;

function goToSection(id: string, smooth: boolean, moveFocus: boolean) {
  const el = document.getElementById(id);
  if (!el) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    return false;
  }
  const behavior = smooth && !reducedMotion() ? 'smooth' : 'instant';
  const html = document.documentElement;
  if (behavior === 'smooth' && !html.hasAttribute('data-altos-reales')) {
    // Con el alto estimado de content-visibility, las secciones cambian de alto
    // a mitad de camino y el scroll termina en otra. Desde acá miden su alto
    // real (index.css), y el scroll arranca cuando la página ya se acomodó.
    html.setAttribute('data-altos-reales', '');
    reubicacion = requestAnimationFrame(() => {
      reubicacion = requestAnimationFrame(() => el.scrollIntoView({ behavior, block: 'start' }));
    });
  } else {
    el.scrollIntoView({ behavior, block: 'start' });
  }
  if (behavior === 'instant') {
    // Las secciones de arriba toman su alto real recién al dibujarse
    // (content-visibility) y corren la página: se reubica en los cuadros siguientes.
    let frames = 10;
    const settle = () => {
      if (!el.isConnected) return;
      el.scrollIntoView({ behavior: 'instant', block: 'start' });
      if (--frames > 0) reubicacion = requestAnimationFrame(settle);
    };
    reubicacion = requestAnimationFrame(settle);
  }
  if (moveFocus) focusEl(el.querySelector<HTMLElement>('h1, h2, h3') ?? el);
  return true;
}

/** Dirección canónica y Open Graph de la vista (la sección no cuenta: es la misma página). */
function updateMeta(route: Route) {
  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) return;
  const path = withoutBase(route.view === 'sitio' ? sitioHref() : location.pathname);
  canonical.href = new URL(`/${path}`, canonical.href).href;
  document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonical.href);
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', views[route.view].title);
}

/** Ruta interna a la que lleva un clic, o null si lo resuelve el navegador (otra página, PDF, pestaña nueva, ancla). */
function internalHref(e: MouseEvent): string | null {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
  const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href]');
  if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return null;
  if (a.origin !== location.origin || a.hash || !a.pathname.startsWith(BASE)) return null;
  return parsePath(withoutBase(a.pathname))?.href ?? null;
}

/**
 * Transición del logo hacia el Inicio (LogoTransition.tsx). Recibe el enlace
 * y la función que cambia de vista; devuelve false si no corresponde animar.
 */
type LogoTransition = (logo: HTMLElement, navegar: () => void) => boolean;
let logoTransition: LogoTransition | null = null;
export function setLogoTransition(fn: LogoTransition | null) {
  logoTransition = fn;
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
    // Atrás/Adelante, o un hash escrito a mano en la barra de direcciones.
    const onPop = () => {
      remember();
      setRoute((r) => readLocation(r.seq + 1, r.view));
    };
    const onClick = (e: MouseEvent) => {
      const href = internalHref(e);
      if (!href) return;
      e.preventDefault();
      // El logo, fuera del Inicio: cambia de vista con el violeta cubriendo la pantalla.
      const logo = (e.target as Element).closest<HTMLElement>('a[data-logo]');
      if (logo && href === inicioHref && current.current.view !== 'inicio') {
        const navegar = () => {
          remember();
          history.pushState(null, '', href);
          setRoute((r) => ({ ...readLocation(r.seq + 1, r.view), porLogo: true }));
        };
        if (logoTransition?.(logo, navegar)) return;
      }
      // En otra tarea: primero terminan los onClick de React (cerrar el menú o
      // una ventana, que devuelve el scroll) y después cambia la vista.
      window.setTimeout(() => {
        // El mismo enlace dos veces no suma al historial: igual lleva a la sección.
        if (href === location.pathname) {
          setRoute((r) => ({ ...r, restoring: false, from: r.view, seq: r.seq + 1 }));
          return;
        }
        remember();
        history.pushState(null, '', href);
        setRoute((r) => readLocation(r.seq + 1, r.view));
      });
    };
    window.addEventListener('popstate', onPop);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('popstate', onPop);
      document.removeEventListener('click', onClick);
    };
  }, []);

  // Después de pintar la vista nueva: título, scroll y foco.
  useLayoutEffect(() => {
    if (handled.current === route.seq) return;
    const initial = handled.current === -1;
    handled.current = route.seq;
    cancelAnimationFrame(reubicacion);
    current.current = route;
    document.title = views[route.view].title;
    updateMeta(route);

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
