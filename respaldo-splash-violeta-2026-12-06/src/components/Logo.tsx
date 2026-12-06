import { useState, type CSSProperties } from 'react';
import { brand, type LogoAsset } from '../config/site';

export type LogoVariant = keyof typeof brand.logos;

interface LogoProps {
  /** Variante desde 768 px (tablet y escritorio). */
  variant?: LogoVariant;
  /** Alto en pantalla desde 768 px. Por defecto, el configurado de la variante. */
  height?: number;
  /** Variante opcional para celular (hasta 767 px). */
  mobileVariant?: LogoVariant;
  /** Alto en pantalla en celular. */
  mobileHeight?: number;
  className?: string;
  /** true = imagen decorativa (alt vacío): el nombre de la marca ya está en texto al lado. */
  decorative?: boolean;
}

/** Breakpoint móvil: hasta 767 px se usa la variante móvil. */
const DESKTOP_MEDIA = '(min-width: 48rem)';

function size(variant: LogoVariant, height?: number) {
  const a: LogoAsset = brand.logos[variant];
  const h = height ?? a.height;
  // Con versión 2x: el navegador elige según la densidad de la pantalla.
  const srcSet = a.src2x ? `${a.src} 1x, ${a.src2x} 2x` : a.src;
  return { src: a.src, srcSet, w: Math.round((a.width / a.height) * h), h };
}

/**
 * Logo de la marca (brand.name): único lugar donde se define.
 * Rutas y medidas en `brand.logos` (src/config/site.ts).
 * Con `mobileVariant`, un <picture> sirve una imagen distinta en celular y el
 * navegador descarga solo la que corresponde a su ancho.
 * Si la imagen no carga, muestra el nombre como texto legible (salvo `decorative`).
 */
export default function Logo({ variant = 'symbol', height, mobileVariant, mobileHeight, className = '', decorative = false }: LogoProps) {
  const [failed, setFailed] = useState(false);

  const alt = decorative ? '' : brand.logoAlt;

  if (failed) {
    if (decorative) return null;
    return (
      <span
        translate="no"
        className={`inline-flex items-center font-display text-[1.25rem] font-extrabold tracking-[-0.02em] text-ink ${className}`}
      >
        {brand.logoAlt}
      </span>
    );
  }

  const desktop = size(variant, height);

  if (!mobileVariant) {
    return (
      <img
        src={desktop.src}
        srcSet={desktop.srcSet}
        alt={alt}
        width={desktop.w}
        height={desktop.h}
        decoding="async"
        translate="no"
        onError={() => setFailed(true)}
        className={`block shrink-0 ${className}`}
        style={{ width: desktop.w, height: desktop.h }}
      />
    );
  }

  const mobile = size(mobileVariant, mobileHeight);
  // Medidas por breakpoint en variables: .logo-responsive las aplica (index.css).
  const vars = {
    '--logo-w-m': `${mobile.w}px`,
    '--logo-h-m': `${mobile.h}px`,
    '--logo-w-d': `${desktop.w}px`,
    '--logo-h-d': `${desktop.h}px`,
  } as CSSProperties;

  return (
    // block (no "contents"): conserva la misma línea base que un <img> suelto
    // dentro de los enlaces inline-flex; con "contents" el footer se corría 7 px.
    <picture className="block shrink-0">
      <source media={DESKTOP_MEDIA} srcSet={desktop.srcSet} width={desktop.w} height={desktop.h} />
      <img
        src={mobile.src}
        srcSet={mobile.srcSet}
        alt={alt}
        width={mobile.w}
        height={mobile.h}
        decoding="async"
        translate="no"
        onError={() => setFailed(true)}
        className={`logo-responsive block shrink-0 ${className}`}
        style={vars}
      />
    </picture>
  );
}
