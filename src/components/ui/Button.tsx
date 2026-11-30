import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react';

/**
 * - primary:   relleno violeta. Reservado a la acción principal (hero y contacto).
 * - secondary: contorno gris claro, texto blanco.
 * - ghost:     contorno fino violeta, fondo transparente, texto violeta claro (header).
 * - link:      enlace de texto violeta claro con flecha (alternativa del header).
 * - glass:     vidrio translúcido con desenfoque (clase .btn-glass y tokens
 *              --glass-* en index.css). CTA de WhatsApp, "Ver plan", etc.
 */
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'link' | 'glass';
export type ButtonSize = 'sm' | 'md' | 'lg';

// Movimiento: solo translate/scale (GPU). Los cambios de color del hover son
// un repintado de la caja del botón, sin layout. Al presionar: --fx-press.
const base =
  'group/btn inline-flex items-center justify-center gap-2.5 font-sans font-bold leading-none ' +
  'select-none whitespace-nowrap transition-[background-color,border-color,color,translate,scale] ' +
  'duration-200 ease-out-soft active:scale-(--fx-press)';

const variants: Record<ButtonVariant, string> = {
  // Violeta de marca con texto oscuro: 5,55:1 (hover: violeta claro, 8,63:1).
  // fx-shine: brillo que lo recorre al pasar el mouse (ver index.css).
  primary:
    'fx-shine relative isolate overflow-hidden rounded-md bg-accent text-bg hover:-translate-y-0.5 hover:bg-accent-strong',
  // Borde muted (7,5:1): cumple 3:1 como límite de control
  secondary:
    'rounded-md border border-muted text-ink hover:border-accent hover:text-accent hover:-translate-y-0.5',
  // Texto violeta claro 8,63:1; borde violeta 5,55:1 (≥ 3:1). Hover: relleno al 12 %
  // (el texto sigue en 7,0:1) y borde violeta claro.
  ghost:
    'rounded-sm border border-accent text-accent-strong hover:border-accent-strong hover:bg-accent/12',
  // Enlace de texto: violeta claro 8,63:1, subrayado que aparece en hover.
  // Todo el estilo vive en .btn-glass (index.css): un solo lugar para ajustarlo.
  glass: 'btn-glass', // todo el estilo (reposo e interacción) en .btn-glass, index.css
  link: 'rounded-sm text-accent-strong underline decoration-transparent decoration-1 underline-offset-[6px] hover:decoration-accent-strong',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'min-h-11 px-5 text-[0.875rem]',
  md: 'min-h-12 px-6 text-[0.9375rem]',
  lg: 'min-h-14 px-8 text-base sm:min-h-16 sm:px-10 sm:text-lg',
};

// Ghost y link en tamaño sm son más compactos a la vista, pero conservan
// 44 px de alto como área táctil.
const compact: Partial<Record<ButtonVariant, Partial<Record<ButtonSize, string>>>> = {
  ghost: { sm: 'min-h-11 px-4 text-[0.8125rem]' },
  link: { sm: 'min-h-11 px-1 text-[0.875rem]', md: 'min-h-11 px-1 text-[0.9375rem]' },
};

export function buttonClasses(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  extra = '',
): string {
  const sizing = compact[variant]?.[size] ?? sizes[size];
  return `${base} ${variants[variant]} ${sizing} ${extra}`.trim();
}

interface CommonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
}

export function ButtonLink({
  variant,
  size,
  className,
  children,
  ...rest
}: CommonProps & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a className={buttonClasses(variant, size, className)} {...rest}>
      {children}
    </a>
  );
}

export const Button = forwardRef<
  HTMLButtonElement,
  CommonProps & ButtonHTMLAttributes<HTMLButtonElement>
>(function Button({ variant, size, className, children, type = 'button', ...rest }, ref) {
  return (
    <button ref={ref} type={type} className={buttonClasses(variant, size, className)} {...rest}>
      {children}
    </button>
  );
});
