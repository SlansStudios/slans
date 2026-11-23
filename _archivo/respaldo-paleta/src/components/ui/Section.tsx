import type { ReactNode } from 'react';

interface SectionProps {
  id: string;
  /** id del h2 que nombra la sección (aria-labelledby). */
  labelledBy: string;
  className?: string;
  /** Línea fina superior alineada al contenedor. */
  divider?: boolean;
  children: ReactNode;
}

export default function Section({ id, labelledBy, className = '', divider = false, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={`section-anchor relative ${className}`}>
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

export function SectionHeader({ id, title, intro, layout = 'stack', className = '' }: SectionHeaderProps) {
  if (layout === 'split') {
    return (
      <div className={`grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8 ${className}`}>
        <h2 id={id} className="text-h2 lg:col-span-7">
          {title}
        </h2>
        {intro && <p className="max-w-(--container-prose) text-lead text-muted lg:col-span-5 lg:pb-2">{intro}</p>}
      </div>
    );
  }

  return (
    <div className={className}>
      <h2 id={id} className="max-w-[18ch] text-h2">
        {title}
      </h2>
      {intro && <p className="mt-6 max-w-(--container-prose) text-lead text-muted">{intro}</p>}
    </div>
  );
}
