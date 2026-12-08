import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode, type Ref } from 'react';
import { buttons, type ButtonVariant } from '../../config/site';

/**
 * ÚNICO botón del sitio: "Brillo translúcido" (assets-origen/botones.png).
 * Todo el estilo vive en .btn / .btn--{variante} de src/styles/index.css,
 * con los tokens --btn-*: acá no hay valores sueltos.
 * - Con href → <a>. Si el enlace es externo (http, wa.me, PDF…) se abre en
 *   una pestaña nueva con rel="noopener noreferrer".
 * - Sin href → <button type="button">.
 * - arrow (por defecto buttons.arrow de site.ts): flecha ↗ que hereda currentColor.
 *   Si el botón despliega algo (lleva aria-expanded), en lugar de la flecha
 *   va un pico ⌄ que gira hacia arriba mientras está abierto (CSS).
 */
export type { ButtonVariant };

interface CommonProps {
  variant?: ButtonVariant;
  /** Flecha ↗ a la derecha del texto. */
  arrow?: boolean;
  className?: string;
  children: ReactNode;
}

type AsLink = CommonProps & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };
type AsButton = CommonProps & ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };
export type ButtonProps = AsLink | AsButton;

export function buttonClasses(variant: ButtonVariant = buttons.variant, extra = ''): string {
  return `btn btn--${variant} ${extra}`.trim();
}

/** Externo: otro origen o un archivo que conviene abrir aparte (PDF). */
function isExternal(href: string): boolean {
  if (/^(https?:)?\/\//i.test(href)) return true;
  return /\.pdf($|[?#])/i.test(href);
}

export function ArrowUpRight() {
  return (
    <svg
      className="btn__arrow"
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M2.5 9.5 9.5 2.5M4 2.5h5.5V8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ChevronDown() {
  return (
    <svg
      className="btn__arrow btn__chevron"
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M2.5 4.5 6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export const Button = forwardRef<HTMLAnchorElement | HTMLButtonElement, ButtonProps>(function Button(
  { variant, arrow = buttons.arrow, className, children, ...rest },
  ref,
) {
  const classes = buttonClasses(variant, className);
  const disclosure = rest['aria-expanded'] !== undefined;
  const content = (
    <>
      <span className="btn__label">{children}</span>
      {arrow && (disclosure ? <ChevronDown /> : <ArrowUpRight />)}
    </>
  );

  if (typeof rest.href === 'string') {
    const { target, rel, ...anchor } = rest as AnchorHTMLAttributes<HTMLAnchorElement>;
    const external = isExternal(rest.href);
    return (
      <a
        ref={ref as Ref<HTMLAnchorElement>}
        className={classes}
        target={target ?? (external ? '_blank' : undefined)}
        rel={rel ?? (external ? 'noopener noreferrer' : undefined)}
        {...anchor}
      >
        {content}
      </a>
    );
  }

  const { type = 'button', ...button } = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button ref={ref as Ref<HTMLButtonElement>} type={type} className={classes} {...button}>
      {content}
    </button>
  );
});
