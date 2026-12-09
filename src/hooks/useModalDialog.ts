import { useEffect, type RefObject } from 'react';

/**
 * Abre y cierra un <dialog> nativo como ventana modal (showModal): el resto
 * de la página queda inerte, el fondo no scrollea y, al cerrar, la página
 * vuelve exactamente a la misma posición y el foco al botón que la abrió.
 * Lo usan el caso de estudio y la ventana del Lab.
 */
export function useModalDialog(
  dialogRef: RefObject<HTMLDialogElement | null>,
  isOpen: boolean,
  returnFocusRef: RefObject<HTMLElement | null>,
  initialFocusRef?: RefObject<HTMLElement | null>,
) {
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
    initialFocusRef?.current?.focus({ preventScroll: true });

    return () => {
      if (dialog.open) dialog.close();
      root.style.overflow = previous.overflow;
      root.style.scrollbarGutter = previous.gutter;
      window.scrollTo({ top: scrollY, behavior: 'instant' });
      returnFocusRef.current?.focus({ preventScroll: true });
    };
  }, [isOpen, dialogRef, returnFocusRef, initialFocusRef]);
}
