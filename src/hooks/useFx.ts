import { useEffect } from 'react';

const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Inclinación de tarjetas [data-tilt] según la posición del mouse.
 * Un solo listener para toda la página; solo con mouse (no en táctiles),
 * sin "reducir movimiento" y si --fx-tilt es mayor que 0.
 * Escribe --fx-rx / --fx-ry en la tarjeta; el CSS (.fx-card) los aplica
 * con transform, que se resuelve en la GPU.
 */
export function useTilt() {
  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!fine.matches || prefersReduced()) return;
    const max = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fx-tilt')) || 0;
    if (max <= 0) return;

    let current: HTMLElement | null = null;
    let frame = 0;
    let px = 0;
    let py = 0;

    const reset = (el: HTMLElement | null) => {
      el?.style.removeProperty('--fx-rx');
      el?.style.removeProperty('--fx-ry');
    };
    const apply = () => {
      frame = 0;
      if (!current) return;
      const r = current.getBoundingClientRect();
      const nx = (px - r.left) / r.width - 0.5; // -0.5 … 0.5
      const ny = (py - r.top) / r.height - 0.5;
      current.style.setProperty('--fx-ry', `${(nx * 2 * max).toFixed(2)}deg`);
      current.style.setProperty('--fx-rx', `${(-ny * 2 * max).toFixed(2)}deg`);
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const card = (event.target as Element | null)?.closest<HTMLElement>('[data-tilt]') ?? null;
      if (card !== current) {
        reset(current);
        current = card;
      }
      if (!current) return;
      px = event.clientX;
      py = event.clientY;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onLeaveWindow = () => {
      reset(current);
      current = null;
    };

    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeaveWindow);
    return () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeaveWindow);
      if (frame) cancelAnimationFrame(frame);
      reset(current);
    };
  }, []);
}

/**
 * Marca con .is-inview las secciones [data-inview] mientras están en
 * pantalla: los resplandores de fondo solo se mueven en ese caso.
 */
export function useInViewClass() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-inview]'));
    if (els.length === 0 || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle('is-inview', e.isIntersecting)),
      { rootMargin: '0px', threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    // Pestaña oculta: el navegador ya frena las animaciones CSS; además las pausamos.
    const onVis = () => {
      if (document.hidden) els.forEach((el) => el.classList.remove('is-inview'));
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);
}
