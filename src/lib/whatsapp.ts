import { contact } from '../config/site';

/** Solo dígitos: tolera que el número se cargue con espacios, guiones o "+". */
function normalizeNumber(raw: string): string {
  return raw.replace(/\D/g, '');
}

/** Enlace https://wa.me/NUMERO?text=MENSAJE, con el mensaje codificado. */
export function whatsappUrl(message: string = contact.defaultMessage): string {
  const number = normalizeNumber(contact.whatsappNumber);
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
