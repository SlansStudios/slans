import { useRef, useState, type ChangeEvent, type FocusEvent, type FormEvent, type ReactNode } from 'react';
import { AlertCircle, ChevronDown } from 'lucide-react';
import { contact, contactForm, privacy } from '../config/site';
import {
  FIELD_ORDER,
  buildMailto,
  contactEndpoint,
  emptyValues,
  sendToEndpoint,
  successText,
  validateAll,
  validateField,
  type ContactErrors,
  type ContactValues,
  type FieldName,
} from '../lib/contactForm';
import { whatsappUrl } from '../lib/whatsapp';
import { Button } from './ui/Button';
import { track } from '../lib/consent';

type Status = 'idle' | 'sending' | 'success' | 'mailto' | 'error' | 'rejected';

const id = (name: string) => `contacto-form-${name}`;
const errorId = (name: FieldName) => `${id(name)}-error`;

/**
 * Formulario de contacto por correo, dentro de la tarjeta de Contacto.
 * - Envío: POST JSON al servicio de VITE_CONTACT_ENDPOINT (Formspree o
 *   similar). Sin esa variable, abre un mailto: con todo el mensaje.
 * - Valida al enviar y al salir de cada campo (un campo vacío que nunca se
 *   tocó no se marca hasta enviar). Al fallar, el foco va al primer error.
 * - Honeypot (_gotcha): si viene completo no se envía nada, pero se muestra
 *   el mismo agradecimiento.
 * - Si el servicio responde con `errors`, cada mensaje va junto a su campo;
 *   si la red falla o la respuesta no se entiende, el error genérico.
 * - Éxito y mailto reemplazan el formulario por un mensaje que recibe el
 *   foco y se anuncia (región aria-live que siempre está en la página).
 * Textos en `contactForm` (src/config/site.ts); estilos en .contact-form
 * (src/styles/index.css).
 */
