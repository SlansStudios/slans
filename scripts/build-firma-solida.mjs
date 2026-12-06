/**
 * Genera public/brand/firma-solida.svg a partir de public/brand/firma.svg:
 * la misma S (mismo lienzo de 440 × 440, misma transformación y mismo
 * path), pero rellena. firma.svg es el contorno, con evenodd: cada línea es
 * un par de subtrazados (borde de afuera y borde de adentro). El primer par
 * es el contorno exterior de la S; los siguientes, las líneas alrededor de
 * sus huecos (la panza de abajo). La S sólida = el borde de afuera del
 * contorno exterior menos, en cada hueco, su borde más chico (así el relleno
 * tapa también esa línea). Coincide exacta con el contorno de la firma 3D.
 * El punto (anillo) queda igual. La usa la capa .sig-solida de la firma del hero
 * durante la apertura violeta del splash.
 *
 * Correr con `npm run firma-solida` si cambia firma.svg.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const origen = new URL('../public/brand/firma.svg', import.meta.url);
const destino = new URL('../public/brand/firma-solida.svg', import.meta.url);
const svg = readFileSync(origen, 'utf8');

const grupo = /<g\b[^>]*>[\s\S]*<\/g>/.exec(svg)?.[0];
const firma = /<path\b[^>]*id="Firma"[^>]*\/>/.exec(grupo ?? '')?.[0];
if (!grupo || !firma) throw new Error('firma.svg: no encontré el <g> con el path "Firma"');

const d = /\sd="([^"]+)"/.exec(firma)[1];
const subtrazados = d.split(/(?=M)/).map((t) => t.trim());
/** Área aproximada (fórmula del polígono sobre los puntos del subtrazado). */
const area = (t) => {
  const n = t.match(/-?\d+(?:\.\d+)?/g).map(Number);
  let a = 0;
  for (let i = 0; i + 3 < n.length; i += 2) a += n[i] * n[i + 3] - n[i + 2] * n[i + 1];
  return Math.abs(a / 2);
};
if (subtrazados.length % 2) throw new Error('firma.svg: se esperaban pares de subtrazados (borde de afuera y de adentro)');
const huecos = [];
for (let i = 2; i < subtrazados.length; i += 2) {
  const [a, b] = [subtrazados[i], subtrazados[i + 1]];
  huecos.push(area(a) < area(b) ? a : b);
}
const solido = grupo.replace(firma, firma.replace(d, [subtrazados[0], ...huecos].join('')));

const salida = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 440" style="fill-rule:evenodd;clip-rule:evenodd">${solido
  .replace(/\s(id|style)="[^"]*"/g, '')
  .replace(/>\s+</g, '><')}</svg>\n`;

writeFileSync(destino, salida);
console.log(`firma-solida.svg: ${salida.length} bytes`);
