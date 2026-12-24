import { useState } from 'react';
import { X } from 'lucide-react';
import { contact } from '../config/site';
import { whatsappUrl } from '../lib/whatsapp';
import BrandIcon from './ui/BrandIcon';

/** Si la persona lo cierra, no vuelve a aparecer mientras la página siga abierta (cambiar de vista no lo reabre). */
let dismissed = false;

/**
 * Botón de WhatsApp de /sitio, abajo a la derecha. Va a 5rem del borde para
 * quedar por encima del cartel de Netlify (64 px). Se cierra con la "x".
 * Mientras el aviso de cookies está abierto se oculta (index.css): ocupan el
 * mismo lugar. El aro oscuro lo separa del violeta del pie.
 */
export default function FloatingWhatsApp() {
  const [open, setOpen] = useState(!dismissed);
  if (!open) return null;

  return (
    <div className="whatsapp-flotante fixed right-4 bottom-20 z-[80]">
      <a
        href={whatsappUrl(contact.defaultMessage)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escribinos por WhatsApp"
        className="flex size-14 items-center justify-center rounded-full bg-whatsapp text-[1.5rem] text-ink-on-color shadow-lg ring-2 ring-bg focus-visible:rounded-full"
      >
        <BrandIcon name="whatsapp" />
      </a>
      <button
        type="button"
        aria-label="Cerrar el botón de WhatsApp"
        onClick={() => {
          dismissed = true;
          setOpen(false);
        }}
        className="absolute -top-1 -right-2.5 flex size-6 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors duration-200 hover:bg-line focus-visible:rounded-full"
      >
        <X aria-hidden="true" className="size-3.5" strokeWidth={2.25} />
      </button>
    </div>
  );
}
