import { useEffect } from 'react';

/**
 * Marca con .is-inview las secciones [data-inview] mientras están en
 * pantalla: los resplandores de fondo y la órbita de contacto solo se
 * mueven en ese caso (y nunca con html[data-motion="paused"]).
 */
export function useInViewClass(key?: string) {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-inview]'));
    if (els.length === 0 || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle('is-inview', e.isIntersecting)),
      { rootMargin: '0px', threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    // Pestaña oculta: el navegador ya frena las animaciones CSS; además las
    // pausamos. Al volver, observar de nuevo recalcula qué está en pantalla.
    const onVis = () => {
      if (document.hidden) {
        els.forEach((el) => el.classList.remove('is-inview'));
      } else {
        io.disconnect();
        els.forEach((el) => io.observe(el));
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [key]);
}
