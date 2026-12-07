/**
 * Banco de pruebas (OPTIMIZACION.md): carga Playwright. No es dependencia
 * del proyecto; usa el instalado globalmente (`npm i -g @playwright/cli`) o
 * la ruta de PLAYWRIGHT_PATH.
 */
import { pathToFileURL } from 'node:url';
const candidatos = [
  process.env.PLAYWRIGHT_PATH,
  'playwright',
  `${process.env.APPDATA}/npm/node_modules/@playwright/cli/node_modules/playwright/index.mjs`,
].filter(Boolean);
let pw;
for (const c of candidatos) {
  try {
    pw = await import(c.includes(':') || c.startsWith('/') ? pathToFileURL(c).href : c);
    break;
  } catch {}
}
if (!pw) throw new Error('No encontré Playwright: instalá @playwright/cli globalmente o definí PLAYWRIGHT_PATH');
export const { chromium, firefox, webkit } = pw;

/** Cuenta píxeles de una captura (PNG) en regiones, dentro de una página auxiliar. */
export async function contarPixeles(pagina, png, regiones) {
  return pagina.evaluate(
    async ({ b64, regiones }) => {
      const img = new Image();
      img.src = 'data:image/png;base64,' + b64;
      await img.decode();
      const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height });
      const g = c.getContext('2d');
      g.drawImage(img, 0, 0);
      const out = {};
      for (const [nombre, [x, y, w, h]] of Object.entries(regiones)) {
        const d = g.getImageData(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))).data;
        let violeta = 0, claro = 0;
        for (let i = 0; i < d.length; i += 4) {
          const [r, gg, b] = [d[i], d[i + 1], d[i + 2]];
          if (b > 120 && b > gg + 40 && r > 60) violeta++;
          if (r > 180 && gg > 180 && b > 180) claro++;
        }
        out[nombre] = { violeta, claro, total: d.length / 4 };
      }
      return out;
    },
    { b64: png.toString('base64'), regiones },
  );
}
