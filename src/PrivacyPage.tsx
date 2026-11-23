import { ArrowLeft } from 'lucide-react';
import { skipLinkLabel } from './config/site';
import { ContactProvider } from './context/ContactContext';
import Footer from './components/Footer';
import Logo from './components/Logo';
import PrivacyPolicy from './components/PrivacyPolicy';
import ContactModal from './components/ui/ContactModal';

/**
 * Página /privacidad/: misma estética que la landing, sin efectos de
 * movimiento. Header simple (no fijo) con el logo y "Volver al inicio".
 */
export default function PrivacyPage() {
  return (
    <ContactProvider>
      <a
        href="#contenido"
        className="sr-only-focusable fixed top-3 left-3 z-[100] inline-flex min-h-11 items-center rounded-md bg-accent px-5 font-bold text-bg"
      >
        {skipLinkLabel}
      </a>

      <header className="border-b border-line">
        <div className="container-site flex h-(--header-h) items-center justify-between gap-6">
          <a href="/" className="-ml-1 inline-flex min-h-11 min-w-11 items-center rounded-sm px-1">
            <Logo variant="symbol" height={40} mobileVariant="horizontal" mobileHeight={44} />
          </a>
          <a
            href="/"
            className="group/back inline-flex min-h-11 items-center gap-2 rounded-sm px-1 text-[0.875rem] font-semibold text-accent-strong underline decoration-transparent underline-offset-[6px] hover:decoration-accent-strong"
          >
            <ArrowLeft
              aria-hidden="true"
              className="size-4 transition-transform duration-200 group-hover/back:-translate-x-0.5"
              strokeWidth={1.75}
            />
            Volver al inicio
          </a>
        </div>
      </header>

      <main id="contenido" tabIndex={-1} className="outline-none">
        <div className="container-site section-y">
          <PrivacyPolicy />
        </div>
      </main>

      <Footer base="/" showMotionNote={false} />
      <ContactModal />
    </ContactProvider>
  );
}
