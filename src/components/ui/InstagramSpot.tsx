import { contact } from '../../config/site';
import BrandIcon from './BrandIcon';

/**
 * Enlace a Instagram (se abre en otra pestaña). Sin URL configurada
 * (contact.instagramUrl = '') no se muestra nada: Contacto y el footer
 * ocultan además la fila entera.
 */
export default function InstagramSpot({ className = '' }: { className?: string }) {
  const url = contact.instagramUrl.trim();
  const { instagram } = contact.labels;

  if (!url) return null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex min-h-11 items-center gap-2 font-semibold text-ink underline decoration-line decoration-1 underline-offset-[6px] transition-colors hover:text-accent hover:decoration-accent ${className}`}
    >
      <BrandIcon name="instagram" className="text-accent" />
      {instagram}
      <span className="sr-only"> (se abre en una pestaña nueva)</span>
    </a>
  );
}
