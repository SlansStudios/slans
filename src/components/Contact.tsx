import { MapPin } from 'lucide-react';
import { contact, contactSection, hero } from '../config/site';
import { useMotion } from '../lib/motion';
import { revealStep } from '../lib/style';
import ContactForm from './ContactForm';
import ContactOrbit from './ContactOrbit';
import CopyEmail from './ui/CopyEmail';
import InstagramSpot from './ui/InstagramSpot';
import PrivacyNote from './ui/PrivacyNote';
import WhatsAppButton from './ui/WhatsAppButton';

export default function Contact() {
  // Mismo estado global que el hero: pausar acá o allá pausa toda la página.
  const { userPaused, still, toggle } = useMotion();

  return (
    <section id="contacto" aria-labelledby="contacto-title" data-inview="" className="relative overflow-hidden">
      <div className="container-site">
        <div className="contact-panel relative isolate overflow-hidden rounded-lg border border-line bg-surface px-5 py-16 min-[23.5rem]:px-6 sm:px-12 sm:py-20 lg:px-20 lg:py-28">
          {/* Resplandor que respira (--fx-orbit-glow-duration), en todos los anchos */}
          <div
            aria-hidden="true"
            className="contact-glow fx-ambient fx-ambient--breathe fx-ambient-glow -top-48 -right-40 size-[30rem] md:size-[38rem]"
          />
          {/* Móvil: filete superior violeta que se desvanece */}
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-accent via-accent/40 to-transparent md:hidden"
          />

          {/* Órbita decorativa, detrás del texto y fuera de su recorrido (ver ContactOrbit) */}
          <ContactOrbit />

          {/* Celular y tablet: una columna (texto, WhatsApp, formulario, otros
              canales). Desde 900 px: el contenido de siempre a la izquierda y el
              formulario a la derecha (.contact-layout en index.css). */}
          <div className="contact-layout">
            <div className="contact-layout__intro">
              <h2 id="contacto-title" data-reveal className="max-w-[16ch] text-h2">
                {contactSection.title}
              </h2>
              <p data-reveal style={revealStep(1)} className="mt-6 max-w-[38rem] text-lead text-muted">
                {contactSection.text}
              </p>
            </div>

            <div data-reveal style={revealStep(2)} className="contact-layout__wa">
              <WhatsAppButton className="w-full sm:w-auto">
                {contactSection.cta}
              </WhatsAppButton>
              <PrivacyNote className="mt-5" />
            </div>

            <div data-reveal style={revealStep(3)} className="contact-layout__form">
              <ContactForm />
            </div>

            {/* Otros canales: correo copiable, Instagram (solo con URL) y ubicación */}
            <dl data-reveal style={revealStep(4)} className="contact-layout__channels grid gap-y-3 border-t border-line pt-8">
              <div className="grid gap-1 sm:grid-cols-[8rem_1fr] sm:items-center">
                <dt className="eyebrow text-muted">{contact.labels.email}</dt>
                <dd>
                  <CopyEmail />
                </dd>
              </div>
              {contact.instagramUrl.trim() && (
                <div className="grid gap-1 sm:grid-cols-[8rem_1fr] sm:items-center">
                  <dt className="eyebrow text-muted">{contact.labels.social}</dt>
                  <dd>
                    <InstagramSpot />
                  </dd>
                </div>
              )}
              <div className="grid gap-1 sm:grid-cols-[8rem_1fr] sm:items-center">
                <dt className="eyebrow text-muted">{contact.labels.location}</dt>
                <dd className="flex min-h-11 items-center gap-2 text-ink">
                  <MapPin aria-hidden="true" className="size-4 shrink-0 text-accent" strokeWidth={1.75} />
                  {contact.location}
                </dd>
              </div>
            </dl>
          </div>

          {/* Pausa del movimiento (oculta hasta recibir el foco, como en el hero) */}
          {!still && (
            <div className="contact-pause">
              <button
                type="button"
                onClick={toggle}
                aria-pressed={userPaused}
                className="sr-only-focusable inline-flex min-h-11 items-center rounded-md border border-line bg-bg px-4 text-[0.875rem] font-semibold text-ink"
              >
                {userPaused ? hero.resumeLabel : hero.pauseLabel}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
