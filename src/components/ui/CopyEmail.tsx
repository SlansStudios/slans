import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { contact } from '../../config/site';

/**
 * Correo como texto copiable con un clic. El botón conserva su nombre
 * ("Copiar correo …") y la confirmación "Copiado" se anuncia en una región
 * aria-live aparte, para que los lectores de pantalla la lean una sola vez.
 * Si el portapapeles no está disponible, se selecciona el texto para
 * copiarlo a mano.
 */
export default function CopyEmail({ email = contact.email, className = '' }: { email?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const textRef = useRef<HTMLSpanElement>(null);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  if (!email.trim()) return null;

  const selectText = () => {
    const el = textRef.current;
    if (!el) return;
    const range = document.createRange();
    range.selectNodeContents(el);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2500);
    } catch {
      selectText();
    }
  };

  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 ${className}`}>
      <span ref={textRef} className="font-semibold break-all text-ink select-all">
        {email}
      </span>
      <button
        type="button"
        onClick={copy}
        className="inline-flex min-h-11 items-center gap-2 rounded-sm px-2 text-[0.875rem] font-semibold text-accent-strong underline decoration-transparent underline-offset-4 transition-colors hover:decoration-accent-strong"
      >
        {copied ? (
          <Check aria-hidden="true" className="size-4" strokeWidth={2} />
        ) : (
          <Copy aria-hidden="true" className="size-4" strokeWidth={1.75} />
        )}
        {contact.labels.copyEmail}
        <span className="sr-only"> {email}</span>
      </button>
      <span role="status" aria-live="polite" className="text-[0.875rem] font-semibold text-accent-strong">
        {copied ? contact.labels.copied : ''}
      </span>
    </div>
  );
}
