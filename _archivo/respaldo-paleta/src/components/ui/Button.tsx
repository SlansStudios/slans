import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary';
export type ButtonSize = 'sm' | 'md' | 'lg';

const base =
  'group/btn inline-flex items-center justify-center gap-2.5 rounded-md font-sans font-bold leading-none ' +
  'select-none whitespace-nowrap transition-[background-color,border-color,color,box-shadow,translate] ' +
  'duration-200 ease-out-soft active:translate-y-px';

const variants: Record<ButtonVariant, string> = {
  // Turquesa con texto oscuro: 11,6:1
  primary:
    'bg-accent text-bg hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-12px] hover:shadow-accent/60',
  // Borde #A2A2B0 (7,5:1): cumple 3:1 como límite de control
  secondary:
    'border border-muted text-ink hover:border-accent hover:text-accent hover:-translate-y-0.5',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'min-h-11 px-5 text-[0.875rem]',
  md: 'min-h-12 px-6 text-[0.9375rem]',
  lg: 'min-h-14 px-8 text-base sm:min-h-16 sm:px-10 sm:text-lg',
};

export function buttonClasses(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  extra = '',
): string {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`.trim();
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
