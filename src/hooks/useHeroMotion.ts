import { useCallback, useEffect, useState, type RefObject } from 'react';

const STORAGE_KEY = 'sans-hero-motion';
/** Espera tras la carga antes de arrancar el movimiento (deja terminar la entrada del hero). */
const START_DELAY_MS = 900;

function readStored(): 'paused' | 'playing' | null {
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    return v === 'paused' || v === 'playing' ? v : null;
  } catch {
    return null; // modo privado o almacenamiento bloqueado
  }
}

/**
 * Controla el movimiento del visual del hero.
 * - Pausa de la persona (botón), recordada en este navegador.
 * - Con prefers-reduced-motion arranca pausado (salvo que la persona lo
 *   haya activado antes a propósito).
 * - Se pausa solo si el hero sale de pantalla o la pestaña queda oculta.
 * - Respuesta leve al puntero (parallax mínimo): solo con mouse, sin
 *   "reducir movimiento" y si --hero-parallax no es 0 (data-fx="bajo" lo apaga).
 */
export function useHeroMotion(rootRef: RefObject<HTMLElement | null>) {
  const [userPaused, setUserPaused] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const stored = readStored();
    if (stored) return stored === 'paused';
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(() => typeof document === 'undefined' || !document.hidden);
  // El movimiento continuo arranca recién cuando la página terminó de cargar
  // y el navegador está libre: así no compite con la carga (TBT).
  const [ready, setReady] = useState(false);

  const running = ready && !userPaused && inView && pageVisible;

  useEffect(() => {
    let timer = 0;
    let idle = 0;
    const start = () => {
      const go = () => (timer = window.setTimeout(() => setReady(true), START_DELAY_MS));
      if ('requestIdleCallback' in window) idle = window.requestIdleCallback(go, { timeout: 2000 });
      else go();
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      window.removeEventListener('load', start);
      window.clearTimeout(timer);
      if (idle && 'cancelIdleCallback' in window) window.cancelIdleCallback(idle);
    };
  }, []);

  /** Fija la pausa de la persona y la recuerda en este navegador. */
  const setPaused = useCallback((next: boolean | ((prev: boolean) => boolean)) => {
    setUserPaused((prev) => {
      const value = typeof next === 'function' ? next(prev) : next;
      try {
        window.localStorage.setItem(STORAGE_KEY, value ? 'paused' : 'playing');
      } catch {
        /* sin almacenamiento: la elección dura hasta recargar */
      }
      return value;
    });
  }, []);

  const toggle = useCallback(() => setPaused((prev) => !prev), [setPaused]);

  // Escape pausa la animación, salvo que esté cerrando el modal o el menú
  // móvil (esos usos de Escape tienen prioridad).
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (document.querySelector('dialog[open]')) return;
      if (document.querySelector('[aria-controls="menu-movil"][aria-expanded="true"]')) return;
      setPaused(true);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [setPaused]);

  // Fuera de pantalla: pausado.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, [rootRef]);

  // Pestaña oculta: pausado.
  useEffect(() => {
    const onVis = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Respuesta al puntero: solo mouse, sin movimiento reducido y mientras corre.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || !running) return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!fine.matches || reduced.matches) return;
    // Interruptor de efectos: con --hero-parallax en 0 (nivel "bajo") no hay respuesta al puntero.
    if (!parseFloat(getComputedStyle(el).getPropertyValue('--hero-parallax'))) return;

    const section = el.closest('section') ?? el;
    let frame = 0;
    let nx = 0;
    let ny = 0;
    const apply = () => {
      frame = 0;
      el.style.setProperty('--hv-px', `calc(var(--hero-parallax) * ${nx.toFixed(3)})`);
      el.style.setProperty('--hv-py', `calc(var(--hero-parallax) * ${ny.toFixed(3)})`);
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      // -1..1 según la distancia del puntero al centro del visual
      nx = Math.max(-1, Math.min(1, (event.clientX - (r.left + r.width / 2)) / (r.width / 2)));
      ny = Math.max(-1, Math.min(1, (event.clientY - (r.top + r.height / 2)) / (r.height / 2)));
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      nx = 0;
      ny = 0;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    section.addEventListener('pointermove', onMove as EventListener, { passive: true });
    section.addEventListener('pointerleave', onLeave);
    return () => {
      section.removeEventListener('pointermove', onMove as EventListener);
      section.removeEventListener('pointerleave', onLeave);
      if (frame) cancelAnimationFrame(frame);
      el.style.removeProperty('--hv-px');
      el.style.removeProperty('--hv-py');
    };
  }, [rootRef, running]);

  return { userPaused, running, toggle };
}
