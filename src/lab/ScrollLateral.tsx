import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import Footer from '../components/Footer';
import Logo from '../components/Logo';
import { useFocusHeading, useReducedMotion, type ViewProps } from './shared';
import { mountSlans } from './scroll-lateral/motion.mjs';
import { loadSlansMarks } from './scroll-lateral/marks';
import '@fontsource-variable/inter/wght.css';
import './scroll.css';

/**
 * Boceto: portfolio de scroll lateral (#/lab/scroll-lateral).
 *
 * - Primera pantalla: una tira horizontal de paneles de alto completo, sin
 *   encabezado. La rueda del mouse (vertical) mueve la tira hacia el costado
 *   con inercia (lerp 0,1); cuando llega al final, la rueda baja la página
 *   hasta el cierre (y al subir, primero vuelve la página y después la tira).
 *   En táctil, swipe horizontal nativo; con teclado, flechas, Re Pág / Av Pág,
 *   Inicio y Fin (con el foco en la tira). Abajo, una barra de progreso.
 * - Cierre: qué son estos bocetos, el logo vertical y el footer del sitio.
 * - Paneles 01–06: las seis escenas de scroll-lateral/motion.mjs (firma
 *   magnética, fusión, vidrio, tinta, SLANS STUDIO. y firma de luz). El módulo se monta sobre la tira cuando
 *   los paneles ya están en el DOM: conserva cada h2 y ocupa el resto del panel
 *   con su lienzo. En escritorio las controla el puntero; en táctil, tocar
 *   activa el efecto y volver a tocar lo suelta.
 * - Nada dentro de la tira navega, abre pestañas ni modales; los enlaces de
 *   salida están en el footer.
 * - Las escenas están quietas: solo se mueve la que tiene el cursor encima (o
 *   la tocada, en táctil).
 * - Con "reducir movimiento": sin inercia; las escenas quedan quietas y
 *   responden a la interacción al instante (lo resuelve motion.mjs).
 *
 * El JSX de los paneles 01–06 es solo el h2: motion.mjs reemplaza su contenido
 * al montarse y lo restaura al desmontarse, así que React no debe agregar
 * hijos ni cambiar atributos de esos <li>.
 */

type Kind = 'wall' | 'gradient' | 'glass' | 'ink' | 'stamp' | 'light';

interface Tile {
  id: string;
  number: string;
  title: string;
  kind: Kind;
}

const tiles: Tile[] = [
  { id: 'firma', number: '01', title: 'Firma magnética', kind: 'wall' },
  { id: 'fusion', number: '02', title: 'Fusión', kind: 'gradient' },
  { id: 'vidrio', number: '03', title: 'Vidrio', kind: 'glass' },
  { id: 'tinta', number: '04', title: 'Tinta', kind: 'ink' },
  { id: 'estampa', number: '05', title: 'SLANS STUDIO.', kind: 'stamp' },
  { id: 'luz', number: '06', title: 'Firma de luz', kind: 'light' },
];

/** Inercia de la rueda: cuánto se acerca la tira a su destino por cuadro. */
const EASE = 0.1;

function TileBody({ tile }: { tile: Tile }) {
  return (
    <h2 className="hs-tile__label">
      {tile.number} · {tile.title}
    </h2>
  );
}

