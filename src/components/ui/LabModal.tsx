import { lazy, Suspense, useRef, useState, useEffect, type RefObject } from 'react';
import { X } from 'lucide-react';
import { lab, projectsSection } from '../../config/site';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useModalDialog } from '../../hooks/useModalDialog';

// Las tarjetas (y lab.css) se descargan recién al abrir la ventana.
const LabSketches = lazy(() => import('../../lab/LabSketches'));

interface Props {
  open: boolean;
  onClose: () => void;
  /** Botón que abrió la ventana: recibe el foco al cerrarla. */
  returnFocusRef: RefObject<HTMLElement | null>;
}

/**
 * Ventana del Lab: se abre desde Proyectos ("Entrar al Lab") en lugar de
 * cambiar de página. Muestra los bocetos: los del sitio se abren en la misma
 * pestaña y las webs completas en una nueva (la ventana queda abierta atrás). Mismo <dialog> y comportamiento que el caso de estudio:
 * se cierra con la X, con Escape o con un clic fuera.
 */
export default function LabModal({ open, onClose, returnFocusRef }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const pressedOnBackdrop = useRef(false);
  // Se monta el contenido la primera vez que se abre y queda para el fundido de cierre.
  const [mounted, setMounted] = useState(open);
  useEffect(() => {
    if (open) setMounted(true);
  }, [open]);

  useFocusTrap(dialogRef, open);
  useModalDialog(dialogRef, open, returnFocusRef, closeRef);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="lab-dialogo-titulo"
      className="case-dialog lab-dialog"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // Al elegir un boceto del sitio, la ventana se cierra antes de cambiar de página (así
      // devuelve el scroll del sitio y no lo arrastra a la página del boceto).
      onClickCapture={(event) => {
        if ((event.target as Element).closest('a[href]:not([target="_blank"])')) onClose();
      }}
      onPointerDown={(event) => (pressedOnBackdrop.current = event.target === event.currentTarget)}
      onClick={(event) => {
        if (pressedOnBackdrop.current && event.target === event.currentTarget) onClose();
      }}
    >
      {mounted && (
        <div className="case-dialog__scroll">
          <div className="lab-dialog__body">
            <header>
              <p className="eyebrow lab-dialog__eyebrow">{lab.eyebrow}</p>
              <h2 id="lab-dialogo-titulo" className="lab-dialog__title">
                {lab.title}
              </h2>
              <p className="lab-dialog__intro">{lab.intro}</p>
            </header>
            <Suspense fallback={<div className="lab-dialog__loading" />}>
              <LabSketches idPrefix="lab-dialogo" />
            </Suspense>
          </div>

          <button ref={closeRef} type="button" onClick={onClose} aria-label={projectsSection.close} className="case__close">
            <X aria-hidden="true" className="size-5" strokeWidth={1.75} />
          </button>
        </div>
      )}
    </dialog>
  );
}
