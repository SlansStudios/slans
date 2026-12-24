import { useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { splash as config } from '../config/site';
import { nivelActual } from '../lib/rendimiento';
import { setLogoTransition } from '../lib/route';
import { bloquearFoco, medir, pose, poseApertura } from '../lib/splash';

/**
 * El violeta crece desde el logo; se cierra en el centro; ahí aparece la firma;
 * ya visible, va a su lugar. APARECE y VIAJA se cuentan desde que empieza el
 * cierre y se pisan apenas con lo anterior, para que no se note ninguna pausa.
 */
const CRECE_MS = 450;
const CIERRA_MS = 450;
const APARECE_DESDE = 350;
const FUNDE_MS = 250;
const VIAJA_DESDE = 550;
const VIAJA_MS = 650;
/** Pase lo que pase, a este tiempo el Inicio queda en su estado final. */
const TOPE_MS = 3000;

/** Cuadrado de `lado` px centrado en (cx, cy), a partir de la capa violeta de pantalla completa. */
const cuadrado = (cx: number, cy: number, lado: number, ancho: number, alto: number) =>
  `translate(${(cx - lado / 2).toFixed(1)}px, ${(cy - lado / 2).toFixed(1)}px) scale(${(lado / ancho).toFixed(5)}, ${(lado / alto).toFixed(5)})`;
const COMPLETO = 'translate(0px, 0px) scale(1, 1)';

/**
 * Transición del logo hacia el Inicio: una versión corta de la bienvenida
 * (src/lib/splash.ts). La pide el ruteo (src/lib/route.ts) al tocar un logo
 * (a[data-logo]) fuera del Inicio.
 * 1. Un cuadrado violeta crece desde el logo hasta cubrir la pantalla.
 * 2. Tapado, cambia la vista.
 * 3. El violeta se cierra en un cuadrado en el centro de la pantalla, con la
 *    firma sólida encima.
 * 4. Ahí mismo el cuadrado se desvanece y aparecen los contornos de la firma.
 * 5. La firma, ya visible, va a su lugar del Inicio y entra el texto.
 * Solo transform y opacity (Web Animations API). El estado va en
 * <html data-transicion="sale | entra">, que lee index.css; al terminar se
 * quita y se cancelan las animaciones: queda el Inicio de siempre.
 * No corre con "reducir movimiento", nivel "bajo" ni la animación en pausa.
 */
export default function LogoTransition() {
  const violetaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    /** Termina la transición en curso (undefined = no hay ninguna). */
    let cortar: (() => void) | undefined;

    const correr = (logo: HTMLElement, navegar: () => void): boolean => {
      const violeta = violetaRef.current;
      if (
        !violeta ||
        cortar ||
        nivelActual() === 'bajo' ||
        html.dataset.motion === 'paused' ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        return false;
      }

      const animaciones: Animation[] = [];
      let frame = 0;
      let navego = false;
      let activa = true;
      const celular = window.matchMedia(config.celular);

      const anim = (el: Element, frames: Keyframe[], opciones: KeyframeAnimationOptions) => {
        const a = el.animate(frames, { easing: config.curva, fill: 'both', ...opciones });
        animaciones.push(a);
        return a;
      };

      const irAlInicio = () => {
        navego = true;
        html.dataset.transicion = 'entra'; // antes de montar: el Inicio nace oculto y sin su entrada propia
        flushSync(navegar);
      };

      const terminar = (conHistorial = false) => {
        if (!activa) return;
        activa = false;
        cortar = undefined;
        // Con Atrás/Adelante manda el historial: no se agrega otra navegación.
        if (!navego && !conHistorial) irAlInicio();
        window.clearTimeout(tope);
        cancelAnimationFrame(frame);
        window.removeEventListener('keydown', onKey, true);
        window.removeEventListener('pointerdown', onPointer, true);
        window.removeEventListener('popstate', onPop);
        celular.removeEventListener('change', onCorte);
        delete html.dataset.transicion;
        animaciones.forEach((a) => a.cancel());
        bloquearFoco(false);
        if (!conHistorial) document.getElementById('hero-title')?.focus({ preventScroll: true });
      };
      const onKey = (event: KeyboardEvent) => {
        event.stopPropagation(); // Escape no pausa la firma
        if (!event.repeat) terminar(); // Enter sostenido sobre el logo no cuenta
      };
      const sinRobarFoco = (event: Event) => event.preventDefault();
      const onPointer = () => {
        terminar();
        // El mousedown de este mismo toque le sacaría el foco al título.
        window.addEventListener('mousedown', sinRobarFoco, { capture: true, once: true });
        window.setTimeout(() => window.removeEventListener('mousedown', sinRobarFoco, true), 400);
      };
      const onCorte = () => terminar();
      const onPop = () => terminar(true);

      const entrar = () => {
        const hero = document.getElementById('inicio');
        const sig = hero?.querySelector<HTMLElement>('.sig');
        const viaje = hero?.querySelector<HTMLElement>('.sig-viaje');
        const trazo = hero?.querySelector<HTMLElement>('.sig-trazo');
        const solida = hero?.querySelector<HTMLElement>('.sig-solida');
        const contornos = hero?.querySelector<HTMLElement>('.sig-scene');
        const m = sig && viaje && trazo ? medir({ sig, viaje, trazo }) : null;
        if (!hero || !sig || !viaje || !solida || !contornos || !m || m.s.height === 0) {
          frame = requestAnimationFrame(entrar); // la firma todavía no está: otro cuadro (hasta el tope)
          return;
        }

        // La firma, en el centro y del tamaño de la bienvenida; de ahí va a su lugar.
        const centro = pose(m, m.ancho / 2, m.alto / 2, poseApertura(m).alto);
        const enCentro = cuadrado(centro.cx, centro.cy, config.cuadrado * centro.alto, m.ancho, m.alto);
        anim(violeta, [{ transform: COMPLETO }, { transform: enCentro }], { duration: CIERRA_MS });
        anim(solida, [{ opacity: 0 }, { opacity: 1 }], { duration: FUNDE_MS, easing: 'linear' });

        const fundido = { duration: FUNDE_MS, delay: APARECE_DESDE, easing: 'linear' };
        const opacidad = getComputedStyle(sig).getPropertyValue('--sig-opacity').trim() || '1';
        const fin = [
          anim(viaje, [{ transform: centro.transform }, { transform: 'none' }], { duration: VIAJA_MS, delay: VIAJA_DESDE }),
          anim(violeta, [{ opacity: 1 }, { opacity: 0 }], fundido),
          anim(solida, [{ opacity: 1 }, { opacity: 0 }], { ...fundido, fill: 'forwards' }),
          anim(contornos, [{ opacity: 0 }, { opacity: opacidad }], fundido),
        ];

        // El texto entra como en la última etapa de la bienvenida.
        const desde = celular.matches ? 'translateY(24px)' : 'translateX(-48px)';
        hero.querySelectorAll('.hero-text > *').forEach((el, i) =>
          fin.push(
            anim(el, [{ opacity: 0, transform: desde }, { opacity: 1, transform: 'none' }], {
              duration: config.textoMs,
              delay: VIAJA_DESDE + i * config.cascadaMs,
            }),
          ),
        );
        const eyebrow = hero.querySelector('.hero-eyebrow');
        if (eyebrow) fin.push(anim(eyebrow, [{ opacity: 0 }, { opacity: 1 }], { duration: config.textoMs, delay: VIAJA_DESDE }));

        Promise.all(fin.map((a) => a.finished)).then(
          () => terminar(),
          () => {}, // cancelada: ya terminó por otro lado
        );
      };

      cortar = terminar;
      const tope = window.setTimeout(terminar, TOPE_MS);
      window.addEventListener('keydown', onKey, true);
      window.addEventListener('pointerdown', onPointer, true);
      window.addEventListener('popstate', onPop);
      celular.addEventListener('change', onCorte);

      // El cuadrado nace en la S del logo (a la izquierda en el horizontal, arriba en el vertical).
      const r = (logo.querySelector('img') ?? logo).getBoundingClientRect();
      const lado = Math.min(r.width, r.height);
      html.dataset.transicion = 'sale';
      bloquearFoco(true);
      const { width, height } = violeta.getBoundingClientRect();
      const cx = r.left + lado / 2;
      const cy = r.top + lado / 2;
      const cubre = 2 * Math.max(cx, width - cx, cy, height - cy); // hasta la esquina más lejana
      const crece = [lado / 4, cubre].map((l) => ({ transform: cuadrado(cx, cy, l, width, height) }));
      anim(violeta, crece, { duration: CRECE_MS }).finished.then(
        () => {
          if (!activa) return;
          irAlInicio();
          bloquearFoco(true);
          // Un cuadro para que el Inicio se dibuje tapado, y recién ahí se cierra.
          frame = requestAnimationFrame(() => (frame = requestAnimationFrame(entrar)));
        },
        () => {},
      );
      return true;
    };

    setLogoTransition(correr);
    return () => {
      setLogoTransition(null);
      cortar?.();
    };
  }, []);

  return (
    <div aria-hidden="true" className="logo-transition">
      <div ref={violetaRef} className="logo-transition__violeta" />
    </div>
  );
}
