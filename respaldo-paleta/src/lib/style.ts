import type { CSSProperties } from 'react';

/** Variable CSS en línea con tipado correcto, p. ej. cssVar('--i', 2). */
export function cssVar(name: `--${string}`, value: string | number): CSSProperties {
  return { [name]: value } as CSSProperties;
}

/** Retraso escalonado para las apariciones al hacer scroll. */
export function revealDelay(ms: number): CSSProperties {
  return cssVar('--reveal-delay', `${ms}ms`);
}
