import { contactSection } from '../config/site';
import WhatsAppButton from './ui/WhatsAppButton';

export default function Contact() {
  return (
    <section id="contacto" aria-labelledby="contacto-title" className="relative overflow-hidden">
      <div className="container-site">
        <div className="contact-panel relative isolate overflow-hidden rounded-lg border border-line bg-surface px-6 py-16 sm:px-12 sm:py-20 lg:px-20 lg:py-28">
          {/* Móvil: filete superior turquesa → púrpura (los arcos taparían el texto) */}
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-accent via-violet/70 to-transparent md:hidden"
          />

          {/* Escritorio y tablet: arcos decorativos a la derecha, fuera del bloque de texto */}
          <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 600 600"
            data-reveal
            className="contact-arcs pointer-events-none absolute -z-10 hidden opacity-90 md:-right-[26rem] md:-bottom-72 md:block md:w-[36rem] lg:-right-20 lg:-bottom-40 lg:w-[40rem]"
          >
            <circle cx="300" cy="300" r="290" fill="none" stroke="#303039" />
            <circle cx="300" cy="300" r="220" fill="none" stroke="#303039" strokeDasharray="2 8" />
            <path d="M 10 300 A 290 290 0 0 1 300 10" fill="none" stroke="#65DDD7" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M 80 300 A 220 220 0 0 1 145 145" fill="none" stroke="#907AE8" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="300" cy="10" r="5" fill="#65DDD7" />
          </svg>

          <div className="max-w-3xl">
            <h2 id="contacto-title" className="max-w-[16ch] text-h2">
              {contactSection.title}
            </h2>
            <p className="mt-6 max-w-[38rem] text-lead text-muted">{contactSection.text}</p>

            <div className="mt-12">
              <WhatsAppButton size="lg" icon className="w-full sm:w-auto">
                {contactSection.cta}
              </WhatsAppButton>
              <p className="mt-5 text-[0.9375rem] text-muted">{contactSection.note}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
