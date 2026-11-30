import { useEffect, useState, type RefObject } from 'react';
import { useMotion } from '../lib/motion';

/**
 * Movimiento de la firma 3D del hero (bucle en JavaScript).
 * - Pausa de la persona y pose fija (`still`): estado global de la página,
 *   ver src/lib/motion.ts. Pausar acá pausa también la sección de contacto.
 * - Además se pausa sola con el hero fuera de pantalla o la pestaña oculta.
 */
export function useSignatureMotion(rootRef: RefObject<HTMLElement | null>) {
  const { userPaused, still, toggle } = useMotion();
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(() => typeof document === 'undefined' || !document.hidden);

  const running = !still && !userPaused && inView && pageVisible;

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
