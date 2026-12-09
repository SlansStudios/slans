import { lazy, Suspense, type MouseEvent } from 'react';
import { skipLinkLabel } from './config/site';
import { ContactProvider } from './context/ContactContext';
import { useReveal } from './hooks/useReveal';
import { useInViewClass } from './hooks/useFx';
import { useMotionEscape } from './lib/motion';
import { useViewRouter } from './lib/route';
import WhoWeAre from './components/WhoWeAre';
import Contact from './components/Contact';
import Faq from './components/Faq';
import Footer from './components/Footer';
import Header from './components/Header';
import Hero from './components/Hero';
import Process from './components/Process';
import Projects from './components/Projects';
import Services from './components/Services';
import ContactModal from './components/ui/ContactModal';

// Slans Lab y sus bocetos: archivos aparte, se descargan solo al visitarlos.
const LabPage = lazy(() => import('./lab/LabPage'));
const ScrollLateral = lazy(() => import('./lab/ScrollLateral'));
const Coffee = lazy(() => import('./lab/Coffee'));
// TEMPORAL: vista de desarrollo de la pieza 6; en producción la ruta no existe y no se empaqueta.
const FirmaDeLuz = import.meta.env.DEV ? lazy(() => import('./lab/FirmaDeLuz')) : null;

/** El salto al contenido no cambia el hash (lo usa el ruteo): enfoca el <main> visible. */
function skipToMain(event: MouseEvent<HTMLAnchorElement>) {
  event.preventDefault();
  const main = document.getElementById('contenido');
  if (!main) return;
  main.focus({ preventScroll: true });
  main.scrollIntoView({ block: 'start' });
}

/**
 * Vistas (ver src/lib/route.ts):
 * - Inicio (#/): solo el banner, ocupa el primer pantallazo.
 * - Sitio (#/sitio): header, secciones y footer. Quiénes somos va primero,
 *   y después Proyectos, Servicios, Proceso, Preguntas y Contacto.
 * - Lab (#/lab) y sus bocetos (#/lab/scroll-lateral, #/lab/coffee): páginas
 *   propias, sin el header ni el footer del sitio.
 * Al pasar de una a otra, la nueva entra con un fundido y un leve
 * desplazamiento (opacity + translate; nada con "reducir movimiento").
 */
export default function App() {
  const route = useViewRouter();
  const { view } = route;
  const animate = route.from !== undefined && route.from !== view;

  useReveal(view);
  useInViewClass(view);
  useMotionEscape();

  return (
    <ContactProvider>
      <a
        href="#contenido"
        onClick={skipToMain}
        className="sr-only-focusable fixed top-3 left-3 z-[100] inline-flex min-h-11 items-center rounded-md bg-accent px-5 font-bold text-bg"
      >
        {skipLinkLabel}
      </a>

      {/* Aviso para lectores de pantalla al volver a una vista con Atrás/Adelante */}
      <p id="anuncio-vista" role="status" className="sr-only" />

      {view === 'lab' || view === 'lab-scroll' || view === 'lab-coffee' || view === 'lab-luz' ? (
        <div key={view} className={animate ? 'view-enter' : undefined}>
          <main id="contenido" tabIndex={-1} className="outline-none">
            {/* Mientras descarga: solo el fondo (no hay salto, son instantes) */}
            <Suspense fallback={<div className="min-h-svh bg-lab-bg" />}>
              {view === 'lab' && <LabPage focusOnMount={route.from !== undefined} />}
              {view === 'lab-scroll' && <ScrollLateral focusOnMount={route.from !== undefined} />}
              {view === 'lab-coffee' && <Coffee focusOnMount={route.from !== undefined} />}
              {view === 'lab-luz' && FirmaDeLuz && <FirmaDeLuz focusOnMount={route.from !== undefined} />}
            </Suspense>
          </main>
        </div>
      ) : view === 'inicio' ? (
        <div key="inicio" className={animate ? 'view-enter' : undefined}>
          <main id="contenido" tabIndex={-1} className="outline-none">
            <Hero />
          </main>
        </div>
      ) : (
        <>
          {/* El header (fijo) queda fuera del contenedor que se desplaza */}
          <Header className={animate ? 'view-fade' : undefined} />
          <div key="sitio" className={animate ? 'view-enter' : undefined}>
            <main id="contenido" tabIndex={-1} className="outline-none">
              <WhoWeAre />
              <Projects />
              <Services />
              <Process />
              <Faq />
              <Contact />
            </main>
            <Footer />
          </div>
        </>
      )}

      <ContactModal />
    </ContactProvider>
  );
}
