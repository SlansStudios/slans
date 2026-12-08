import { useEffect, useRef, type MouseEvent } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { contact } from '../../config/site';
import { useContact } from '../../context/ContactContext';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { Button } from './Button';
import PrivacyNote from './PrivacyNote';

/**
 * Aviso de demostración mientras no haya número de WhatsApp.
 * <dialog> nativo con showModal(): el resto de la página queda inerte,
 * Escape lo cierra y el foco vuelve al botón que lo abrió.
 */
export default function ContactModal() {
  const { pendingOpen, closePending } = useContact();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const confirmRef = useRef<HTMLButtonElement & HTMLAnchorElement>(null);

  useFocusTrap(dialogRef, pendingOpen);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (pendingOpen && !dialog.open) {
      dialog.showModal();
      confirmRef.current?.focus();
    } else if (!pendingOpen && dialog.open) {
      dialog.close();
    }
  }, [pendingOpen]);

  // Clic en el fondo (fuera de la tarjeta) cierra el aviso.
  const onBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) closePending();
  };

  const { pendingDialog } = contact;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="contact-dialog-title"
      aria-describedby="contact-dialog-desc"
      onCancel={(event) => {
        event.preventDefault(); // Escape: cerramos nosotros para devolver el foco
        closePending();
      }}
      onClick={onBackdropClick}
      className="contact-dialog m-auto w-[calc(100%-2.5rem)] max-w-md rounded-lg border border-line bg-surface p-0 text-ink backdrop:bg-bg/80 backdrop:backdrop-blur-sm"
    >
      <div className="relative p-7 sm:p-9">
        <button
          type="button"
          onClick={closePending}
          aria-label="Cerrar aviso"
          className="absolute top-3 right-3 inline-flex size-11 items-center justify-center rounded-md text-muted transition-colors hover:text-ink"
        >
          <X aria-hidden="true" className="size-5" />
        </button>

        <span
          aria-hidden="true"
          className="inline-flex size-12 items-center justify-center rounded-md border border-accent text-accent"
        >
          <MessageCircle className="size-5" strokeWidth={1.75} />
        </span>

        <h2 id="contact-dialog-title" className="mt-6 pr-8 font-display text-[1.5rem] leading-tight tracking-[-0.02em]">
          {pendingDialog.title}
        </h2>
        <p id="contact-dialog-desc" className="mt-3 text-muted">
          {pendingDialog.body}
        </p>

        <Button ref={confirmRef} onClick={closePending} arrow={false} className="mt-8 w-full">
          {pendingDialog.close}
        </Button>
        <PrivacyNote className="mt-5 text-center" />
      </div>
    </dialog>
  );
}
