import { cssVar } from '../lib/style';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { headerCta, headerCtaStyle, nav } from '../config/site';
import { useActiveSection } from '../hooks/useActiveSection';
import { useFocusTrap } from '../hooks/useFocusTrap';
import Logo from './Logo';
import WhatsAppButton from './ui/WhatsAppButton';

const DESKTOP_QUERY = '(min-width: 64rem)';
const navIds = nav.map((item) => item.target);

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  // Mientras el hero (#inicio) está en pantalla, el header queda oculto.
  const [overHero, setOverHero] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useFocusTrap(headerRef, menuOpen);

  // Fondo translúcido al dejar el tope de la página.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // El header aparece recién cuando el hero terminó de salir por arriba
  // (su borde inferior pasa por debajo del alto del header).
  useEffect(() => {
    const heroEl = document.getElementById('inicio');
    if (!heroEl || !('IntersectionObserver' in window)) {
      setOverHero(false);
      return;
    }
    const headerH = headerRef.current?.offsetHeight ?? 72;
    const io = new IntersectionObserver(([entry]) => setOverHero(entry.isIntersecting), {
      rootMargin: `-${headerH}px 0px 0px 0px`,
      threshold: 0,
    });
    io.observe(heroEl);
    return () => io.disconnect();
  }, []);

  const closeMenu = useCallback((returnFocus: boolean) => {
    setMenuOpen(false);
    if (returnFocus) requestAnimationFrame(() => toggleRef.current?.focus());
  }, []);

  // Menú abierto: Escape cierra, el fondo no scrollea y al pasar a
  // escritorio se cierra solo.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeMenu(true);
    };
    const mq = window.matchMedia(DESKTOP_QUERY);
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) closeMenu(false);
    };
    document.addEventListener('keydown', onKey);
    mq.addEventListener('change', onChange);
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      mq.removeEventListener('change', onChange);
      document.documentElement.style.overflow = '';
    };
  }, [menuOpen, closeMenu]);

  const activeId = useActiveSection(navIds);

  // La capa translúcida con desenfoque aparece con un fundido de opacidad
  // (el blur en sí nunca se anima). Con el menú abierto, fondo sólido.
  const backdropOn = scrolled || menuOpen;
  const backdropBg = menuOpen ? 'bg-bg' : 'bg-bg/85 backdrop-blur-md';

  return (
    <header
      ref={headerRef}
      className={`site-header fixed inset-x-0 top-0 z-50 ${overHero && !menuOpen ? 'is-hidden' : ''}`}
    >
      {/* Fondo separado: el blur no puede estar en <header> porque
          convertiría al panel fijo del menú en hijo de un bloque contenedor. */}
      <div
        aria-hidden="true"
        className={`header-backdrop absolute inset-0 -z-10 border-b border-line ${backdropBg} ${backdropOn ? 'is-on' : ''}`}
      />

      <div className="container-site flex h-(--header-h) items-center justify-between gap-6">
        <a
          href="#inicio"
          className="-ml-1 inline-flex min-h-11 min-w-11 items-center rounded-sm px-1"
          onClick={() => menuOpen && closeMenu(false)}
        >
          {/* Escritorio: firma + STUDIO; celular: solo la firma. El alt "SANS Studio" es el nombre del enlace. */}
          <Logo variant="horizontal" height={44} mobileVariant="symbol" mobileHeight={40} />
        </a>

        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {nav.map((item) => (
              <li key={item.target}>
                <a
                  href={`#${item.target}`}
                  aria-current={activeId === item.target ? 'location' : undefined}
                  className="nav-link relative inline-flex min-h-11 items-center rounded-md px-3 text-[0.875rem] font-semibold text-muted hover:text-ink aria-[current=location]:text-ink"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          {/* Desde 768 px: CTA discreto (ghost o enlace, ver headerCtaStyle).
              En celular no va en el header: está al final del menú desplegable.
              Con el menú abierto se oculta, porque el panel ya tiene el suyo. */}
          <div className={`hidden md:flex ${menuOpen ? 'invisible' : ''}`}>
            <WhatsAppButton variant={headerCtaStyle} size="sm">
              {headerCta}
            </WhatsAppButton>
          </div>

          <button
            ref={toggleRef}
            type="button"
            className="-mr-2 inline-flex size-11 items-center justify-center rounded-md text-ink lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="menu-movil"
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => (menuOpen ? closeMenu(true) : setMenuOpen(true))}
          >
            {menuOpen ? (
              <X aria-hidden="true" className="size-6" strokeWidth={1.75} />
            ) : (
              <Menu aria-hidden="true" className="size-6" strokeWidth={1.75} />
            )}
          </button>
        </div>
      </div>

      {/* Menú móvil: visibility oculta el panel cerrado del teclado y de
          los lectores de pantalla, y permite animar la apertura. */}
      <div
        id="menu-movil"
        className={`mobile-menu fixed inset-x-0 top-(--header-h) bottom-0 overflow-y-auto bg-bg lg:hidden ${
          menuOpen ? 'is-open visible' : 'invisible'
        }`}
      >
        <nav aria-label="Menú móvil" className="container-site flex min-h-full flex-col pt-6 pb-10">
          <ul>
            {nav.map((item, index) => (
              <li key={item.target} className="mobile-menu__item border-b border-line" style={cssVar('--i', index)}>
                <a
                  href={`#${item.target}`}
                  onClick={() => closeMenu(false)}
                  className="flex min-h-16 items-center justify-between font-display text-[1.625rem] font-bold tracking-[-0.02em] text-ink transition-colors hover:text-accent"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          {/* Último elemento del menú: "Hablemos" bien visible, con contorno
              (el relleno queda reservado a la acción principal del hero y de contacto). */}
          <div className="mobile-menu__item mt-auto pt-10" style={cssVar('--i', nav.length)}>
            <WhatsAppButton variant="ghost" size="lg" icon className="w-full" onActivate={() => setMenuOpen(false)}>
              {headerCta}
            </WhatsAppButton>
          </div>
        </nav>
      </div>
    </header>
  );
}
