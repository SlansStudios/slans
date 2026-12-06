/**
 * Genera las imágenes de la ventana "Ver nuestros trabajos" (works en
 * src/config/site.ts) a partir de las capturas originales.
 *
 * Uso:  npm run trabajos
 *
 * Lee assets-origen/trabajos/*.png|jpg|jpeg|webp, recorta al centro a 16:10,
 * las lleva a 800 × 500 (la vista previa mide como mucho ~25rem; nítida sin pesar
 * de más) y las guarda como WebP en public/trabajos/<nombre>.webp, bajando
 * la calidad hasta quedar por debajo de MAX_BYTES. Los originales no se tocan.
 *
 * Igual que `npm run logos`: procesa dentro de Chrome (canvas) con el
 * playwright-core del playwright-cli global, sin agregar dependencias.
 * Requisitos: Google Chrome y `npm install -g @playwright/cli`.
 */
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'assets-origen', 'trabajos');
const OUT = path.join(ROOT, 'public', 'trabajos');
const WIDTH = 800;
const HEIGHT = 500;
const MAX_BYTES = 80 * 1024;
const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };

function loadChromium() {
  const globalRoot = execSync('npm root -g').toString().trim();
  const require = createRequire(import.meta.url);
  for (const p of ['@playwright/cli/node_modules/playwright-core', 'playwright-core', 'playwright']) {
    try {
      return require(path.join(globalRoot, p)).chromium;
    } catch {
      /* probar el siguiente */
    }
  }
  throw new Error('No encontré playwright-core. Instalá: npm install -g @playwright/cli');
}

if (!existsSync(SRC)) {
  mkdirSync(SRC, { recursive: true });
  console.log(`Creé ${path.relative(ROOT, SRC)}/: poné ahí las capturas (PNG o JPG) y volvé a correr npm run trabajos.`);
  process.exit(0);
}
const files = readdirSync(SRC).filter((f) => MIME[path.extname(f).toLowerCase()]);
if (files.length === 0) {
  console.log(`No hay imágenes en ${path.relative(ROOT, SRC)}/.`);
  process.exit(0);
}
mkdirSync(OUT, { recursive: true });

const browser = await loadChromium().launch({ channel: 'chrome' });
const page = await browser.newPage();

for (const file of files) {
  const ext = path.extname(file).toLowerCase();
  const name = path
    .basename(file, ext)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const src = `data:${MIME[ext]};base64,${readFileSync(path.join(SRC, file)).toString('base64')}`;

  const result = await page.evaluate(
    async ({ src, W, H, max }) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      // Recorte al centro (cover) a 16:10
      const scale = Math.max(W / img.naturalWidth, H / img.naturalHeight);
      const w = W / scale;
      const h = H / scale;
      ctx.drawImage(img, (img.naturalWidth - w) / 2, (img.naturalHeight - h) / 2, w, h, 0, 0, W, H);
      let quality = 0.82;
      let url = canvas.toDataURL('image/webp', quality);
      while (url.length * 0.75 > max && quality > 0.5) {
        quality -= 0.06;
        url = canvas.toDataURL('image/webp', quality);
      }
      return { url, quality, from: `${img.naturalWidth}×${img.naturalHeight}` };
    },
    { src, W: WIDTH, H: HEIGHT, max: MAX_BYTES },
  );

  const out = path.join(OUT, `${name}.webp`);
  const buffer = Buffer.from(result.url.split(',')[1], 'base64');
  writeFileSync(out, buffer);
  console.log(
    `${file} (${result.from}) → public/trabajos/${name}.webp  ${WIDTH}×${HEIGHT}, ${(buffer.length / 1024).toFixed(0)} KB, calidad ${result.quality.toFixed(2)}`,
  );
  console.log(`   en site.ts: image: asset('/trabajos/${name}.webp'),`);
}

await browser.close();
