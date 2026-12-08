import type { MouseEvent, ReactNode } from 'react';
import { contact } from '../../config/site';
import { whatsappUrl } from '../../lib/whatsapp';
import { useContact } from '../../context/ContactContext';
import { Button, type ButtonVariant } from './Button';

interface WhatsAppButtonProps {
  children: ReactNode;
  /** Mensaje precargado; por defecto el general de la web. */
  message?: string;
  variant?: ButtonVariant;
  /** Flecha ↗ (solo en modo botón). */
  arrow?: boolean;
  /** Enlace de texto subrayado (footer, "¿Dudas?…") en lugar de botón. */
  asText?: boolean;
  className?: string;
  onActivate?: () => void;
}

const textClasses =
  'inline-flex min-h-11 items-center gap-2 text-left font-semibold text-ink underline decoration-line decoration-1 underline-offset-[6px] transition-colors duration-200 hover:text-accent hover:decoration-accent';

/**
 * Contacto por WhatsApp.
 * - Con número configurado: enlace a wa.me en una pestaña nueva.
 * - Sin número: abre el aviso accesible de "contacto próximamente".
 * En modo botón usa el <Button> único; con asText queda como enlace de texto.
 */
export default function WhatsAppButton({
  children,
  message = contact.defaultMessage,
  variant,
  arrow,
  asText = false,
  className = '',
  onActivate,
}: WhatsAppButtonProps) {
  const { openPending } = useContact();
  const url = whatsappUrl(message);
  const newTab = <span className="sr-only"> (abre WhatsApp en una pestaña nueva)</span>;

  const handlePending = (event: MouseEvent<HTMLElement>) => {
    onActivate?.();
    openPending(event.currentTarget);
  };

  if (asText) {
    const classes = `${textClasses} ${className}`.trim();
    return url ? (
      <a href={url} target="_blank" rel="noopener noreferrer" className={classes} onClick={onActivate}>
        <span>{children}</span>
        {newTab}
      </a>
    ) : (
      <button type="button" className={classes} onClick={handlePending} aria-haspopup="dialog">
        <span>{children}</span>
      </button>
    );
  }

  return url ? (
    <Button href={url} variant={variant} arrow={arrow} className={className} onClick={onActivate}>
      {children}
      {newTab}
    </Button>
  ) : (
    <Button variant={variant} arrow={arrow} className={className} onClick={handlePending} aria-haspopup="dialog">
      {children}
    </Button>
  );
}
