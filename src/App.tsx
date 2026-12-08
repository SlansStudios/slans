import type { MouseEvent } from 'react';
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

/** El salto al contenido no cambia el hash (lo usa el ruteo): enfoca el <main> visible. */
function skipToMain(event: MouseEvent<HTMLAnchorElement>) {
  event.preventDefault();
  const main = document.getElementById('contenido');
  if (!main) return;
  main.focus({ preventScroll: true });
  main.scrollIntoView({ block: 'start' });
}

/**
 * Dos vistas (ver src/lib/route.ts):
 * - Inicio (#/): solo el banner, ocupa el primer pantallazo.
 * - Sitio (#/sitio): header, secciones y footer. Quiénes somos va primero,
 *   y después Proyectos, Servicios, Proceso, Preguntas y Contacto.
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

      {view === 'inicio' ? (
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
