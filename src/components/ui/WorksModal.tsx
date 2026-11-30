import { useEffect, useRef, type CSSProperties, type MouseEvent, type RefObject } from 'react';
import { ExternalLink, FileText, FolderOpen, X } from 'lucide-react';
import { whoSection, works, worksSection, type Work } from '../../config/site';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { ButtonLink } from './Button';
import WhatsAppButton from './WhatsAppButton';

interface Props {
  open: boolean;
  onClose: () => void;
  /** Botón que abrió la ventana: recibe el foco al cerrarla. */
  returnFocusRef: RefObject<HTMLElement | null>;
}

/**
 * Ventana "Ver nuestros trabajos" (Quiénes somos).
 * <dialog> nativo con showModal(): el resto de la página queda inerte y
 * Escape la cierra. Además: trampa de foco, cierre con "Cerrar" y al tocar
 * fuera, foco devuelto al botón que la abrió y scroll del fondo bloqueado.
 * En celular es una hoja que sube desde abajo, con scroll interno.
 * Contenido: `works` de site.ts; vacío = estado "portafolio en armado".
 */
export default function WorksModal({ open, onClose, returnFocusRef }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const wasOpen = useRef(false);

  useFocusTrap(dialogRef, open);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      // El foco va al título (anuncia la ventana y deja la lectura desde arriba).
      titleRef.current?.focus();
      document.documentElement.classList.add('scroll-locked');
    } else if (!open && dialog.open) {
      dialog.close();
    }
    if (!open && wasOpen.current) {
      document.documentElement.classList.remove('scroll-locked');
      returnFocusRef.current?.focus();
    }
    wasOpen.current = open;
  }, [open, returnFocusRef]);

  // Al desmontar (cambio de vista) nunca queda el scroll bloqueado.
  useEffect(() => () => document.documentElement.classList.remove('scroll-locked'), []);

  // Clic en el fondo (fuera del panel) cierra.
  const onBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) onClose();
  };

  const s = worksSection;
  const hasWorks = works.length > 0;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="trabajos-title"
      aria-describedby={hasWorks ? 'trabajos-desc' : 'trabajos-vacio'}
      onCancel={(event) => {
        event.preventDefault(); // Escape: cerramos nosotros para devolver el foco
        onClose();
      }}
      onClick={onBackdropClick}
      className="works-dialog glass-panel text-ink"
    >
      <div className="works-dialog__inner">
        <header className={`works-dialog__head${hasWorks ? '' : ' items-center'}`}>
          <span aria-hidden="true" className="works-dialog__grabber" />
          <div className="min-w-0">
            <h2
              id="trabajos-title"
              ref={titleRef}
              tabIndex={-1}
              className="font-display text-[1.625rem] leading-tight tracking-[-0.02em] outline-none sm:text-[2rem]"
            >
              {s.title}
            </h2>
            {hasWorks && (
              <p id="trabajos-desc" className="mt-2 text-muted">
                {s.intro}
              </p>
            )}
          </div>
          <button type="button" onClick={onClose} className="btn-glass works-dialog__close">
            <X aria-hidden="true" className="size-4" strokeWidth={2} />
            <span>{s.close}</span>
          </button>
        </header>

        <div className={`works-dialog__body${hasWorks ? '' : ' works-dialog__body--empty'}`}>
          {hasWorks ? (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {works.map((work, index) => (
                <WorkCard key={work.title} work={work} index={index} />
              ))}
            </ul>
          ) : (
            <div id="trabajos-vacio" className="works-empty works-card" style={{ '--i': 0 } as CSSProperties}>
              <span aria-hidden="true" className="works-empty__icon">
                <FolderOpen className="size-6" strokeWidth={1.5} />
              </span>
              <p className="mt-6 font-display text-[1.375rem] leading-snug font-bold tracking-[-0.015em]">
                {s.emptyTitle}
              </p>
              <p className="mt-2 text-muted">{s.emptyText}</p>
              <WhatsAppButton
                variant="glass"
                icon
                message={whoSection.whatsappMessage}
                className="mt-8 w-full sm:w-auto"
              >
                {s.emptyCta}
              </WhatsAppButton>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}

function WorkCard({ work, index }: { work: Work; index: number }) {
  const s = worksSection;
  const titleId = `trabajo-${index}-title`;
  return (
    <li className="works-card" style={{ '--i': index } as CSSProperties}>
      <article aria-labelledby={titleId} className="flex h-full flex-col">
        <div className="works-card__media">
          <img
            src={work.image}
            alt={work.imageAlt}
            width={640}
            height={400}
            loading="lazy"
            decoding="async"
            sizes="(min-width: 64rem) 22rem, (min-width: 40rem) 45vw, 92vw"
          />
        </div>
        <div className="flex flex-1 flex-col p-5">
          <p className="eyebrow text-accent-strong">{work.type}</p>
          <h3 id={titleId} className="mt-2 text-[1.25rem] leading-snug tracking-[-0.015em]">
            {work.title}
          </h3>
          <p className="mt-2 text-[0.9375rem] text-muted">{work.description}</p>
          {(work.url || work.casePdf) && (
            <div className="mt-auto flex flex-wrap gap-3 pt-5">
              {work.url && (
                <ButtonLink
                  variant="glass"
                  size="sm"
                  href={work.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${s.visitLabel} de ${work.title}, se abre en una pestaña nueva`}
                >
                  {s.visitLabel}
                  <ExternalLink aria-hidden="true" className="size-4" strokeWidth={1.75} />
                </ButtonLink>
              )}
              {work.casePdf && (
                <ButtonLink
                  variant="glass"
                  size="sm"
                  href={work.casePdf}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${s.caseLabel} de ${work.title}, se abre en una pestaña nueva`}
                >
                  <FileText aria-hidden="true" className="size-4" strokeWidth={1.75} />
                  {s.caseLabel}
                </ButtonLink>
              )}
            </div>
          )}
        </div>
      </article>
    </li>
  );
}
