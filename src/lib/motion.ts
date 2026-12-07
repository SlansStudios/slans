import { useEffect, useState, useSyncExternalStore } from 'react';
import { useNivel } from './rendimiento';

/**
 * Estado ÚNICO del movimiento de toda la página.
 *
 * - `paused`: la persona pausó (botón "Pausar animación" o Escape). Vale
 *   para todo lo que se mueve en bucle: la firma del hero, la órbita de
 *   contacto y los resplandores de fondo. No se guarda en el navegador (la
 *   política de privacidad dice que no usamos localStorage): dura hasta
 *   recargar.
 * - Se refleja en <html data-motion="paused">, que es lo que lee el CSS
 *   (animation-play-state) para pausar sin JavaScript por sección.
 * - `still` (quieto y completo) no es una pausa: lo deciden el sistema
 *   (prefers-reduced-motion) o el nivel de efectos "bajo"
 *   (html[data-fx="bajo"], ver src/lib/rendimiento.ts).
 */

const REDUCED = '(prefers-reduced-motion: reduce)';

let paused = false;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setMotionPaused(value: boolean) {
  if (value === paused) return;
  paused = value;
  if (value) document.documentElement.dataset.motion = 'paused';
  else delete document.documentElement.dataset.motion;
  listeners.forEach((listener) => listener());
}

export function toggleMotion() {
  setMotionPaused(!paused);
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia(REDUCED).matches);
  // "Reducir movimiento" puede cambiar con la página abierta.
  useEffect(() => {
    const mq = window.matchMedia(REDUCED);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

/** Lee el estado global. Lo usan el hero y la sección de contacto. */
export function useMotion() {
  const userPaused = useSyncExternalStore(subscribe, () => paused, () => false);
  const reduced = useReducedMotion();
  const fxOff = useNivel() === 'bajo'; // nivel "bajo" (src/lib/rendimiento.ts): quieta
  return { userPaused, still: reduced || fxOff, toggle: toggleMotion };
}

/**
 * Escape pausa toda la página, salvo que esté cerrando el modal o el menú
 * móvil. Se instala una sola vez (App).
 */
export function useMotionEscape() {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (document.querySelector('dialog[open]')) return;
      if (document.querySelector('[aria-controls="menu-movil"][aria-expanded="true"]')) return;
      setMotionPaused(true);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
}
