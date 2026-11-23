import { MapPin } from 'lucide-react';
import { contact, contactSection } from '../config/site';
import { revealStep } from '../lib/style';
import CopyEmail from './ui/CopyEmail';
import InstagramSpot from './ui/InstagramSpot';
import PrivacyNote from './ui/PrivacyNote';
import WhatsAppButton from './ui/WhatsAppButton';

export default function Contact() {
  return (
    <section id="contacto" aria-labelledby="contacto-title" data-inview="" className="relative overflow-hidden">
      <div className="container-site">
        <div className="contact-panel relative isolate overflow-hidden rounded-lg border border-line bg-surface px-6 py-16 sm:px-12 sm:py-20 lg:px-20 lg:py-28">
          {/* Protagonista de la sección: resplandor que respira (desde 768 px) */}
          <div
            aria-hidden="true"
            className="fx-ambient fx-ambient--breathe fx-ambient-glow -top-48 -right-40 size-[30rem] md:size-[38rem]"
          />
          {/* Móvil: filete superior violeta que se desvanece (los arcos taparían el texto) */}
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-accent via-accent/40 to-transparent md:hidden"
          />

          {/* Escritorio y tablet: arcos decorativos a la derecha, fuera del bloque de texto */}
          <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 600 600"
            data-reveal
            className="contact-arcs pointer-events-none absolute -z-10 hidden opacity-90 md:-right-[26rem] md:-bottom-72 md:block md:w-[36rem] lg:-right-20 lg:-bottom-40 lg:w-[40rem]"
          >
            <circle cx="300" cy="300" r="290" fill="none" className="stroke-line" />
            <circle cx="300" cy="300" r="220" fill="none" className="stroke-line" strokeDasharray="2 8" />
            <path d="M 10 300 A 290 290 0 0 1 300 10" fill="none" className="stroke-accent" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M 80 300 A 220 220 0 0 1 145 145" fill="none" className="stroke-accent-strong" strokeOpacity="0.6" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="300" cy="10" r="5" className="fill-accent" />
          </svg>

          <div className="max-w-3xl">
            <h2 id="contacto-title" data-reveal className="max-w-[16ch] text-h2">
              {contactSection.title}
            </h2>
            <p data-reveal style={revealStep(1)} className="mt-6 max-w-[38rem] text-lead text-muted">
              {contactSection.text}
            </p>

            <div data-reveal style={revealStep(2)} className="mt-12">
              <WhatsAppButton variant="primary" size="lg" icon className="w-full sm:w-auto">
                {contactSection.cta}
              </WhatsAppButton>
              <p className="mt-5 text-[0.9375rem] text-muted">{contactSection.note}</p>
              <PrivacyNote className="mt-2" />
            </div>

            {/* Otros canales: correo copiable, Instagram (cuando exista) y ubicación */}
            <dl data-reveal style={revealStep(3)} className="mt-12 grid gap-y-3 border-t border-line pt-8">
              <div className="grid gap-1 sm:grid-cols-[8rem_1fr] sm:items-center">
                <dt className="eyebrow text-muted">{contact.labels.email}</dt>
                <dd>
                  <CopyEmail />
                </dd>
              </div>
              <div className="grid gap-1 sm:grid-cols-[8rem_1fr] sm:items-center">
                <dt className="eyebrow text-muted">{contact.labels.social}</dt>
                <dd>
                  <InstagramSpot />
                </dd>
              </div>
              <div className="grid gap-1 sm:grid-cols-[8rem_1fr] sm:items-center">
                <dt className="eyebrow text-muted">{contact.labels.location}</dt>
                <dd className="flex min-h-11 items-center gap-2 text-ink">
                  <MapPin aria-hidden="true" className="size-4 shrink-0 text-accent" strokeWidth={1.75} />
                  {contact.location}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
