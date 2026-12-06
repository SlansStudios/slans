/**
 * Dónde está la S dentro del lienzo de public/brand/firma.svg (440 × 440),
 * en fracciones del lienzo (sin el punto). Ubica .sig-trazo, la caja con la
 * que src/lib/splash.ts mide dónde se ve la firma para centrar la apertura y
 * el cuadrado. Medido sobre el subtrazado exterior del path "Firma":
 * x 65–365, y 32–390. Si se reemplaza firma.svg por un trazo con otro
 * encuadre, actualizar acá.
 */
export const firmaCaja = {
  x: 0.148,
  y: 0.074,
  ancho: 0.681,
  alto: 0.812,
};

/**
 * Capas de la firma 3D del hero (src/components/HeroSignature.tsx).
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
