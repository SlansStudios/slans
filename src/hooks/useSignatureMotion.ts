import { useCallback, useEffect, useState, type RefObject } from 'react';

const REDUCED = '(prefers-reduced-motion: reduce)';

/**
 * Estado del movimiento de la firma 3D del hero (adaptado de useHeroMotion).
 * - Pausa de la persona: botón "Pausar animación" o Escape. No se guarda en
 *   el navegador (la política de privacidad dice que no usamos localStorage):
 *   dura hasta recargar.
 * - `still`: pose fija del CSS, sin movimiento ni parallax. Pasa con
 *   prefers-reduced-motion o con el interruptor de efectos en "bajo"
 *   (html[data-fx="bajo"], ver effects.intensity en site.ts).
 * - Pausa automática con el hero fuera de pantalla o la pestaña oculta.
 */
export function useSignatureMotion(rootRef: RefObject<HTMLElement | null>) {
  const [userPaused, setUserPaused] = useState(false);
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia(REDUCED).matches);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(() => typeof document === 'undefined' || !document.hidden);
  const fxOff = typeof document !== 'undefined' && document.documentElement.dataset.fx === 'bajo';

  const still = reduced || fxOff;
  const running = !still && !userPaused && inView && pageVisible;

  const toggle = useCallback(() => setUserPaused((prev) => !prev), []);

  // "Reducir movimiento" puede cambiar con la página abierta.
  useEffect(() => {
    const mq = window.matchMedia(REDUCED);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Escape pausa, salvo que esté cerrando el modal o el menú móvil.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (document.querySelector('dialog[open]')) return;
      if (document.querySelector('[aria-controls="menu-movil"][aria-expanded="true"]')) return;
      setUserPaused(true);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // Fuera de pantalla: pausada.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, [rootRef]);

  // Pestaña oculta: pausada.
  useEffect(() => {
    const onVis = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  return { userPaused, still, running, toggle };
}