export default function ScrollLateral({ focusOnMount }: ViewProps) {
  useFocusHeading('scroll-title', focusOnMount);
  const reduced = useReducedMotion();
  const scrollerRef = useRef<HTMLUListElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  const stageRef = useRef<HTMLElement>(null);

  // Error de carga de las escenas de motion.mjs (qué ruta falló).
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const strip = scrollerRef.current;
    if (!strip) return;
    // Una instancia por montaje. En Strict Mode el primer montaje se aborta
    // antes de que lleguen las máscaras, así que nunca quedan dos.
    const controller = new AbortController();
    const { signal } = controller;
    loadSlansMarks()
      .then((marks) => (signal.aborted ? null : mountSlans(strip, { marks, signal })))
      .then((motion) => {
        if (motion && !signal.aborted) setError(null);
      })
      .catch((err: unknown) => {
        if (signal.aborted) return;
        const message = err instanceof Error ? err.message : String(err);
        console.error('[scroll-lateral]', message);
        setError(message);
      });
    return () => controller.abort();
  }, []);

  const updateProgress = useCallback(() => {
    const el = scrollerRef.current;
    const bar = progressRef.current;
    if (!el || !bar) return;
    const max = el.scrollWidth - el.clientWidth;
    bar.style.transform = `scaleX(${max > 0 ? el.scrollLeft / max : 0})`;
  }, []);

  // Posición animada y destino (variables, no scrollLeft: el redondeo del
  // navegador no frena la animación).
  const anim = useRef({ pos: 0, target: 0, raf: 0 });

  const scrollToX = useCallback(
    (x: number) => {
      const el = scrollerRef.current;
      if (!el) return;
      const a = anim.current;
      a.target = Math.max(0, Math.min(el.scrollWidth - el.clientWidth, x));
      if (reduced) {
        cancelAnimationFrame(a.raf);
        a.raf = 0;
        a.pos = a.target;
        el.scrollLeft = a.target;
        return;
      }
      if (a.raf) return;
      a.pos = el.scrollLeft;
      const tick = () => {
        a.pos += (a.target - a.pos) * EASE;
        if (Math.abs(a.target - a.pos) < 0.5) {
          a.pos = a.target;
          el.scrollLeft = a.pos;
          a.raf = 0;
          return;
        }
        el.scrollLeft = a.pos;
        a.raf = requestAnimationFrame(tick);
      };
      a.raf = requestAnimationFrame(tick);
    },
    [reduced],
  );

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const a = anim.current;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return; // zoom del navegador
      const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      const delta = horizontal ? e.deltaX : e.deltaY;
      if (!delta) return;
      if (!horizontal) {
        // La rueda vertical mueve la tira solo con la tira entera en pantalla.
        // Al terminar la tira, la página baja hasta el cierre; al subir, primero
        // vuelve la página hasta la tira y después retrocede la tira.
        const max = el.scrollWidth - el.clientWidth;
        const from = a.raf ? a.target : el.scrollLeft;
        const top = stageRef.current?.getBoundingClientRect().top ?? 0;
        if (top < -1 || (delta > 0 ? from >= max - 1 : from <= 1)) return;
      }
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? el.clientWidth : 1;
      scrollToX((a.raf ? a.target : el.scrollLeft) + delta * unit);
    };
    // Mientras la tira se desplaza, las escenas que pasan bajo el cursor quieto no
    // deben activarse (cada una que se enciende cuesta un cuadro entero): la clase
    // is-scrolling les quita el puntero hasta que la tira se detiene (scroll.css).
    let settle = 0;
    const onScroll = () => {
      if (!a.raf) a.pos = a.target = el.scrollLeft;
      updateProgress();
      el.classList.add('is-scrolling');
      clearTimeout(settle);
      settle = window.setTimeout(() => el.classList.remove('is-scrolling'), 160);
    };
    const stop = () => {
      cancelAnimationFrame(a.raf);
      a.raf = 0;
      a.pos = a.target = el.scrollLeft;
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('scroll', onScroll, { passive: true });
    el.addEventListener('touchstart', stop, { passive: true });
    window.addEventListener('resize', updateProgress);
    updateProgress();
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('scroll', onScroll);
      el.removeEventListener('touchstart', stop);
      window.removeEventListener('resize', updateProgress);
      clearTimeout(settle);
      cancelAnimationFrame(a.raf);
      a.raf = 0;
    };
  }, [scrollToX, updateProgress]);

  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const el = scrollerRef.current;
    if (!el || e.target !== el) return;
    const step = (el.firstElementChild as HTMLElement | null)?.offsetWidth ?? el.clientWidth;
    const from = anim.current.raf ? anim.current.target : el.scrollLeft;
    const moves: Record<string, number> = {
      ArrowRight: from + 120,
      ArrowDown: from + 120,
      ArrowLeft: from - 120,
      ArrowUp: from - 120,
      PageDown: from + step,
      PageUp: from - step,
      ' ': from + (e.shiftKey ? -step : step),
      Home: 0,
      End: el.scrollWidth,
    };
    if (!(e.key in moves)) return;
    e.preventDefault();
    scrollToX(moves[e.key]);
  };

  return (
    <div className="hs" data-reduced={reduced || undefined}>
      <h1 id="scroll-title" className="sr-only">
        Bocetos interactivos de Slans Studio
      </h1>

      <section ref={stageRef} className="hs-stage" aria-label="Bocetos">
        {error && (
          <p className="hs-error" role="alert">
            Las piezas no se pudieron cargar. {error}
          </p>
        )}

        <ul
          ref={scrollerRef}
          className="hs-strip"
          tabIndex={0}
          aria-label="Pantallas del portfolio. Con el foco acá, usá las flechas para recorrerlas."
          onKeyDown={onKeyDown}
        >
          {tiles.map((tile) => (
            <li key={tile.id} className={`hs-tile hs-tile--${tile.kind}`}>
              <TileBody tile={tile} />
            </li>
          ))}
        </ul>

        <div className="hs-progress" aria-hidden="true">
          <div ref={progressRef} className="hs-progress__bar" />
        </div>
      </section>

      <section className="hs-outro" aria-labelledby="hs-outro-title">
        <p className="eyebrow hs-outro__eyebrow">Slans Lab</p>
        <h2 id="hs-outro-title" className="hs-outro__title">
          Bocetos interactivos
        </h2>
        <p className="hs-outro__lead">
          Lo que acabás de recorrer no son trabajos de clientes: son pruebas de lo que nos gusta hacer y de lo que
          estamos dispuestos a llevar a tu marca.
        </p>
        <p className="hs-outro__text">
          Cada pieza explora una forma distinta de presentar una identidad en la web: palabras que arman la firma,
          gotas que se funden, vidrio que cambia de material, tinta que se enfoca, letras estampadas que se corren y una
          firma hecha de luz. Las hicimos para mostrar hasta dónde
          puede llegar una página cuando el diseño y el código trabajan juntos.
        </p>
        <Logo variant="vertical" height={200} className="hs-outro__logo" />
      </section>

      <Footer />
    </div>
  );
}
