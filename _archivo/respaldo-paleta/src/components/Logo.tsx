import { useState } from 'react';
import { brand } from '../config/site';

export type LogoVariant = keyof typeof brand.logos;

interface LogoProps {
  variant?: LogoVariant;
  /** Alto en pantalla (px). Por defecto, el alto configurado de la variante. */
  height?: number;
  className?: string;
}

/**
 * Logo de SANS Studio: único lugar donde se define.
 * Las rutas y medidas viven en `brand.logos` (src/config/site.ts).
 * Si la imagen no carga, muestra "SANS Studio" como texto legible.
 */
export default function Logo({ variant = 'symbol', height, className = '' }: LogoProps) {
  const [failed, setFailed] = useState(false);
  const asset = brand.logos[variant];
  const h = height ?? asset.height;
  const w = Math.round((asset.width / asset.height) * h);

  if (failed) {
    return (
      <span
        translate="no"
        className={`inline-flex items-center font-display text-[1.25rem] font-extrabold tracking-[-0.02em] text-ink ${className}`}
      >
        {brand.logoAlt}
      </span>
    );
  }

  return (
    <img
      src={asset.src}
      alt={brand.logoAlt}
      width={w}
      height={h}
      decoding="async"
      translate="no"
      onError={() => setFailed(true)}
      className={`block shrink-0 ${className}`}
      style={{ width: w, height: h }}
    />
  );
}
