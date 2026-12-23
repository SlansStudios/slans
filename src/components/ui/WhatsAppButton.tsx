import type { ReactNode } from 'react';
import { contact } from '../../config/site';
import { whatsappUrl } from '../../lib/whatsapp';
import BrandIcon from './BrandIcon';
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
 * Contacto por WhatsApp: enlace a wa.me en una pestaña nueva.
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
  const url = whatsappUrl(message);
  const newTab = <span className="sr-only"> (abre WhatsApp en una pestaña nueva)</span>;

  if (asText) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className={`${textClasses} ${className}`.trim()} onClick={onActivate}>
        <BrandIcon name="whatsapp" className="text-accent" />
        <span>{children}</span>
        {newTab}
      </a>
    );
  }

  return (
    <Button href={url} variant={variant} arrow={arrow} className={className} onClick={onActivate}>
      <BrandIcon name="whatsapp" className="mr-2 -mt-0.5 align-middle" />
      {children}
      {newTab}
    </Button>
  );
}
