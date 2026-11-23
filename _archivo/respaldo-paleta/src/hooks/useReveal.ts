import { useEffect } from 'react';

/**
 * Apariciones discretas al entrar en pantalla.
 *
 * - Solo se activan con JavaScript y sin `prefers-reduced-motion`: recién
 *   ahí se agrega la clase `reveal-ready` a <html>, que es la que oculta
 *   los elementos [data-reveal]. Sin JS o con movimiento reducido, todo
 *   se ve desde el inicio.
 * - Cada elemento aparece una sola vez y deja de observarse.
 */
export function useReveal() {
  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches || !('IntersectionObserver' in window)) return;

    const elements = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (elements.length === 0) return;

    root.classList.add('reveal-ready');

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );
    elements.forEach((el) => observer.observe(el));

    // Si la persona activa "reducir movimiento" con la página abierta,
    // se muestra todo de inmediato.
    const onReducedChange = (event: MediaQueryListEvent) => {
      if (!event.matches) return;
      elements.forEach((el) => el.classList.add('is-visible'));
      root.classList.remove('reveal-ready');
      observer.disconnect();
    };
    reduced.addEventListener('change', onReducedChange);

    return () => {
      observer.disconnect();
      reduced.removeEventListener('change', onReducedChange);
      root.classList.remove('reveal-ready');
    };
  }, []);
}
