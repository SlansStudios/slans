/**
 * Genera src/lib/firmaTrazos.ts a partir de public/brand/firma.svg y
 * public/brand/firma-solida.svg: la transformación del grupo y los paths, para
 * dibujar la firma como un único <svg> inline (HeroSignature.tsx), sin
 * máscaras CSS. Correr con `npm run firma` si cambia firma.svg (antes genera
 * firma-solida.svg).
 */
import { readFileSync, writeFileSync } from 'node:fs';

const leer = (archivo) => {
  const svg = readFileSync(new URL(`../public/brand/${archivo}`, import.meta.url), 'utf8');
  const grupo = /<g\b[^>]*transform="([^"]+)"/.exec(svg)?.[1];
  const paths = [...svg.matchAll(/<path\b[^>]*\sd="([^"]+)"/g)].map((m) => m[1]);
  if (!grupo || paths.length === 0) throw new Error(`${archivo}: no encontré el grupo con los paths`);
  return { grupo, paths };
};
const contorno = leer('firma.svg');
const solida = leer('firma-solida.svg');
if (contorno.grupo !== solida.grupo) throw new Error('firma.svg y firma-solida.svg con distinto encuadre');

const ts = `// Generado por scripts/build-firma-trazos.mjs (npm run firma). No editar a mano.
/** Transformación del grupo dentro del lienzo de 440 × 440. */
export const firmaGrupo = ${JSON.stringify(contorno.grupo)};
/** Contorno de la firma (S y punto), relleno evenodd: public/brand/firma.svg. */
export const firmaContorno = ${JSON.stringify(contorno.paths.join(''))};
/** La S rellena (y el punto): public/brand/firma-solida.svg. */
export const firmaSolida = ${JSON.stringify(solida.paths.join(''))};
`;
writeFileSync(new URL('../src/lib/firmaTrazos.ts', import.meta.url), ts);
console.log(`firmaTrazos.ts: ${ts.length} bytes`);
