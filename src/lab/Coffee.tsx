import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ChevronLeft, ChevronRight, Coffee as CoffeeIcon, Pause, Play } from 'lucide-react';
import { labHref } from '../lib/route';
import { useFocusHeading, useReducedMotion, type ViewProps } from './shared';
import './coffee.css';

/**
 * Boceto: Slans Coffee (#/lab/coffee). Tienda de café en negro con tintes
 * verdes (verde oliva --color-coffee-accent). Portada con frase y carrusel,
 * productos y extras. Es un boceto: no hay carrito; "Agregar" solo avisa.
 * Productos y precios son de ejemplo.
 */

interface Origin {
  id: string;
  country: string;
  name: string;
  notes: string;
  process: string;
  /** Tinte del paquete (decorativo). */
  tint: string;
}

const origins: Origin[] = [
  { id: 'etiopia', country: 'Etiopía', name: 'Yirgacheffe', notes: 'Jazmín, durazno y té negro', process: 'Lavado', tint: '#3a4a2a' },
  { id: 'colombia', country: 'Colombia', name: 'Huila', notes: 'Caramelo, manzana roja y cacao', process: 'Lavado', tint: '#4a3f26' },
  { id: 'brasil', country: 'Brasil', name: 'Cerrado', notes: 'Chocolate con leche, nuez y miel', process: 'Natural', tint: '#2f3a33' },
  { id: 'kenia', country: 'Kenia', name: 'Nyeri', notes: 'Grosella, pomelo y panela', process: 'Lavado', tint: '#40452a' },
];

interface Product {
  id: string;
  name: string;
  origin: string;
  notes: string;
  size: string;
  price: string;
  tint: string;
}

const products: Product[] = [
  { id: 'yirgacheffe', name: 'Yirgacheffe', origin: 'Etiopía', notes: 'Floral y frutal', size: '250 g', price: '$ 14.900', tint: '#3a4a2a' },
  { id: 'huila', name: 'Huila', origin: 'Colombia', notes: 'Dulce y balanceado', size: '250 g', price: '$ 12.900', tint: '#4a3f26' },
  { id: 'cerrado', name: 'Cerrado', origin: 'Brasil', notes: 'Chocolate y nuez', size: '250 g', price: '$ 11.500', tint: '#2f3a33' },
  { id: 'nyeri', name: 'Nyeri', origin: 'Kenia', notes: 'Cítrico e intenso', size: '250 g', price: '$ 15.900', tint: '#40452a' },
  { id: 'blend', name: 'Blend de la casa', origin: 'Brasil y Colombia', notes: 'Para todos los días', size: '500 g', price: '$ 19.900', tint: '#33402b' },
  { id: 'decaf', name: 'Descafeinado', origin: 'Colombia', notes: 'Suave, con cacao', size: '250 g', price: '$ 13.500', tint: '#2b3328' },
];

const extras = [
  {
    title: 'Suscripción mensual',
    text: 'Un café distinto cada mes, tostado la semana del envío. Pausás o cancelás cuando quieras.',
  },
  {
    title: 'Molienda a pedido',
    text: 'En grano o molido para tu cafetera: espresso, filtro, prensa francesa o moka.',
  },
  {
    title: 'Envíos a todo el país',
    text: 'Despachamos dos veces por semana, en bolsas con válvula para que llegue fresco.',
  },
];

const AUTOPLAY_MS = 5000;

/** Paquete de café dibujado con CSS (decorativo). */
function Bag({ tint, label, size = 'md' }: { tint: string; label: string; size?: 'md' | 'lg' }) {
  return (
    <span className={`cf-bag cf-bag--${size}`} style={{ '--tint': tint } as CSSProperties} aria-hidden="true">
      <span className="cf-bag__top" />
      <span className="cf-bag__label">
        <span className="cf-bag__brand">Slans Coffee</span>
        <span className="cf-bag__name">{label}</span>
      </span>
    </span>
  );
}

