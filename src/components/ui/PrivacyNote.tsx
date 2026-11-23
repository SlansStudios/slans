import { privacy } from '../../config/site';
import { hasWhatsapp } from '../../lib/whatsapp';

/**
 * Línea discreta que acompaña al contacto por WhatsApp y enlaza a la
 * Política de privacidad. Si el número se vuelve a vaciar, usa un texto
 * neutro (sin prometer que el contacto se abre en WhatsApp).
 */
export default function PrivacyNote({ className = '' }: { className?: string }) {
  const text = hasWhatsapp() ? privacy.whatsappNote : privacy.noWhatsappNote;
  return (
    <p className={`text-[0.8125rem] leading-relaxed text-muted ${className}`}>
      {text}{' '}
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
