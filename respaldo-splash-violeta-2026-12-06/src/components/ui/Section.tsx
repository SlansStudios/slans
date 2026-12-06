import type { ReactNode } from 'react';
import { revealDelay } from '../../lib/style';

interface SectionProps {
  id: string;
  /** id del h2 que nombra la sección (aria-labelledby). */
  labelledBy: string;
  className?: string;
  /** Línea fina superior alineada al contenedor. */
  divider?: boolean;
  /**
   * Resplandor violeta de fondo, muy tenue, con movimiento lento
   * (solo mientras la sección está en pantalla y desde 768 px).
   * Clases de posición y tamaño del resplandor, p. ej. "-top-24 -left-40 size-[40rem]".
   */
  ambient?: string;
  children: ReactNode;
}

export default function Section({ id, labelledBy, className = '', divider = false, ambient, children }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      data-inview={ambient ? '' : undefined}
      className={`section-anchor relative ${ambient ? 'isolate' : ''} ${className}`}
    >
      {ambient && <div aria-hidden="true" className={`fx-ambient fx-ambient-glow ${ambient}`} />}
      <div className="container-site">
        <div className={`section-y ${divider ? 'border-t border-line' : ''}`}>{children}</div>
      </div>
    </section>
  );
}

interface SectionHeaderProps {
  id: string;
  title: string;
  intro?: string;
  /** split: título a la izquierda e introducción a la derecha en escritorio. */
  layout?: 'split' | 'stack';
  className?: string;
}

/** Encabezado de sección: título e introducción aparecen escalonados al hacer scroll. */
export function SectionHeader({ id, title, intro, layout = 'stack', className = '' }: SectionHeaderProps) {
  if (layout === 'split') {
    return (
      <div className={`grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8 ${className}`}>
        <h2 id={id} data-reveal className="text-h2 lg:col-span-7">
          {title}
        </h2>
        {intro && (
          <p
            data-reveal
            style={revealDelay(120)}
            className="max-w-(--container-prose) text-lead text-muted lg:col-span-5 lg:pb-2"
          >
            {intro}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={className}>
      <h2 id={id} data-reveal className="max-w-[18ch] text-h2">
        {title}
      </h2>
      {intro && (
        <p data-reveal style={revealDelay(120)} className="mt-6 max-w-(--container-prose) text-lead text-muted">
          {intro}
        </p>
      )}
    </div>
  );
}
