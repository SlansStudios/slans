import type { CSSProperties } from 'react';

/** Variable CSS en línea con tipado correcto, p. ej. cssVar('--i', 2). */
export function cssVar(name: `--${string}`, value: string | number): CSSProperties {
  return { [name]: value } as CSSProperties;
}

/** Retraso fijo para una aparición al hacer scroll. */
export function revealDelay(ms: number): CSSProperties {
  return cssVar('--reveal-delay', `${ms}ms`);
}

/**
 * Retraso escalonado para el elemento n de una lista: n × --fx-reveal-step
 * (la variable cambia según el interruptor general de efectos).
 */
export function revealStep(index: number): CSSProperties {
  return cssVar('--reveal-delay', `calc(var(--fx-reveal-step) * ${index})`);
}
