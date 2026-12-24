import { useRef } from 'react';
import { MapPin } from 'lucide-react';
import { brand, contact, footer, nav, privacy, services } from '../config/site';
import { REOPEN_EVENT } from '../lib/consent';
import { usePieTransicion } from '../lib/pieTransicion';
import { inicioHref, sitioHref } from '../lib/route';
import Logo from './Logo';
import InstagramSpot from './ui/InstagramSpot';
import WhatsAppButton from './ui/WhatsAppButton';

const linkClass =
  // 44 px de alto en táctiles (hasta 1024 px); en escritorio basta con 36 px.
  'inline-flex min-h-11 min-w-11 items-center text-ink underline decoration-transparent underline-offset-[6px] transition-colors duration-200 hover:decoration-current lg:min-h-9';

/**
 * Pie: fondo violeta en degradé con letra negra. Adentro de .site-footer los
 * colores de texto, íconos y líneas pasan a los tokens --footer-* (index.css).
 * La primera vez que se llega, espera negro con letras violetas y el violeta sube
 * hasta cubrirlo (src/lib/pieTransicion.ts).
 */
export default function Footer() {
  const year = new Date().getFullYear();
  const ref = useRef<HTMLElement>(null);
  usePieTransicion(ref);

  return (
    <footer ref={ref} className="site-footer mt-[var(--section-y)]">
      <div className="container-site">
        <div className="grid gap-12 pb-16 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8 lg:pb-20">
          <div className="sm:col-span-2 lg:col-span-4">
            <a href={inicioHref} data-logo className="-ml-1 inline-flex min-h-11 items-center rounded-sm px-1">
              <span data-pie-logo="" className="relative block">
                <Logo variant="horizontal" height={80} mobileVariant="vertical" mobileHeight={160} />
                {/* Copia negra: solo se ve durante la transición, destapada por el violeta */}
                <span aria-hidden="true" className="site-footer__logo-negro">
                  <Logo variant="horizontal" height={80} mobileVariant="vertical" mobileHeight={160} decorative />
                </span>
              </span>
            </a>
            <p className="mt-4 font-display text-[1.25rem] font-bold tracking-[-0.015em]">{brand.slogan}</p>
          </div>

          <nav aria-labelledby="footer-nav" className="lg:col-span-2 lg:col-start-6">
            <h2 id="footer-nav" className="eyebrow text-muted">
              {footer.navTitle}
            </h2>
            <ul className="mt-4">
              {nav.map((item) => (
                <li key={item.target}>
                  <a href={sitioHref(item.target)} className={linkClass}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-2">
            <h2 className="eyebrow text-muted">{footer.servicesTitle}</h2>
            <ul className="mt-4">
              {services.map((service) => (
                <li key={service.id}>
                  <a href={sitioHref(`servicio-${service.id}`)} className={linkClass}>
                    {service.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="eyebrow text-muted">{footer.contactTitle}</h2>
            <ul className="mt-4">
              {contact.email.trim() && (
                <li>
                  <a href={`mailto:${contact.email}`} className={`${linkClass} break-all`}>
                    {contact.email}
                  </a>
                </li>
              )}
              <li>
                <WhatsAppButton asText>{footer.contactCta}</WhatsAppButton>
              </li>
              {contact.instagramUrl.trim() && (
                <li>
                  <InstagramSpot className="lg:min-h-9" />
                </li>
              )}
              <li className="flex min-h-11 items-center gap-2 lg:min-h-9">
                <MapPin aria-hidden="true" className="size-4 shrink-0 text-accent" strokeWidth={1.75} />
                {contact.location}
              </li>
            </ul>
          </div>
        </div>

        <div data-pie-linea="" className="flex flex-col gap-3 border-t border-line py-8 text-[0.875rem] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} <span translate="no">{brand.name}</span>. {footer.rights}
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
            <a href={privacy.path} className={`${linkClass} lg:min-h-9`}>
              {privacy.footerLabel}
            </a>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event(REOPEN_EVENT))}
              className={`${linkClass} lg:min-h-9`}
            >
              Preferencias de cookies
            </button>
            <p>{brand.footerLine}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
