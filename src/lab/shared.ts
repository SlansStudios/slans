import { useEffect, useState } from 'react';

/**
 * Las vistas del Lab se descargan aparte (React.lazy): cuando el router
 * quiere enfocar su título, todavía no existe. Al montarse, si se llegó
 * navegando (no en la carga inicial) y el foco quedó perdido en <body>,
 * lo pasamos al título principal.
 */
export function useFocusHeading(id: string, enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const active = document.activeElement;
    if (active && active !== document.body) return;
    const el = document.getElementById(id);
    if (!el) return;
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  }, [id, enabled]);
}

const REDUCED = '(prefers-reduced-motion: reduce)';

/** true si la persona pidió movimiento reducido (se actualiza en vivo). */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia(REDUCED).matches);
  useEffect(() => {
    const mq = window.matchMedia(REDUCED);
    const update = () => setReduced(mq.matches);
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return reduced;
}

export interface ViewProps {
  /** Se llegó navegando dentro del sitio: el foco pasa al título. */
  focusOnMount: boolean;
}
