import { useEffect, useRef, useState } from 'react';
import { projects, projectsSection, type CaseProject, type Project } from '../config/site';
import { revealStep } from '../lib/style';
import Testimonials from './Testimonials';
import { Button } from './ui/Button';
import CaseStudyModal from './ui/CaseStudyModal';
import LabModal from './ui/LabModal';
import Section, { SectionHeader } from './ui/Section';

/** Cada cuánto cambia la captura del proyecto abierto. */
const ROTATION_MS = 1000;
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
/** Lo que dura la apertura/cierre de un proyecto (igual que en index.css). */
const TOGGLE_MS = 500;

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
 * Mientras se abre o se cierra un proyecto, el botón tocado queda quieto en
 * la pantalla: si se cierra uno de más arriba, la página acompaña con el
 * scroll y el contenido no "salta" bajo el dedo o el puntero. Si la persona
 * scrollea en ese momento, se deja de compensar.
 */
function keepInPlace(el: HTMLElement) {
  const top = el.getBoundingClientRect().top;
  const end = performance.now() + TOGGLE_MS + 150;
  let stopped = false;
  const stop = () => (stopped = true);
  window.addEventListener('wheel', stop, { once: true, passive: true });
  window.addEventListener('touchstart', stop, { once: true, passive: true });
  const step = () => {
    if (stopped) return;
    const delta = el.getBoundingClientRect().top - top;
    if (Math.abs(delta) > 0.5) window.scrollBy({ top: delta, behavior: 'instant' });
    if (performance.now() < end) requestAnimationFrame(step);
    else {
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
    }
  };
  requestAnimationFrame(step);
}

/**
 * Proyectos (#/sitio/proyectos): sección propia, entre Quiénes somos y
 * Servicios. Listado editorial separado por líneas finas, en forma de
 * acordeón: todos arrancan cerrados y solo puede haber uno abierto a la
 * vez. Cada proyecto es un botón (aria-expanded / aria-controls): funciona
 * con clic, toque y teclado; el hover solo ilumina, nunca abre ni cierra.
 * "Ver proyecto" abre el caso de estudio (CaseStudyModal); Slans Lab (route)
 * abre la ventana del Lab (LabModal) en lugar de cambiar de página.
 * Debajo del listado van los testimonios en video (Testimonials.tsx).
 * Todos los datos vienen de `projects` (src/config/site.ts).
 */
export default function Projects() {
  const [openId, setOpenId] = useState<string | null>(null);
  const [caseProject, setCaseProject] = useState<CaseProject | null>(null);
  const [labOpen, setLabOpen] = useState(false);
  const openerRef = useRef<HTMLElement | null>(null);
  const reducedMotion = useMediaQuery(REDUCED_MOTION);
  const pageVisible = usePageVisible();

  if (projects.length === 0) return null;

  const toggle = (id: string, button: HTMLElement) => {
    setOpenId((current) => (current === id ? null : id));
    keepInPlace(button);
  };

  const s = projectsSection;

  return (
    <Section id="proyectos" labelledBy="proyectos-title" divider>
      <SectionHeader id="proyectos-title" title={s.title} intro={s.intro} />

      <ul className="proj-list mt-12 md:mt-16">
        {projects.map((project, index) => (
          <ProjectItem
            key={project.id}
            project={project}
            index={index}
            open={openId === project.id}
            canRotate={!reducedMotion && pageVisible}
            onToggle={toggle}
            onView={(opener) => {
              openerRef.current = opener;
              if (project.route !== undefined) setLabOpen(true);
              else setCaseProject(project);
            }}
          />
        ))}
      </ul>

      <Testimonials />

      <CaseStudyModal project={caseProject} onClose={() => setCaseProject(null)} returnFocusRef={openerRef} />
      <LabModal open={labOpen} onClose={() => setLabOpen(false)} returnFocusRef={openerRef} />
    </Section>
  );
}

interface ItemProps {
  project: Project;
  index: number;
  open: boolean;
  /** Se permite rotar (sin "reducir movimiento" y con la pestaña visible). */
  canRotate: boolean;
  onToggle: (id: string, button: HTMLElement) => void;
  onView: (opener: HTMLElement) => void;
}

/**
 * Un proyecto del listado. Cerrado: nombre y "+". Abierto: fondo violeta muy
 * oscuro, "−", y debajo (celular) o en dos columnas a la derecha (escritorio)
 * la etiqueta, las capturas que rotan, la descripción y "Ver proyecto".
 * Las capturas rotan solo si el proyecto está abierto y en pantalla.
 */
function ProjectItem({ project, index, open, canRotate, onToggle, onView }: ItemProps) {
  const s = projectsSection;
  const buttonId = `proyecto-${project.id}-boton`;
  const panelId = `proyecto-${project.id}-panel`;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [inView, setInView] = useState(false);
  const count = project.images.length;

  // Al abrirse: vuelve a la home y precarga las capturas (no parpadean al rotar).
  useEffect(() => {
    if (!open) return;
    setCurrent(0);
    for (const image of project.images) {
      const img = new Image();
      img.src = image.src;
      img.decode().catch(() => {});
    }
  }, [open, project.images]);

  useEffect(() => {
    const media = mediaRef.current;
    if (!open || !media) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.3 });
    observer.observe(media);
    return () => {
      observer.disconnect();
      setInView(false);
    };
  }, [open]);

  useEffect(() => {
    if (!open || !inView || !canRotate || count < 2) return;
    const timer = window.setInterval(() => setCurrent((value) => (value + 1) % count), ROTATION_MS);
    return () => window.clearInterval(timer);
  }, [open, inView, canRotate, count]);

  return (
    // Estado en data-open y no en className: useReveal agrega la clase is-visible
    // al <li> y React la borraría al cambiar className.
    <li className="proj-item" data-open={open || undefined} data-reveal style={revealStep(index)}>
      <h3 className="proj-item__head">
        <button
          ref={buttonRef}
          id={buttonId}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={(event) => onToggle(project.id, event.currentTarget)}
          className="proj-toggle"
        >
          <span className="proj-toggle__name">{project.name}</span>
          <span aria-hidden="true" className="proj-toggle__icon" />
        </button>
      </h3>

      <div id={panelId} role="region" aria-labelledby={buttonId} className="proj-panel">
        <div className="proj-panel__clip">
          <div className="proj-body">
            <div className="proj-body__meta">
              {project.logo && (
                <img
                  className="proj-body__logo"
                  src={project.logo.src}
                  width={project.logo.width}
                  height={project.logo.height}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              )}
              <p className="eyebrow proj-body__type">{project.type}</p>
            </div>

            {/* Capturas decorativas en el listado: el caso de estudio las describe */}
            <div ref={mediaRef} className="proj-media" aria-hidden="true">
              {project.images.map((image, i) => (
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
            </div>

            <div className="proj-body__info">
              {project.service && <p className="proj-body__service">{project.service}</p>}
              <p className="proj-body__desc">{project.description}</p>
              {project.route !== undefined ? (
                <Button
                  aria-haspopup="dialog"
                  onClick={(event) => onView(event.currentTarget)}
                  className="proj-body__cta"
                >
                  {project.routeLabel}
                </Button>
              ) : (
                <Button
                  aria-haspopup="dialog"
                  onClick={(event) => onView(event.currentTarget)}
                  className="proj-body__cta"
                >
                  {s.viewLabel}
                  <span className="sr-only">: {project.name}</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}
