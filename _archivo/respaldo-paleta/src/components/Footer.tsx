import { brand, footer, nav, services } from '../config/site';
import Logo from './Logo';
import WhatsAppButton from './ui/WhatsAppButton';

const linkClass =
  // 44 px de alto en táctiles (hasta 1024 px); en escritorio basta con 36 px.
  'inline-flex min-h-11 min-w-11 items-center text-muted transition-colors duration-200 hover:text-ink lg:min-h-9';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-[var(--section-y)] border-t border-line">
      <div className="container-site">
        <div className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8 lg:py-20">
          <div className="sm:col-span-2 lg:col-span-4">
            <a href="#inicio" className="-ml-1 inline-flex min-h-11 items-center rounded-sm px-1">
              <Logo variant="horizontal" height={80} />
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
                  <a href={`#${item.target}`} className={linkClass}>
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
                <li key={service.number}>
                  <a href="#servicios" className={linkClass}>
                    {service.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="eyebrow text-muted">{footer.contactTitle}</h2>
            <div className="mt-4">
              <WhatsAppButton asText>{footer.contactCta}</WhatsAppButton>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-line py-8 text-[0.875rem] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} <span translate="no">{brand.name}</span>. {footer.rights}
          </p>
          <p>{brand.footerLine}</p>
        </div>
      </div>
    </footer>
  );
}
