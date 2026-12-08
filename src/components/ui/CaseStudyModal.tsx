import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';
import { X } from 'lucide-react';
import { projectsSection, type Project } from '../../config/site';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { Button } from './Button';

interface Props {
  /** Proyecto a mostrar; null = cerrado. */
  project: Project | null;
  onClose: () => void;
  /** Botón que abrió la ventana: recibe el foco al cerrarla. */
  returnFocusRef: RefObject<HTMLElement | null>;
}

/** Desplazamiento horizontal mínimo (px) para que un deslizamiento cambie de imagen. */
const SWIPE_PX = 40;

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Caso de estudio: un único componente para todos los proyectos (los datos
 * salen de `projects` en src/config/site.ts).
 * <dialog> nativo con showModal(): el resto de la página queda inerte y el
 * foco no sale de la ventana. Se cierra con la X, con Escape o con un clic
 * fuera. Mientras está abierta la página de fondo no scrollea; al cerrarla
 * vuelve exactamente a la misma posición y el foco al botón que la abrió.
 * Escritorio: galería a la izquierda (~58 %) y texto a la derecha.
 * Celular: todo en una columna, con scroll interno solo si hace falta.
 */
export default function CaseStudyModal({ project, onClose, returnFocusRef }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const pressedOnBackdrop = useRef(false);
  // El último proyecto mostrado sigue en pantalla durante el fundido de cierre.
  const [last, setLast] = useState<Project | null>(project);
  const shown = project ?? last;
  const isOpen = project !== null;

  useFocusTrap(dialogRef, isOpen);

  useEffect(() => {
    if (project) setLast(project);
  }, [project]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !isOpen) return;

    const root = document.documentElement;
    const scrollY = window.scrollY;
    const previous = { overflow: root.style.overflow, gutter: root.style.scrollbarGutter };
    // Bloquea el fondo sin que la página se corra al desaparecer la barra.
    root.style.scrollbarGutter = 'stable';
    root.style.overflow = 'hidden';

    if (!dialog.open) dialog.showModal();
    closeRef.current?.focus({ preventScroll: true });

    return () => {
      if (dialog.open) dialog.close();
      root.style.overflow = previous.overflow;
      root.style.scrollbarGutter = previous.gutter;
      window.scrollTo({ top: scrollY, behavior: 'instant' });
      returnFocusRef.current?.focus({ preventScroll: true });
    };
  }, [isOpen, returnFocusRef]);

  const s = projectsSection;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="caso-titulo"
      aria-describedby={shown ? 'caso-objetivo' : undefined}
      className="case-dialog"
      onCancel={(event) => {
        event.preventDefault(); // Escape: cerramos nosotros (fundido y foco de vuelta)
        onClose();
      }}
      // Clic fuera: el fondo es el propio <dialog> (la ventana es su hijo).
      // Solo cuenta si también se apretó afuera (arrastrar desde adentro no cierra).
      onPointerDown={(event) => (pressedOnBackdrop.current = event.target === event.currentTarget)}
      onClick={(event) => {
        if (pressedOnBackdrop.current && event.target === event.currentTarget) onClose();
      }}
    >
      {shown && (
        <div className="case-dialog__scroll">
          <article className="case">
            <header className="case__head">
              <p className="eyebrow case__label">{s.caseLabel}</p>
              <h2 id="caso-titulo" className="case__title">
                {shown.name}
              </h2>
              <p className="case__meta">
                {shown.category} / {shown.platform}
              </p>
            </header>

            {/* key: cada proyecto arranca su galería desde la primera imagen */}
            <CaseGallery key={shown.id} project={shown} />

            <div className="case__body">
              <p id="caso-objetivo" className="case__objective">
                {shown.objective}
              </p>
              <h3 className="case__subtitle">{s.decisionsTitle}</h3>
              <ul className="case__decisions">
                {shown.decisions.map((decision) => (
                  <li key={decision}>{decision}</li>
                ))}
              </ul>
              <Button href={shown.url} className="case__cta">
                {shown.visitLabel || s.visitLabel}
                <span className="sr-only">, {s.newTab}</span>
              </Button>
            </div>
          </article>

          <button ref={closeRef} type="button" onClick={onClose} aria-label={s.close} className="case__close">
            <X aria-hidden="true" className="size-5" strokeWidth={1.75} />
          </button>
        </div>
      )}
    </dialog>
  );
}

/**
 * Galería manual del caso de estudio: flechas, contador (01 / 06), teclado
 * (← y → en cualquier lugar de la ventana abierta) y deslizamiento táctil. Las imágenes se
 * cruzan con un fundido y se ven completas, en su proporción original.
 */
function CaseGallery({ project }: { project: Project }) {
  const s = projectsSection;
  const [current, setCurrent] = useState(0);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const total = project.images.length;
  const go = (step: number) => setCurrent((value) => (value + step + total) % total);

  // ← y →: solo con esta ventana abierta (sigue montada durante el fundido de cierre).
  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (!rootRef.current?.closest('dialog')?.open) return;
      event.preventDefault();
      setCurrent((value) => (value + (event.key === 'ArrowRight' ? 1 : -1) + total) % total);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [total]);

  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') swipe.current = { x: event.clientX, y: event.clientY };
  };
  const onPointerUp = (event: PointerEvent) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
  };

  if (total === 0) return null;
  const image = project.images[current];

  return (
    <div
      ref={rootRef}
      className="case-gallery"
      role="group"
      aria-roledescription="galería"
      aria-label={`Capturas de ${project.name}`}
    >
      <div
        className="case-gallery__frame"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipe.current = null)}
      >
        {project.images.map((img, i) => (
          <img
            key={img.src}
            src={img.srcLarge}
            srcSet={`${img.src} ${img.width}w, ${img.srcLarge} ${img.width * 1.6}w`}
            sizes="(min-width: 48rem) 34rem, 88vw"
            width={img.width}
            height={img.height}
            alt={`${project.name}: ${img.caption}`}
            aria-hidden={i !== current}
            loading={i === 0 ? 'eager' : 'lazy'}
            decoding="async"
            draggable={false}
            className={i === current ? 'is-active' : undefined}
          />
        ))}
      </div>

      {total > 1 && (
        <div className="case-gallery__controls">
          <p className="case-gallery__count" aria-hidden="true">
            {pad(current + 1)} / {pad(total)}
          </p>
          <p className="sr-only" aria-live="polite">
            Imagen {current + 1} de {total}: {image.caption}
          </p>
          <div className="case-gallery__arrows">
            <button type="button" onClick={() => go(-1)} aria-label={s.prevImage} className="case-gallery__arrow">
              <ArrowIcon direction="left" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label={s.nextImage} className="case-gallery__arrow">
              <ArrowIcon direction="right" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Flecha fina, del mismo trazo que la ↗ de los botones. */
function ArrowIcon({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true" focusable="false">
      <path
        d={direction === 'right' ? 'M3 9h12M10.5 4.5 15 9l-4.5 4.5' : 'M15 9H3M7.5 4.5 3 9l4.5 4.5'}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