function Carousel() {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hold, setHold] = useState(false); // mouse encima o foco adentro
  const count = origins.length;
  const auto = playing && !reduced;

  useEffect(() => {
    if (!auto || hold) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % count), AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [auto, hold, index, count]);

  const go = (i: number) => setIndex((i + count) % count);

  return (
    <section
      className="cf-carousel"
      aria-roledescription="carrusel"
      aria-label="Cafés de la semana"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHold(false);
      }}
    >
      {/* Con autoplay no se anuncia cada cambio; con los botones, sí */}
      <div className="cf-carousel__track" aria-live={auto ? 'off' : 'polite'}>
        {origins.map((o, i) => (
          <div
            key={o.id}
            className="cf-slide"
            role="group"
            aria-roledescription="diapositiva"
            aria-label={`${i + 1} de ${count}: ${o.country}, ${o.name}`}
            data-active={i === index || undefined}
            style={{ '--tint': o.tint } as CSSProperties}
          >
            <Bag tint={o.tint} label={o.name} size="lg" />
            <div className="cf-slide__text">
              <p className="cf-slide__country">{o.country}</p>
              <p className="cf-slide__name">{o.name}</p>
              <p className="cf-slide__notes">{o.notes}</p>
              <p className="cf-slide__process">Proceso {o.process.toLowerCase()}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="cf-carousel__controls">
        <button type="button" className="cf-icon-btn" onClick={() => go(index - 1)} aria-label="Café anterior">
          <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={1.75} />
        </button>
        <div className="cf-dots">
          {origins.map((o, i) => (
            <button
              key={o.id}
              type="button"
              className="cf-dot"
              aria-label={`Ver ${o.country}, ${o.name}`}
              aria-current={i === index || undefined}
              onClick={() => go(i)}
            />
          ))}
        </div>
        <button type="button" className="cf-icon-btn" onClick={() => go(index + 1)} aria-label="Café siguiente">
          <ChevronRight aria-hidden="true" className="size-5" strokeWidth={1.75} />
        </button>
        {!reduced && (
          <button
            type="button"
            className="cf-icon-btn cf-carousel__play"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pausar el carrusel' : 'Reanudar el carrusel'}
          >
            {playing ? (
              <Pause aria-hidden="true" className="size-4" strokeWidth={1.75} />
            ) : (
              <Play aria-hidden="true" className="size-4" strokeWidth={1.75} />
            )}
          </button>
        )}
      </div>
    </section>
  );
}

export default function Coffee({ focusOnMount }: ViewProps) {
  useFocusHeading('coffee-title', focusOnMount);
  const [notice, setNotice] = useState('');
  const noticeTimer = useRef(0);

  useEffect(() => () => window.clearTimeout(noticeTimer.current), []);

  const add = (name: string) => {
    window.clearTimeout(noticeTimer.current);
    setNotice('');
    // Vaciar y volver a escribir: se anuncia aunque se repita el mismo texto.
    window.setTimeout(() => setNotice(`${name}: este es un boceto, el carrito no está activo.`), 30);
    noticeTimer.current = window.setTimeout(() => setNotice(''), 4000);
  };

  // En este sitio el hash es la ruta: los enlaces internos son botones que scrollean.
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
    const heading = el.querySelector<HTMLElement>('h2');
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    }
  };

  return (
    <div className="cf">
      <header className="cf-top">
        <p className="cf-logo">
          <CoffeeIcon aria-hidden="true" className="size-5" strokeWidth={1.75} />
          Slans Coffee
        </p>
        <nav className="cf-nav" aria-label="Secciones">
          <button type="button" onClick={() => scrollTo('cf-cafes')}>
            Cafés
          </button>
          <button type="button" onClick={() => scrollTo('cf-extras')}>
            Extras
          </button>
        </nav>
        <span className="cf-tag">Boceto · Slans Lab</span>
        <a className="cf-back" href={labHref}>
          Volver al Lab
        </a>
      </header>

      <section className="cf-hero" aria-labelledby="coffee-title">
        <div className="cf-hero__text">
          <p className="cf-eyebrow">Tostado en pequeños lotes</p>
          <h1 id="coffee-title" className="cf-hero__title">
            Café de especialidad, tostado esta semana.
          </h1>
          <p className="cf-hero__lead">
            Granos de origen único, elegidos por temporada y tostados para resaltar lo que cada finca hace mejor.
          </p>
          <button type="button" className="cf-btn" onClick={() => scrollTo('cf-cafes')}>
            Ver cafés
          </button>
        </div>
        <Carousel />
      </section>

      <section id="cf-cafes" className="cf-section" aria-labelledby="cf-cafes-title">
        <div className="cf-section__head">
          <h2 id="cf-cafes-title" className="cf-h2">
            Nuestros cafés
          </h2>
          <p className="cf-muted">Precios de ejemplo: esta tienda es un boceto.</p>
        </div>
        <ul className="cf-products">
          {products.map((p) => (
            <li key={p.id} className="cf-product">
              <div className="cf-product__media">
                <Bag tint={p.tint} label={p.name} />
              </div>
              <div className="cf-product__body">
                <h3 className="cf-product__name">{p.name}</h3>
                <p className="cf-muted">
                  {p.origin} · {p.notes}
                </p>
                <div className="cf-product__row">
                  <p className="cf-product__price">
                    {p.price} <span className="cf-muted">/ {p.size}</span>
                  </p>
                  <button type="button" className="cf-btn cf-btn--small" onClick={() => add(p.name)}>
                    Agregar<span className="sr-only">: {p.name}</span>
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="cf-extras" className="cf-section" aria-labelledby="cf-extras-title">
        <h2 id="cf-extras-title" className="cf-h2">
          Extras
        </h2>
        <ul className="cf-extras">
          {extras.map((e, i) => (
            <li key={e.title} className="cf-extra">
              <span className="cf-extra__num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="cf-extra__title">{e.title}</h3>
              <p className="cf-muted">{e.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <footer className="cf-footer">
        <p>Slans Coffee es un boceto de diseño de Slans Studio. No es una tienda real.</p>
      </footer>

      <p className="cf-toast" role="status" data-show={notice ? '' : undefined}>
        {notice}
      </p>
    </div>
  );
}
