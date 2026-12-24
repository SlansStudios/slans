/**
 * Logo de marca (Instagram, WhatsApp) con fondo transparente.
 * Usa public/brand/<nombre>.svg como máscara y toma el color del texto
 * (currentColor): violeta de marca con text-accent, o el del botón donde esté.
 */
export default function BrandIcon({ name, className = '' }: { name: 'instagram' | 'whatsapp'; className?: string }) {
  const url = `url(${import.meta.env.BASE_URL}brand/${name}.svg)`;
  return (
    <span
      aria-hidden="true"
      data-pie-icono=""
      className={`inline-block size-[1.3em] shrink-0 bg-current ${className}`}
      style={{ WebkitMaskImage: url, maskImage: url, WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat', WebkitMaskSize: 'contain', maskSize: 'contain', WebkitMaskPosition: 'center', maskPosition: 'center' }}
    />
  );
}
