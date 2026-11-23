import { contact } from '../../config/site';

/** Glifo de cámara de Instagram (trazo, mismo estilo que los íconos lucide). lucide v1 ya no trae íconos de marcas. */
function InstagramGlyph() {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="size-[1.1em] shrink-0">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  );
}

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
      <InstagramGlyph />
      {instagram}
      <span className="sr-only"> (se abre en una pestaña nueva)</span>
    </a>
  );
}
