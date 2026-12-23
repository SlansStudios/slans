import { analytics } from '../config/site';

/**
 * Consentimiento de medición. Sin aceptación, no se carga nada de terceros.
 * Guarda 'si' o 'no' en localStorage (clave analytics.consentKey).
 */
export type Consent = 'si' | 'no' | null;

type Fbq = ((...args: unknown[]) => void) & { callMethod?: (...args: unknown[]) => void; queue?: unknown[][]; loaded?: boolean; version?: string; push?: unknown };
declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

export const REOPEN_EVENT = 'slans:abrir-cookies';

export function getConsent(): Consent {
  try {
    const v = localStorage.getItem(analytics.consentKey);
    return v === 'si' || v === 'no' ? v : null;
  } catch {
    return null;
  }
}

export function setConsent(value: 'si' | 'no') {
  try {
    localStorage.setItem(analytics.consentKey, value);
  } catch {
    /* sin almacenamiento: la elección vale solo para esta visita */
  }
  if (value === 'si') loadPixel();
  else {
    // Al rechazar: se borran las cookies del Pixel que Meta dejó en este sitio.
    clearPixelCookies();
    if (window.fbq) location.reload(); // para cortar el seguimiento ya cargado
  }
}

/** Carga el Meta Pixel una sola vez (solo con consentimiento). */
export function loadPixel() {
  if (window.fbq || !analytics.metaPixelId) return;
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue!.push(args);
  } as Fbq;
  window.fbq = fbq;
  window._fbq = fbq;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = '2.0';
  fbq.queue = [];
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.appendChild(script);
  fbq('init', analytics.metaPixelId);
  fbq('track', 'PageView');
}

/** Evento de conversión (p. ej. 'Lead'); no hace nada si no hay consentimiento. */
export function track(event: string) {
  window.fbq?.('track', event);
}

/** Borra las cookies del Pixel de Meta (_fbp, _fbc) de este sitio. Las de facebook.com las maneja Meta. */
export function clearPixelCookies() {
  const hosts = [location.hostname, `.${location.hostname}`, `.${location.hostname.replace(/^www\./, '')}`];
  for (const name of ['_fbp', '_fbc']) {
    for (const domain of hosts) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${domain}`;
    }
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  }
}
