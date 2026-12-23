import { useEffect, useState } from 'react';
import { privacy } from '../config/site';
import { REOPEN_EVENT, getConsent, loadPixel, setConsent } from '../lib/consent';
import { Button } from './ui/Button';

/**
 * Llama a `fn` cuando no hay pantalla de bienvenida (html[data-splash]) y pasó
 * un instante: tapado por el violeta, el toque que la saltea podría caer en
 * "Aceptar" sin que la persona lo vea.
 */
function afterSplash(fn: () => void) {
  const html = document.documentElement;
  if (html.dataset.splash === undefined) {
    fn();
    return () => {};
  }
  let timer = 0;
  const observer = new MutationObserver(() => {
    if (html.dataset.splash !== undefined) return;
    observer.disconnect();
    timer = window.setTimeout(fn, 600);
  });
  observer.observe(html, { attributeFilter: ['data-splash'] });
  return () => {
    observer.disconnect();
    window.clearTimeout(timer);
  };
}

/**
 * Aviso de medición. Hasta que la persona acepte, no se carga el Meta Pixel.
 * Va a 4.5rem del borde: abajo a la derecha Netlify pone su cartel ("Powered by
 * Netlify", 64 px) y en celular tapaba "Rechazar".
 * Se puede cambiar la elección desde "Preferencias de cookies" del pie.
 */
export default function CookieConsent() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const current = getConsent();
    if (current === 'si') loadPixel();
    const cancel = current === null ? afterSplash(() => setOpen(true)) : undefined;
    const reopen = () => setOpen(true);
    window.addEventListener(REOPEN_EVENT, reopen);
    return () => {
      cancel?.();
      window.removeEventListener(REOPEN_EVENT, reopen);
    };
  }, []);

  if (!open) return null;

  const choose = (value: 'si' | 'no') => {
    setConsent(value);
    setOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-labelledby="consent-title"
      aria-describedby="consent-text"
      className="fixed inset-x-3 bottom-[4.5rem] z-[90] mx-auto max-w-2xl rounded-xl border border-accent/40 bg-surface p-5 shadow-2xl sm:inset-x-auto sm:right-4 sm:mx-0"
    >
      <h2 id="consent-title" className="font-display text-[1.0625rem] font-bold">
        Usamos cookies para medir
      </h2>
      <p id="consent-text" className="mt-2 text-[0.9375rem] text-muted">
        Con tu permiso, usamos el píxel de Meta para saber cuántas personas visitan el sitio y mejorar nuestras
        campañas. Si no aceptás, el sitio funciona igual y no se carga nada de terceros. Más información en la{' '}
        <a href={privacy.path} className="text-accent-strong underline underline-offset-4">
          política de privacidad
        </a>
        .
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button arrow={false} onClick={() => choose('si')}>
          Aceptar
        </Button>
        <Button arrow={false} onClick={() => choose('no')}>
          Rechazar
        </Button>
      </div>
    </div>
  );
}
