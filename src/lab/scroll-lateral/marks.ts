import { loadMark, trimLogo, type SlansMarks } from './motion.mjs';

/**
 * Máscaras de la marca para las cuatro escenas (motion.mjs):
 * - signature: la firma manuscrita sola, la S. sólida de public/brand/firma-solida.svg
 *   (partículas, fusión y tinta).
 * - symbol: el isotipo actual, public/brand/logo-symbol.webp (vidrio).
 * Las rutas usan la base de despliegue (import.meta.env.BASE_URL: '/' o '/slans/').
 */
const base = import.meta.env.BASE_URL;
export const SIGNATURE_URL = `${base}brand/firma-solida.svg`;
export const SYMBOL_URL = `${base}brand/logo-symbol.webp`;

/** Lado en px al que se rasteriza la firma antes de recortarla (trimLogo trabaja a 640). */
const SIGNATURE_SIZE = 1280;

/**
 * El SVG de la firma no trae width/height (solo viewBox): Firefox no lo dibuja
 * en un canvas y Chrome le da 300 × 150. Se le fijan las dos medidas antes de
 * rasterizarlo sobre un lienzo transparente.
 */
async function loadSvgMark(url: string): Promise<HTMLCanvasElement> {
  const fail = () => new Error(`No se pudo cargar ${url}`);
  const res = await fetch(url).catch(() => {
    throw fail();
  });
  if (!res.ok) throw fail();
  const doc = new DOMParser().parseFromString(await res.text(), 'image/svg+xml');
  const svg = doc.documentElement;
  if (svg.nodeName !== 'svg') throw fail();
  svg.setAttribute('width', String(SIGNATURE_SIZE));
  svg.setAttribute('height', String(SIGNATURE_SIZE));
  const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' });
  const src = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = src;
    await img.decode().catch(() => {
      throw fail();
    });
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = SIGNATURE_SIZE;
    canvas.getContext('2d')?.drawImage(img, 0, 0, SIGNATURE_SIZE, SIGNATURE_SIZE);
    return trimLogo(canvas);
  } finally {
    URL.revokeObjectURL(src);
  }
}

let cached: Promise<SlansMarks> | null = null;

/** Carga (una sola vez por sesión) las dos máscaras recortadas. */
export function loadSlansMarks(): Promise<SlansMarks> {
  cached ??= Promise.all([loadSvgMark(SIGNATURE_URL), loadMark(SYMBOL_URL)]).then(([signature, symbol]) => ({
    signature,
    symbol,
  }));
  // Si falló, el próximo montaje lo vuelve a intentar.
  cached.catch(() => {
    cached = null;
  });
  return cached;
}