export default function ContactForm() {
  const f = contactForm;
  const [values, setValues] = useState<ContactValues>(emptyValues);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [sentName, setSentName] = useState('');
  /** Mensajes del servicio que no corresponden a ningún campo. */
  const [serviceErrors, setServiceErrors] = useState<string[]>([]);
  const sendingRef = useRef(false);
  const touched = useRef(new Set<FieldName>());
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const showResult = (next: Status) => {
    setStatus(next);
    // El mensaje se monta en este mismo render: el foco va al siguiente cuadro.
    requestAnimationFrame(() => resultRef.current?.focus());
  };

  const focusField = (name: FieldName) => {
    requestAnimationFrame(() => document.getElementById(id(name))?.focus());
  };

  const update = (name: FieldName, value: string | boolean) => {
    const next = { ...values, [name]: value };
    setValues(next);
    touched.current.add(name);
    // Un error a la vista se corrige (o cambia) mientras se escribe.
    if (errors[name]) setErrors((current) => ({ ...current, [name]: validateField(name, next) || undefined }));
  };

  const onChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const name = event.target.name as FieldName;
    const target = event.target;
    update(name, target instanceof HTMLInputElement && target.type === 'checkbox' ? target.checked : target.value);
  };

  const onBlur = (event: FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const name = event.target.name as FieldName;
    if (!touched.current.has(name)) return;
    setErrors((current) => ({ ...current, [name]: validateField(name, values) || undefined }));
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sendingRef.current) return; // sin envíos dobles

    const found = validateAll(values);
    setErrors(found);
    const first = FIELD_ORDER.find((name) => found[name]);
    if (first) {
      focusField(first);
      return;
    }

    setSentName(values.firstName);

    // Spam: mismo agradecimiento, sin enviar nada.
    if (values.honeypot) {
      setValues(emptyValues);
      touched.current.clear();
      showResult('success');
      return;
    }

    const endpoint = contactEndpoint();
    if (!endpoint) {
      // Enlace temporal: abre el programa de correo sin salir de la página.
      const link = document.createElement('a');
      link.href = buildMailto(values);
      link.click();
      showResult('mailto');
      return;
    }

    sendingRef.current = true;
    setServiceErrors([]);
    setStatus('sending');
    try {
      const result = await sendToEndpoint(endpoint, values);
      if (result.ok) {
        setValues(emptyValues);
        touched.current.clear();
        track('Lead');
        showResult('success');
        return;
      }
      // Formspree rechazó el envío: cada mensaje junto a su campo; los
      // demás, en el aviso de arriba del botón. Se conserva todo lo escrito.
      setErrors(result.fieldErrors);
      setServiceErrors(result.formErrors);
      setStatus(result.formErrors.length > 0 ? 'rejected' : 'idle');
      const firstRejected = FIELD_ORDER.find((name) => result.fieldErrors[name]);
      if (firstRejected) focusField(firstRejected);
    } catch {
      setStatus('error'); // red o respuesta ilegible: error genérico
    } finally {
      sendingRef.current = false;
    }
  };

  const startOver = (keepValues: boolean) => {
    if (!keepValues) {
      setValues(emptyValues);
      touched.current.clear();
    }
    setErrors({});
    setServiceErrors([]);
    setStatus('idle');
    focusField(keepValues ? 'message' : 'firstName');
  };

  const sending = status === 'sending';
  const showForm = status !== 'success' && status !== 'mailto';
  const wa = whatsappUrl();

  /** Props comunes de un campo: id, nombre, valor, eventos y estado de error. */
  const field = (name: Exclude<FieldName, 'consent'>, extraDescribedBy?: string) => ({
    id: id(name),
    name,
    value: values[name],
    onChange,
    onBlur,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': [errors[name] ? errorId(name) : '', extraDescribedBy ?? ''].filter(Boolean).join(' ') || undefined,
  });

  return (
    <div className="contact-form">
      <h3 id={id('title')} className="eyebrow text-accent-strong">
        {f.title}
      </h3>

      {/* Siempre en la página: así los lectores anuncian el mensaje al aparecer. */}
      <div aria-live="polite" aria-atomic="true">
        {status === 'success' && (
          <div ref={resultRef} tabIndex={-1} className="contact-form__result">
            <p className="contact-form__result-title">{successText(sentName)}</p>
            <Button arrow={false} onClick={() => startOver(false)} className="mt-6">
              {f.again}
            </Button>
          </div>
        )}
        {status === 'mailto' && (
          <div ref={resultRef} tabIndex={-1} className="contact-form__result">
            <p className="contact-form__result-title">{f.mailtoTitle}</p>
            <p className="mt-3 text-muted">
              {f.mailtoText}{' '}
              <a href={`mailto:${contact.email}`} className="contact-form__link">
                {contact.email}
              </a>
              .
            </p>
            <Button arrow={false} onClick={() => startOver(true)} className="mt-6">
              {f.mailtoBack}
            </Button>
          </div>
        )}
      </div>

      {showForm && (
        <form ref={formRef} noValidate aria-labelledby={id('title')} onSubmit={onSubmit} className="contact-form__form">
          <p id={id('note')} className="contact-form__note">
            {f.requiredNote}
          </p>

          <div className="contact-form__row">
            <Field name="firstName" label={f.labels.firstName} error={errors.firstName}>
              <input
                {...field('firstName')}
                type="text"
                autoComplete="given-name"
                aria-required="true"
                placeholder={f.placeholders.firstName}
                className="contact-field__control"
              />
            </Field>
            <Field name="lastName" label={f.labels.lastName} error={errors.lastName}>
              <input
                {...field('lastName')}
                type="text"
                autoComplete="family-name"
                aria-required="true"
                placeholder={f.placeholders.lastName}
                className="contact-field__control"
              />
            </Field>
          </div>

          <Field name="email" label={f.labels.email} error={errors.email}>
            <input
              {...field('email')}
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              aria-required="true"
              placeholder={f.placeholders.email}
              className="contact-field__control"
            />
          </Field>

          <Field name="phone" label={f.labels.phone} optional={f.optional} error={errors.phone}>
            <input
              {...field('phone')}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder={f.placeholders.phone}
              className="contact-field__control"
            />
          </Field>

          <Field name="service" label={f.labels.service} error={errors.service}>
            <div className="contact-field__select">
              <select
                {...field('service')}
                aria-required="true"
                className="contact-field__control"
                data-empty={values.service === '' || undefined}
              >
                <option value="" disabled>
                  {f.placeholders.service}
                </option>
                {f.services.map((service) => (
                  <option key={service} value={service}>
                    {service}
                  </option>
                ))}
              </select>
              <ChevronDown aria-hidden="true" className="contact-field__chevron" strokeWidth={1.75} />
            </div>
          </Field>

          <Field
            name="message"
            label={f.labels.message}
            error={errors.message}
            aside={
              <span id={id('message-count')} className="contact-form__count">
                {values.message.length} / {f.messageMax}
              </span>
            }
          >
            <textarea
              {...field('message', id('message-count'))}
              rows={5}
              maxLength={f.messageMax}
              aria-required="true"
              placeholder={f.placeholders.message}
              className="contact-field__control contact-field__textarea"
            />
          </Field>

          <div className="contact-field">
            <div className="contact-check">
              <input
                id={id('consent')}
                name="consent"
                type="checkbox"
                checked={values.consent}
                onChange={onChange}
                onBlur={onBlur}
                aria-required="true"
                aria-invalid={errors.consent ? true : undefined}
                aria-describedby={errors.consent ? errorId('consent') : undefined}
                className="contact-check__box"
              />
              <label htmlFor={id('consent')} className="contact-check__label">
                {f.labels.consentStart}{' '}
                <a href={privacy.path} target="_blank" rel="noopener" className="contact-form__link">
                  {f.labels.consentLink}
                  <span className="sr-only"> (abre en una pestaña nueva)</span>
                </a>
              </label>
            </div>
            <FieldError name="consent" error={errors.consent} />
          </div>

          {/* Trampa anti-spam: fuera de la pantalla, sin foco ni lector de pantalla. */}
          <div className="contact-form__trap" aria-hidden="true">
            <label htmlFor={id('gotcha')}>No completar</label>
            <input
              id={id('gotcha')}
              name="_gotcha"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={values.honeypot}
              onChange={(event) => setValues((current) => ({ ...current, honeypot: event.target.value }))}
            />
          </div>

          {status === 'rejected' && (
            <div role="alert" className="contact-form__alert">
              <AlertCircle aria-hidden="true" className="contact-form__alert-icon" strokeWidth={1.75} />
              <div>
                {serviceErrors.map((message) => (
                  <p key={message}>{message}</p>
                ))}
              </div>
            </div>
          )}

          {status === 'error' && (
            <p role="alert" className="contact-form__alert">
              <AlertCircle aria-hidden="true" className="contact-form__alert-icon" strokeWidth={1.75} />
              <span>
                {f.errorStart}{' '}
                {wa && (
                  <>
                    <a href={wa} target="_blank" rel="noopener noreferrer" className="contact-form__link">
                      {contact.labels.whatsapp}
                      <span className="sr-only"> (abre WhatsApp en una pestaña nueva)</span>
                    </a>{' '}
                    {f.errorOr}{' '}
                  </>
                )}
                <a href={`mailto:${contact.email}`} className="contact-form__link">
                  {contact.email}
                </a>
                .
              </span>
            </p>
          )}

          <div>
            <Button
              type="submit"
              aria-disabled={sending || undefined}
              arrow={!sending}
              className="contact-form__submit w-full sm:w-auto"
            >
              {sending && <span aria-hidden="true" className="contact-form__spinner" />}
              {sending ? f.sending : f.submit}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

interface FieldProps {
  name: FieldName;
  label: string;
  optional?: string;
  error?: string;
  /** Algo a la derecha de la línea del error (el contador del mensaje). */
  aside?: ReactNode;
  children: ReactNode;
}

function Field({ name, label, optional, error, aside, children }: FieldProps) {
  return (
    <div className="contact-field">
      <label htmlFor={id(name)} className="contact-field__label eyebrow">
        {label}
        {optional && <span className="contact-field__optional"> ({optional})</span>}
      </label>
      {children}
      {(error || aside) && (
        <div className="contact-field__foot">
          <FieldError name={name} error={error} />
          {aside}
        </div>
      )}
    </div>
  );
}

function FieldError({ name, error }: { name: FieldName; error?: string }) {
  if (!error) return null;
  return (
    <p id={errorId(name)} className="contact-field__error">
      <AlertCircle aria-hidden="true" className="contact-field__error-icon" strokeWidth={2} />
      {error}
    </p>
  );
}
