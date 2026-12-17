import { contact, contactForm } from '../config/site';

/**
 * Lógica del formulario de Contacto (ContactForm.tsx), sin React:
 * validación de cada campo, armado del correo (mailto:) y envío al
 * servicio de formularios.
 */

export interface ContactValues {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  service: string;
  message: string;
  consent: boolean;
  /** Trampa anti-spam: una persona nunca la ve ni la completa. */
  honeypot: string;
}

export type FieldName = Exclude<keyof ContactValues, 'honeypot'>;
export type ContactErrors = Partial<Record<FieldName, string>>;

/** Orden de los campos en pantalla: el foco va al primero con error. */
export const FIELD_ORDER: FieldName[] = ['firstName', 'lastName', 'email', 'phone', 'service', 'message', 'consent'];

export const emptyValues: ContactValues = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  service: '',
  message: '',
  consent: false,
  honeypot: '',
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** Permisivo: dígitos con espacios, guiones, puntos, paréntesis y un "+" inicial. */
const PHONE_RE = /^\+?[\d\s().-]{6,20}$/;

/** Mensaje de error del campo, o '' si está bien. */
export function validateField(name: FieldName, values: ContactValues): string {
  const e = contactForm.errors;
  switch (name) {
    case 'firstName':
      return values.firstName.trim() ? '' : e.firstName;
    case 'lastName':
      return values.lastName.trim() ? '' : e.lastName;
    case 'email': {
      const email = values.email.trim();
      if (!email) return e.emailEmpty;
      return EMAIL_RE.test(email) ? '' : e.email;
    }
    case 'phone': {
      const phone = values.phone.trim();
      if (!phone) return ''; // opcional
      return PHONE_RE.test(phone) && phone.replace(/\D/g, '').length >= 6 ? '' : e.phone;
    }
    case 'service':
      return contactForm.services.includes(values.service) ? '' : e.service;
    case 'message': {
      const message = values.message.trim();
      if (!message) return e.messageEmpty;
      return message.length >= contactForm.messageMin ? '' : e.messageShort;
    }
    case 'consent':
      return values.consent ? '' : e.consent;
  }
}

export function validateAll(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  for (const name of FIELD_ORDER) {
    const error = validateField(name, values);
    if (error) errors[name] = error;
  }
  return errors;
}

const fill = (template: string, data: Record<string, string>) =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => data[key] ?? match);

/** URL del servicio de formularios; vacía = se usa el mailto:. */
export function contactEndpoint(): string {
  return (import.meta.env.VITE_CONTACT_ENDPOINT ?? '').trim();
}

function clean(values: ContactValues) {
  return {
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    service: values.service,
    message: values.message.trim(),
  };
}

/** Correo listo para enviar desde el programa de correo de la persona. */
export function buildMailto(values: ContactValues): string {
  const v = clean(values);
  const l = contactForm.labels;
  const subject = fill(contactForm.mailtoSubject, { servicio: v.service });
  const body = [
    `${l.firstName}: ${v.firstName}`,
    `${l.lastName}: ${v.lastName}`,
    `${l.email}: ${v.email}`,
    `${l.phone}: ${v.phone || '-'}`,
    `${l.service} ${v.service}`,
    '',
    `${l.message}:`,
    v.message,
  ].join('\n');
  return `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** Nombre de cada campo en el JSON que recibe Formspree. */
const ENDPOINT_FIELDS: Record<Exclude<FieldName, 'consent'>, string> = {
  firstName: 'nombre',
  lastName: 'apellido',
  email: 'email', // Formspree lo usa como remitente: se le responde directo
  phone: 'telefono',
  service: 'servicio',
  message: 'mensaje',
};

/**
 * Resultado de un envío. Si Formspree rechaza el formulario y devuelve
 * `errors`, cada mensaje con `field` va junto a su campo (fieldErrors) y
 * los que no tienen campo, arriba del botón (formErrors).
 */
export type SendResult =
  | { ok: true }
  | { ok: false; fieldErrors: ContactErrors; formErrors: string[] };

interface FormspreeError {
  field?: string;
  message?: string;
}

/**
 * Envía el formulario al servicio (POST JSON). Éxito = response.ok.
 * Lanza un error si falla la red o si la respuesta no trae `errors`
 * legibles: el formulario muestra entonces el error genérico.
 */
export async function sendToEndpoint(endpoint: string, values: ContactValues): Promise<SendResult> {
  const v = clean(values);
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      nombre: v.firstName,
      apellido: v.lastName,
      email: v.email,
      telefono: v.phone,
      servicio: v.service,
      mensaje: v.message,
      _subject: contactForm.endpointSubject,
    }),
  });
  if (response.ok) return { ok: true };

  const data: unknown = await response.json().catch(() => null);
  const list = (data as { errors?: unknown } | null)?.errors;
  if (!Array.isArray(list) || list.length === 0) throw new Error(`El servicio respondió ${response.status}`);

  const fieldErrors: ContactErrors = {};
  const formErrors: string[] = [];
  for (const item of list as FormspreeError[]) {
    const message = item?.message?.trim();
    if (!message) continue;
    const name = (Object.keys(ENDPOINT_FIELDS) as (keyof typeof ENDPOINT_FIELDS)[]).find(
      (key) => ENDPOINT_FIELDS[key] === item.field,
    );
    if (name) fieldErrors[name] = fieldErrors[name] ? `${fieldErrors[name]} ${message}` : message;
    else formErrors.push(message);
  }
  if (Object.keys(fieldErrors).length === 0 && formErrors.length === 0) {
    throw new Error(`El servicio respondió ${response.status} sin mensajes`);
  }
  return { ok: false, fieldErrors, formErrors };
}

export const successText = (firstName: string) => fill(contactForm.success, { nombre: firstName.trim() });
