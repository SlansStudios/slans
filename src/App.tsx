import { skipLinkLabel } from './config/site';
import { ContactProvider } from './context/ContactContext';
import { useReveal } from './hooks/useReveal';
import { useInViewClass, useTilt } from './hooks/useFx';
import WhoWeAre from './components/WhoWeAre';
import Benefits from './components/Benefits';
import Contact from './components/Contact';
import Faq from './components/Faq';
import Footer from './components/Footer';
import Header from './components/Header';
import Hero from './components/Hero';
import Plans from './components/Plans';
import Process from './components/Process';
import Projects from './components/Projects';
import Services from './components/Services';
import ContactModal from './components/ui/ContactModal';

export default function App() {
  useReveal();
  useTilt();
  useInViewClass();

  return (
    <ContactProvider>
      <a
        href="#contenido"
        className="sr-only-focusable fixed top-3 left-3 z-[100] inline-flex min-h-11 items-center rounded-md bg-accent px-5 font-bold text-bg"
      >
        {skipLinkLabel}
      </a>

      <Header />

      <main id="contenido" tabIndex={-1} className="outline-none">
        <Hero />
        <Services />
        <WhoWeAre />
        <Benefits />
        <Process />
        <Projects />
        <Plans />
        <Faq />
        <Contact />
      </main>

      <Footer />
      <ContactModal />
    </ContactProvider>
  );
}
