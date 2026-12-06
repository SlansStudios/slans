import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowUpRight, FolderOpen } from 'lucide-react';
import { whoSection, works, worksSection, type Work } from '../../config/site';
import WhatsAppButton from './WhatsAppButton';

interface Props {
  /** id del bloque: el botón de Quiénes somos lo nombra en aria-controls. */
  id: string;
  open: boolean;
}

/** Cada cuánto cambia la captura de una tienda. */
const ROTATION_MS = 1000;
/** Escritorio con mouse: la vista previa aparece al pasar o enfocar la fila. */
const DESKTOP_HOVER = '(hover: hover) and (pointer: fine) and (min-width: 48rem)';
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [query]);
  return matches;
}

/** false mientras la pestaña está oculta: así no rota nada que nadie ve. */
function usePageVisible() {
  const [visible, setVisible] = useState(() => document.visibilityState === 'visible');
  useEffect(() => {
    const update = () => setVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);
  return visible;
}

/**
 * Trabajos: parte de la página (sin recuadro) que se despliega debajo de
 * Quiénes somos al apretar "Ver nuestros trabajos" y se pliega solo con ese
 * mismo botón (patrón disclosure: aria-expanded y aria-controls). Al
 * abrirse, el bloque entra en pantalla y el foco va a su título.
 *
 * Una fila-enlace por trabajo (WorkRow). Las capturas de cada tienda rotan
 * cada 1 s: en escritorio con mouse, mientras la fila está activa (mouse
 * encima o foco); en táctil, mientras la miniatura está en pantalla. Con
 * "reducir movimiento" no rotan.
 * Vacío = estado "portafolio en armado" con WhatsApp.
 */
export default function WorksPanel({ id, open }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const wasOpen = useRef(false);
  const reducedMotion = useMediaQuery(REDUCED_MOTION);
  const desktopHover = useMediaQuery(DESKTOP_HOVER);
  const pageVisible = usePageVisible();

  useEffect(() => {
    if (open && !wasOpen.current) {
      // Precarga y decodifica todas las capturas: los cambios no parpadean.
      for (const work of works) {
        for (const image of work.images) {
          const img = new Image();
          img.src = image.src;
          img.decode().catch(() => {});
        }
      }
      // Lleva el bloque a la vista y el foco a su título (está lejos del botón).
      requestAnimationFrame(() => {
        panelRef.current?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
        titleRef.current?.focus({ preventScroll: true });
      });
    }
    wasOpen.current = open;
  }, [open, reducedMotion]);

  const s = worksSection;
  const hasWorks = works.length > 0;
  const canRotate = !reducedMotion && works.some((work) => work.images.length > 1);

  return (
    <div
      ref={panelRef}
      id={id}
      hidden={!open}
      role="region"
      aria-labelledby="trabajos-title"
      className="works-panel text-ink"
    >
      <header className="works-panel__head">
        <div className="min-w-0">
          <h2
            id="trabajos-title"
            ref={titleRef}
            tabIndex={-1}
            className="font-display text-[1.625rem] leading-tight tracking-[-0.02em] outline-none sm:text-[2rem]"
          >
            {s.title}
          </h2>
          {hasWorks && <p className="mt-2 text-muted">{s.intro}</p>}
        </div>
      </header>

      <div>
        {hasWorks ? (
          <ul className="works-list">
            {works.map((work, index) => (
              <WorkRow
                key={work.slug}
                work={work}
                index={index}
                rotate={open && canRotate && pageVisible}
                desktopHover={desktopHover}
              />
            ))}
          </ul>
        ) : (
          <div className="works-empty works-card" style={{ '--i': 0 } as CSSProperties}>
            <span aria-hidden="true" className="works-empty__icon">
              <FolderOpen className="size-6" strokeWidth={1.5} />
            </span>
            <p className="mt-6 font-display text-[1.375rem] leading-snug font-bold tracking-[-0.015em]">
              {s.emptyTitle}
            </p>
            <p className="mt-2 text-muted">{s.emptyText}</p>
            <WhatsAppButton variant="glass" icon message={whoSection.whatsappMessage} className="mt-8 w-full sm:w-auto">
              {s.emptyCta}
            </WhatsAppButton>
          </div>
        )}
      </div>
    </div>
  );
}

interface RowProps {
  work: Work;
  index: number;
  /** Se permite rotar (abierto, sin "reducir movimiento", pestaña visible). */
  rotate: boolean;
  desktopHover: boolean;
}

/**
 * Una fila por trabajo: la fila entera es el enlace al sitio en vivo.
 * En reposo (escritorio con mouse) la fila es baja y solo muestra el título;
 * con mouse encima o foco de teclado se agranda, se ilumina y aparecen las
 * capturas (columna del medio) y, a la derecha, el logo y la descripción.
 * En táctil se ve todo.
 * Nombre accesible = el texto visible + ", se abre en una pestaña nueva"
 * (oculto a la vista): así coincide con lo que se ve (WCAG 2.5.3), cosa
 * que un aria-label no garantiza.
 */
function WorkRow({ work, index, rotate, desktopHover }: RowProps) {
  const s = worksSection;
  const linkRef = useRef<HTMLAnchorElement>(null);
  const [current, setCurrent] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inView, setInView] = useState(false);

  // Táctil: rota solo mientras la miniatura está en pantalla.
  useEffect(() => {
    const link = linkRef.current;
    if (desktopHover || !link) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.5 });
    observer.observe(link);
    return () => observer.disconnect();
  }, [desktopHover]);

  const active = desktopHover ? hovered || focused : inView;
  const count = work.images.length;

  // Escritorio: cada vez que la fila se activa, arranca desde la home.
  useEffect(() => {
    if (desktopHover && active) setCurrent(0);
  }, [desktopHover, active]);

  useEffect(() => {
    if (!rotate || !active || count < 2) return;
    const timer = window.setInterval(() => setCurrent((value) => (value + 1) % count), ROTATION_MS);
    return () => window.clearInterval(timer);
  }, [rotate, active, count]);

  return (
    <li className="works-row-item" style={{ '--i': index } as CSSProperties}>
      <a
        ref={linkRef}
        className="works-row"
        href={work.url}
        target="_blank"
        rel="noopener noreferrer"
        onPointerEnter={(event) => event.pointerType === 'mouse' && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={(event) => setFocused(event.currentTarget.matches(':focus-visible'))}
        onBlur={() => setFocused(false)}
      >
        <span className="works-row__title font-display">{work.title}</span>
        <span className="works-row__media">
          {work.images.map((image, i) => (
            <img
              key={image.src}
              src={image.src}
              width={image.width}
              height={image.height}
              alt=""
              loading="lazy"
              decoding="async"
              className={i === current ? 'is-active' : undefined}
            />
          ))}
        </span>
        <span className="works-row__info">
          {work.logo && (
            <img
              className="works-row__logo"
              src={work.logo.src}
              width={work.logo.width}
              height={work.logo.height}
              alt=""
              loading="lazy"
              decoding="async"
            />
          )}
          <span className="eyebrow works-row__type">{work.type}</span>
          <span className="works-row__desc">{work.description}</span>
          <span className="works-row__cta">
            {s.visitLabel}
            <span className="sr-only">, {s.newTab}</span>
            <ArrowUpRight aria-hidden="true" className="size-4" strokeWidth={1.75} />
          </span>
        </span>
      </a>
    </li>
  );
}
