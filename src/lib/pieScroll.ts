import { useLayoutEffect, type RefObject } from 'react';
import { useMotion } from './motion';

/**
 * Transición del pie atada al scroll: entra negro con letras violetas y el
 * violeta sube desde abajo hasta quedar como el pie de siempre.
 *
 * Acá solo se escribe --footer-p (0 = el pie asoma, 1 = terminó de entrar);
 * todo lo demás lo resuelve el CSS (.site-footer[data-tinta], index.css).
 * - Lo que no cambia con el scroll (altos y posición de cada elemento) se mide
 *   una vez y se vuelve a medir solo si cambia el tamaño.
 * - Con p = 1 se saca data-tinta: el estado final ES el pie estático. Lo mismo
 *   sin JavaScript, en pausa, con movimiento reducido o en nivel "bajo".
 */

/** Textos (el borde pasa por dentro de cada letra), logo y elementos de un solo color. */
const TEXTO = 'a:not([data-logo]), [data-logo] > span, button, h2, p, li[data-tinta-texto]';
const LOGO = '[data-logo] img';
const CAJA = '[data-logo], svg, [data-tinta-linea]';

const VARS = ['--footer-p', '--footer-h', '--footer-air-n', '--footer-estira'];

export function usePieScroll(ref: RefObject<HTMLElement | null>) {
  const { userPaused, still } = useMotion();
  const animado = !userPaused && !still;

  // Antes del primer pintado: el pie nunca aparece violeta para después apagarse.
  useLayoutEffect(() => {
    const pie = ref.current;
    if (!pie || !animado || window.matchMedia('(forced-colors: active)').matches) return;

    let alto = 0;
    let cuadro = 0;
    let ultimo = -1;
    let cerca = false;
    const marcados = new Set<HTMLElement | SVGElement>();

    const calcular = () => {
      cuadro = 0;
      const raiz = document.documentElement;
      const pantalla = window.innerHeight;
      const tope = window.scrollY + pantalla >= raiz.scrollHeight - 1;
      const avance = alto ? (pantalla - pie.getBoundingClientRect().top) / alto : 0;
      const p = tope ? 1 : Math.min(1, Math.max(0, Math.round(avance * 1e4) / 1e4));
      if (p === ultimo) return;
      ultimo = p;
      pie.style.setProperty('--footer-p', String(p));
      pie.toggleAttribute('data-tinta', p < 1);
    };
    const pedir = () => {
      if (!cuadro) cuadro = requestAnimationFrame(calcular);
    };

    const medir = () => {
      const caja = pie.getBoundingClientRect();
      const estilo = getComputedStyle(pie);
      const aire = parseFloat(estilo.paddingTop) || 1;
      const banda = (parseFloat(estilo.getPropertyValue('--footer-banda')) / 100) * window.innerHeight;
      alto = caja.height;

      const medidas = (
        [
          ['texto', TEXTO],
          ['logo', LOGO],
          ['caja', CAJA],
        ] as const
      ).flatMap(([tipo, selector]) =>
        [...pie.querySelectorAll<HTMLElement | SVGElement>(selector)].map((el) => {
          const r = el.getBoundingClientRect();
          // La línea divisoria es el borde de arriba de su caja; el resto cambia en su centro.
          const centro = el.hasAttribute('data-tinta-linea') ? 0 : r.height / 2;
          return { el, tipo, y: r.top - caja.top, centro: r.top - caja.top + centro };
        }),
      );
      for (const { el, tipo, y, centro } of medidas) {
        el.dataset.tinta = tipo;
        el.style.setProperty('--y', y.toFixed(1));
        el.style.setProperty('--yc', centro.toFixed(1));
        if (el instanceof HTMLImageElement && el.currentSrc) el.style.setProperty('--logo', `url("${el.currentSrc}")`);
        marcados.add(el);
      }
      pie.style.setProperty('--footer-h', alto.toFixed(1));
      pie.style.setProperty('--footer-air-n', String(aire));
      pie.style.setProperty('--footer-estira', Math.max(0, banda / aire - 1).toFixed(4));
      ultimo = -1;
      calcular();
    };

    const tamano = new ResizeObserver(medir);
    const vista = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting === cerca) return;
        cerca = entrada.isIntersecting;
        if (cerca) {
          window.addEventListener('scroll', pedir, { passive: true });
          window.addEventListener('resize', pedir);
          medir();
        } else {
          window.removeEventListener('scroll', pedir);
          window.removeEventListener('resize', pedir);
          pedir(); // deja el valor del extremo
        }
      },
      { rootMargin: '50% 0px' },
    );
    const alCargarLogo = () => medir();

    medir();
    tamano.observe(pie);
    vista.observe(pie);
    pie.addEventListener('load', alCargarLogo, true);

    return () => {
      cancelAnimationFrame(cuadro);
      tamano.disconnect();
      vista.disconnect();
      window.removeEventListener('scroll', pedir);
      window.removeEventListener('resize', pedir);
      pie.removeEventListener('load', alCargarLogo, true);
      pie.removeAttribute('data-tinta');
      VARS.forEach((v) => pie.style.removeProperty(v));
      marcados.forEach((el) => {
        delete el.dataset.tinta;
        ['--y', '--yc', '--logo'].forEach((v) => el.style.removeProperty(v));
      });
    };
  }, [ref, animado]);
}
