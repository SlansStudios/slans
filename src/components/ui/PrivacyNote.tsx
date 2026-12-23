import { privacy } from '../../config/site';

/**
 * Línea discreta que acompaña al contacto por WhatsApp y enlaza a la
 * Política de privacidad.
 */
export default function PrivacyNote({ className = '' }: { className?: string }) {
  return (
    <p className={`text-[0.8125rem] leading-relaxed text-muted ${className}`}>
      {privacy.whatsappNote}{' '}
      <a
        href={privacy.path}
        className="inline-flex min-h-6 items-center font-semibold text-ink underline decoration-line decoration-1 underline-offset-4 hover:decoration-accent-strong"
      >
        {privacy.whatsappNoteLink}
      </a>
      .
    </p>
  );
}
