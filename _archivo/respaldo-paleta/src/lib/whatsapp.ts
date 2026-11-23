import { contact } from '../config/site';

/** Solo dígitos: tolera que el número se cargue con espacios, guiones o "+". */
function normalizeNumber(raw: string): string {
  return raw.replace(/\D/g, '');
}

/** true cuando hay un número de WhatsApp configurado. */
export function hasWhatsapp(): boolean {
  return normalizeNumber(contact.whatsappNumber).length > 0;
}

/**
 * Devuelve el enlace https://wa.me/NUMERO?text=MENSAJE, o null si todavía
 * no hay número configurado (en ese caso la UI muestra el aviso de demo).
 */
export function whatsappUrl(message: string = contact.defaultMessage): string | null {
  const number = normalizeNumber(contact.whatsappNumber);
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
