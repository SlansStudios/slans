/**
 * Dónde está el trazo dentro del lienzo de public/brand/firma.svg
 * (440 × 440), en fracciones del lienzo. Lo usan el splash (index.html,
 * vía vite.config.ts) y src/lib/splash.ts para alinear la firma del telón
 * con la del hero. Medido sobre el SVG: trazo de x 76–370, y 32–386.
 * Si se reemplaza firma.svg por un trazo con otro encuadre, actualizar acá.
 */
export const firmaCaja = {
  /** Centro del trazo (x, y) */
  cx: 0.507,
  cy: 0.475,
  /** Ancho del trazo respecto del lienzo */
  ancho: 0.667,
};

/**
 * Capas de la firma 3D del hero (src/components/HeroSignature.tsx). El splash
 * (index.html, vía vite.config.ts) las repite igual para que su firma sea
 * idéntica a la del hero cuando la reemplaza.
 */
export const firmaCapas = {
  /** Profundidad total del borde, en px. */
  profundidad: 18,
  /** Capas de borde en escritorio. */
  capas: 18,
  /** Capas de borde en pantallas táctiles o angostas (liteQuery). */
  capasLite: 8,
  liteQuery: '(pointer: coarse), (max-width: 47.99rem)',
};
