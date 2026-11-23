import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Estado del bucle de la órbita del hero.
 * - Pausa de la persona: clic, toque o teclado sobre la órbita (un <button>).
 *   No se guarda en el navegador: dura hasta recargar.
 * - Con prefers-reduced-motion arranca pausada; la persona puede reanudarla.
 * - Pausa automática con la pestaña oculta o la órbita fuera de pantalla.
 *   Al volver, sigue desde la misma posición (animation-play-state), pero
 *   solo si la persona no la había pausado.
 */
export function useOrbitMotion() {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [userPaused, setUserPaused] = useState<boolean>(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(() => typeof document === 'undefined' || !document.hidden);

  // Fuera de pantalla: pausada.
  useEffect(() => {
    const el = buttonRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Pestaña oculta: pausada.
  useEffect(() => {
    const onVis = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const toggle = useCallback(() => setUserPaused((prev) => !prev), []);

  return { buttonRef, userPaused, running: !userPaused && inView && pageVisible, toggle };
}
