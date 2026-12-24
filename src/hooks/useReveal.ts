import { useLayoutEffect } from 'react';

/**
 * Apariciones discretas al entrar en pantalla.
 *
 * - Solo se activan con JavaScript y sin `prefers-reduced-motion`: recién
 *   ahí se agrega la clase `reveal-ready` a <html>, que es la que oculta
 *   los elementos [data-reveal]. Sin JS o con movimiento reducido, todo
 *   se ve desde el inicio.
 * - Cada elemento aparece una sola vez y deja de observarse.
 * - data-reveal="entrada": el elemento queda quieto y solo dispara la entrada
 *   de su contenido (index.css: Quiénes somos y las tarjetas de Proyectos). Se
 *   anima aunque ya esté en pantalla al llegar.
 * - `key` (la vista actual): al cambiar, se buscan los elementos de la vista nueva.
 *   Corre antes de pintar: lo que ya está en pantalla se muestra de entrada
 *   y entra con el fundido de la vista (si no, el cambio se vería vacío).
 */
export function useReveal(key?: string) {
  useLayoutEffect(() => {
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
    const limit = window.innerHeight * 0.92;
    elements.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (el.dataset.reveal !== 'entrada' && r.top < limit && r.bottom > 0) el.classList.add('is-visible');
      else observer.observe(el);
    });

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
  }, [key]);
}
