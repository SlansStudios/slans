import { useLayoutEffect, type RefObject } from 'react';
import { splash } from '../config/site';
import { useMotion } from './motion';
import { curva } from './splash';

/**
 * Transición del pie: espera negro con letras violetas y, al llegar a él, el
 * violeta sube una sola vez y queda fijo hasta recargar la página.
 *
 * <footer data-pie="espera | corre">; sin el atributo vale el pie final. Así,
 * sin JavaScript, en pausa, con movimiento reducido o en nivel "bajo", el pie
 * es directamente el violeta. El dibujo está en index.css (.site-footer).
 */

const ESCRITORIO = '(min-width: 48rem)';
/** Duración total y parte del pie que tiene que verse para que arranque. */
const DURA_MS = { escritorio: 2400, celular: 2000 };
const VISIBLE = { escritorio: 0.3, celular: 0.2 };
/** Alto del borde suave al arrancar, en partes de la pantalla. */
const BANDA = { escritorio: 0.35, celular: 0.28 };
/** Cambio de color de cada elemento. */
const TINTE_MS = 250;
/**
 * Punto del degradé (en partes de --footer-air) donde cambian las letras: el
 * fondo ronda #5a48b8, y el violeta y el negro contrastan igual con él.
 */
const PUNTO = 0.355;

/** Textos e íconos: cada uno cambia entero, cuando el borde llega a su centro. */
const ELEMENTOS = 'a, button, h2, p, li, svg, [data-pie-icono], [data-pie-linea]';

/** Ya corrió en esta carga. No se guarda en el navegador. */
let hecha = false;

export function usePieTransicion(ref: RefObject<HTMLElement | null>) {
  const { userPaused, still } = useMotion();
  const animado = !userPaused && !still;

  // Antes del primer pintado: el pie nunca aparece violeta para después apagarse.
  useLayoutEffect(() => {
    const pie = ref.current;
    if (!pie || !animado || hecha || window.matchMedia('(forced-colors: active)').matches) return;

    const modo = window.matchMedia(ESCRITORIO).matches ? 'escritorio' : 'celular';
    const dura = DURA_MS[modo];
    let fin = 0;
    const conRetardo: (HTMLElement | SVGElement)[] = [];

    const terminar = () => {
      window.clearTimeout(fin);
      pie.removeAttribute('data-pie');
      ['--pie-dura', '--pie-curva', '--pie-tinte', '--pie-escala', '--logo-desde', '--logo-hasta'].forEach((v) =>
        pie.style.removeProperty(v),
      );
      conRetardo.forEach((el) => el.style.removeProperty('--retardo'));
      // Si se corta a mitad, los colores que esperaban su turno pasan ya al final.
      pie.getAnimations({ subtree: true }).forEach((a) => a instanceof CSSTransition && a.cancel());
    };

    const correr = () => {
      hecha = true;
      const caja = pie.getBoundingClientRect();
      const aire = parseFloat(getComputedStyle(pie).paddingTop) || 1;
      const estira = Math.max(0, (BANDA[modo] * window.innerHeight) / aire - 1);
      // Altura del punto de cambio dentro del pie cuando falta recorrer q (1 → 0).
      const punto = (q: number) => q * caja.height + PUNTO * aire * (1 + q * estira);
      const tiempo = curva(splash.curva);

      const medidas = [...pie.querySelectorAll<HTMLElement | SVGElement>(ELEMENTOS)].map((el) => {
        const r = el.getBoundingClientRect();
        // La línea divisoria es el borde de arriba de su caja.
        const y = r.top - caja.top + (el.hasAttribute('data-pie-linea') ? 0 : r.height / 2);
        const q = Math.min(1, Math.max(0, (y - punto(0)) / (punto(1) - punto(0))));
        const retardo = tiempo(1 - q) * dura - TINTE_MS / 2;
        return { el, retardo: Math.min(dura - TINTE_MS, Math.max(0, retardo)) };
      });
      const logo = pie.querySelector('[data-pie-logo]')?.getBoundingClientRect();

      for (const { el, retardo } of medidas) {
        el.style.setProperty('--retardo', `${Math.round(retardo)}ms`);
        conRetardo.push(el);
      }
      const y0 = logo ? logo.top - caja.top : 0;
      const poner = (v: string, valor: string) => pie.style.setProperty(v, valor);
      poner('--pie-dura', `${dura}ms`);
      poner('--pie-curva', splash.curva);
      poner('--pie-tinte', `${TINTE_MS}ms`);
      poner('--pie-escala', String(1 + estira));
      poner('--logo-desde', `${(punto(1) - y0).toFixed(1)}px`);
      poner('--logo-hasta', `${(punto(0) - y0).toFixed(1)}px`);
      void getComputedStyle(pie, '::before').transform; // punto de partida ya aplicado
      pie.dataset.pie = 'corre';
      fin = window.setTimeout(terminar, dura + 100);
    };

    pie.dataset.pie = 'espera';
    // En pantallas bajas el pie no llega a verse en esa proporción: alcanza con media pantalla.
    const parte = Math.min(VISIBLE[modo], (0.5 * window.innerHeight) / (pie.offsetHeight || 1));
    const vista = new IntersectionObserver(
      (entradas) => {
        // Un salto hasta el final puede traer varias entradas juntas.
        if (!entradas.some((e) => e.isIntersecting && e.intersectionRatio >= parte - 0.01)) return;
        vista.disconnect();
        correr();
      },
      { threshold: parte },
    );
    vista.observe(pie);

    return () => {
      vista.disconnect();
      terminar();
    };
  }, [ref, animado]);
}
