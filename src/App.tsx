import { lazy, Suspense, type MouseEvent } from 'react';
import { skipLinkLabel } from './config/site';
import { useReveal } from './hooks/useReveal';
import { useInViewClass } from './hooks/useFx';
import { useMotionEscape } from './lib/motion';
import { useViewRouter } from './lib/route';
import CookieConsent from './components/CookieConsent';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import LogoTransition from './components/LogoTransition';
import WhoWeAre from './components/WhoWeAre';
import Contact from './components/Contact';
import Faq from './components/Faq';
import Footer from './components/Footer';
import Header from './components/Header';
import Hero from './components/Hero';
import Process from './components/Process';
import Projects from './components/Projects';
import Services from './components/Services';

// Slans Lab y sus bocetos: archivos aparte, se descargan solo al visitarlos.
const LabPage = lazy(() => import('./lab/LabPage'));
const ScrollLateral = lazy(() => import('./lab/ScrollLateral'));
// TEMPORAL: vista de desarrollo de la pieza 6; en producción la ruta no existe y no se empaqueta.
const FirmaDeLuz = import.meta.env.DEV ? lazy(() => import('./lab/FirmaDeLuz')) : null;

/** El salto al contenido no cambia la dirección (la usa el ruteo): enfoca el <main> visible. */
function skipToMain(event: MouseEvent<HTMLAnchorElement>) {
  event.preventDefault();
  const main = document.getElementById('contenido');
  if (!main) return;
  main.focus({ preventScroll: true });
  main.scrollIntoView({ block: 'start' });
}

/**
 * Vistas (ver src/lib/route.ts):
 * - Inicio (/): solo el banner, ocupa el primer pantallazo.
 * - Sitio (/sitio): header, secciones y footer. Quiénes somos va primero,
 *   y después Proyectos, Servicios, Proceso, Preguntas y Contacto.
 * - Lab (/lab) y sus bocetos (/lab/scroll-lateral): páginas
 *   propias. /lab lleva el header del sitio; los bocetos, no.
 * Al pasar de una a otra, la nueva entra con un fundido y un leve
 * desplazamiento (opacity + translate; nada con "reducir movimiento"). El logo
 * hacia el Inicio tiene su propia transición (LogoTransition.tsx).
 */
export default function App() {
  const route = useViewRouter();
  const { view } = route;
  const animate = route.from !== undefined && route.from !== view && !route.porLogo;
  // Entre el sitio y el Lab el header es el mismo: queda quieto, sin fundido.
  const fadeHeader = animate && route.from !== 'sitio' && route.from !== 'lab';

  useReveal(view);
  useInViewClass(view);
  useMotionEscape();

  return (
    <>
      <a
        href="#contenido"
        onClick={skipToMain}
        className="sr-only-focusable fixed top-3 left-3 z-[100] inline-flex min-h-11 items-center rounded-md bg-accent px-5 font-bold text-bg"
      >
        {skipLinkLabel}
      </a>

      {/* Aviso para lectores de pantalla al volver a una vista con Atrás/Adelante */}
      <p id="anuncio-vista" role="status" className="sr-only" />
      <CookieConsent />
      <LogoTransition />

      {view === 'lab' || view === 'lab-scroll' || view === 'lab-luz' ? (
        <>
          {/* Con key propia: al pasar al sitio, el header se crea de nuevo y vuelve a detectar las secciones */}
          {view === 'lab' && (
            <Header key="header-lab" current="proyectos" className={fadeHeader ? 'view-fade' : undefined} />
          )}
          <div key={view} className={animate ? 'view-enter' : undefined}>
            <main id="contenido" tabIndex={-1} className="outline-none">
              {/* Mientras descarga: solo el fondo (no hay salto, son instantes) */}
              <Suspense fallback={<div className="min-h-svh bg-lab-bg" />}>
                {view === 'lab' && <LabPage focusOnMount={route.from !== undefined} />}
                {view === 'lab-scroll' && <ScrollLateral focusOnMount={route.from !== undefined} />}
                {view === 'lab-luz' && FirmaDeLuz && <FirmaDeLuz focusOnMount={route.from !== undefined} />}
              </Suspense>
            </main>
          </div>
        </>
      ) : view === 'inicio' ? (
        <div key="inicio" className={animate ? 'view-enter' : undefined}>
          <main id="contenido" tabIndex={-1} className="outline-none">
            <Hero />
          </main>
        </div>
      ) : (
        <>
          {/* El header (fijo) queda fuera del contenedor que se desplaza */}
          <Header className={fadeHeader ? 'view-fade' : undefined} />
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
          <FloatingWhatsApp />
        </>
      )}
    </>
  );
}
