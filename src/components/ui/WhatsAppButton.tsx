import type { MouseEvent, ReactNode } from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { contact } from '../../config/site';
import { whatsappUrl } from '../../lib/whatsapp';
import { useContact } from '../../context/ContactContext';
import { buttonClasses, type ButtonSize, type ButtonVariant } from './Button';

interface WhatsAppButtonProps {
  children: ReactNode;
  /** Mensaje precargado; por defecto el general de la web. */
  message?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Muestra el ícono de conversación. */
  icon?: boolean;
  /** Estilo de enlace de texto (footer) en lugar de botón. */
  asText?: boolean;
  className?: string;
  onActivate?: () => void;
}

/**
 * Botón de contacto por WhatsApp.
 * - Con número configurado: enlace a wa.me en una pestaña nueva.
 * - Sin número: abre el aviso accesible de "contacto próximamente".
 */
export default function WhatsAppButton({
  children,
  message = contact.defaultMessage,
  variant = 'primary',
  size = 'md',
  icon = false,
  asText = false,
  className = '',
  onActivate,
}: WhatsAppButtonProps) {
  const { openPending } = useContact();
  const url = whatsappUrl(message);

  const classes = asText
    ? `inline-flex min-h-11 items-center gap-2 text-left font-semibold text-ink underline decoration-line decoration-1 underline-offset-[6px] transition-colors duration-200 hover:text-accent hover:decoration-accent ${className}`
    : buttonClasses(variant, size, className);

  const content = (
    <>
      {icon && <MessageCircle aria-hidden="true" className="size-[1.15em] shrink-0" strokeWidth={2} />}
      <span>{children}</span>
      {variant === 'link' && !asText && (
        <ArrowRight
          aria-hidden="true"
          className="size-[1.05em] shrink-0 transition-transform duration-200 group-hover/btn:translate-x-0.5"
          strokeWidth={1.5}
        />
      )}
    </>
  );

  if (url) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className={classes} onClick={onActivate}>
        {content}
        <span className="sr-only"> (abre WhatsApp en una pestaña nueva)</span>
      </a>
    );
  }

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onActivate?.();
    openPending(event.currentTarget);
  };

  return (
    <button type="button" className={classes} onClick={handleClick} aria-haspopup="dialog">
      {content}
    </button>
  );
}
