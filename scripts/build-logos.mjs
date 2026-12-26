/**
 * Genera las versiones web del logo, los favicons y og.png a partir de los
 * originales en assets-origen/ (logo.png, logohorizontal.png, logovertical.png).
 *
 * Uso:  npm run logos
 *       npm run logos -- --only=vertical,og   (solo esas salidas: symbol,
 *       horizontal, vertical, icons, favicon, og). Los originales nunca se modifican:
 *       se leen y se procesan en memoria.
 *
 * Procesa las imágenes dentro de Chrome (canvas), con el playwright-core que
 * trae el playwright-cli global: no agrega dependencias al proyecto.
 * Requisitos: Google Chrome y `npm install -g @playwright/cli`.
 *
 * Para cambiar el logo: reemplazá los PNG de assets-origen/ (mismo nombre,
 * fondo transparente), corré `npm run logos` y copiá las medidas que imprime
 * en `brand.logos` de src/config/site.ts.
 */
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'assets-origen');
const PUBLIC = path.join(ROOT, 'public');
const BRAND = path.join(PUBLIC, 'brand');
mkdirSync(BRAND, { recursive: true });

// Fondo de favicons y og.png: se lee del token --color-bg (único lugar de los colores).
const css = readFileSync(path.join(ROOT, 'src/styles/index.css'), 'utf8');
const BG = css.match(/--color-bg:\s*(#[0-9a-fA-F]{3,8})/)?.[1];
if (!BG) throw new Error('No encontré --color-bg en src/styles/index.css');

// --- playwright-core del playwright-cli global ---------------------------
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

// --only=a,b: limitar las salidas (por defecto, todas)
const onlyArg = process.argv.find((a) => a.startsWith('--only='));
const ONLY = onlyArg ? new Set(onlyArg.slice(7).split(',')) : null;
const want = (k) => !ONLY || ONLY.has(k);
const MAX_LOGO_BYTES = 40 * 1024;

const dataUrl = (file) => `data:image/png;base64,${readFileSync(path.join(SRC, file)).toString('base64')}`;

function save(name, url) {
  const out = path.join(PUBLIC, name);
  writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
  return statSync(out).size;
}

// --- Código que corre dentro de Chrome -----------------------------------
const BROWSER_LIB = `
window.loadImg = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };

// Caja del contenido (alfa > 12) medida sobre una copia reducida, con margen.
window.bbox = (img) => {
  const s = 1 / 6;
  const w = Math.ceil(img.naturalWidth * s), h = Math.ceil(img.naturalHeight * s);
  const c = new OffscreenCanvas(w, h), x = c.getContext('2d');
  x.drawImage(img, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data;
  let minX = w, minY = h, maxX = -1, maxY = -1, corner = d[3];
  for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) {
    if (d[(y * w + X) * 4 + 3] > 12) { if (X < minX) minX = X; if (X > maxX) maxX = X; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  }
  const m = 2; // margen de seguridad (en píxeles reducidos)
  const sx = Math.max(0, (minX - m) / s), sy = Math.max(0, (minY - m) / s);
  return { sx, sy, sw: Math.min(img.naturalWidth, (maxX + 1 + m) / s) - sx, sh: Math.min(img.naturalHeight, (maxY + 1 + m) / s) - sy, cornerAlpha: corner };
};

// Reduce en pasos de 1/2 (mejor calidad que un salto único) y dibuja en el lienzo final.
window.render = async (src, box, o) => {
  const img = await loadImg(src);
  let cur = new OffscreenCanvas(Math.round(box.sw), Math.round(box.sh));
  cur.getContext('2d').drawImage(img, box.sx, box.sy, box.sw, box.sh, 0, 0, cur.width, cur.height);
  const innerW = o.w - 2 * o.pad, innerH = o.h - 2 * o.pad;
  const scale = Math.min(innerW / cur.width, innerH / cur.height);
  const tw = Math.round(cur.width * scale), th = Math.round(cur.height * scale);
  while (cur.width / 2 > tw) {
    const n = new OffscreenCanvas(Math.round(cur.width / 2), Math.round(cur.height / 2));
    const nx = n.getContext('2d'); nx.imageSmoothingQuality = 'high';
    nx.drawImage(cur, 0, 0, n.width, n.height); cur = n;
  }
  const out = document.createElement('canvas'); out.width = o.w; out.height = o.h;
  const ox = out.getContext('2d');
  if (o.bg) { ox.fillStyle = o.bg; if (o.radius) { ox.beginPath(); ox.roundRect(0, 0, o.w, o.h, o.radius); ox.fill(); } else ox.fillRect(0, 0, o.w, o.h); }
  ox.imageSmoothingQuality = 'high';
  ox.drawImage(cur, Math.round((o.w - tw) / 2), Math.round((o.h - th) / 2), tw, th);
  return out.toDataURL(o.type || 'image/webp', o.quality ?? 0.9);
};
`;

const chromium = loadChromium();
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const report = [];
try {
  const page = await (await browser.newContext()).newPage();
  await page.goto('about:blank');
  await page.addScriptTag({ content: BROWSER_LIB });

  // Medir cada original (una imagen por vez: la máquina tiene poca memoria).
  const sources = {};
  const needs = { symbol: want('symbol') || want('icons') || want('favicon'), horizontal: want('horizontal'), vertical: want('vertical') || want('og') };
  for (const [key, file] of [['symbol', 'logo.png'], ['horizontal', 'logohorizontal.png'], ['vertical', 'logovertical.png']]) {
    if (!needs[key]) continue;
    const src = dataUrl(file);
    const box = await page.evaluate(async (s) => bbox(await loadImg(s)), src);
    if (box.cornerAlpha !== 0) console.warn(`Aviso: ${file} no parece tener fondo transparente (alfa en la esquina = ${box.cornerAlpha}).`);
    sources[key] = { src, box, ratio: box.sw / box.sh };
  }

  // Versiones web recortadas al contenido.
  //   symbol:     header, hasta 48 px de alto  -> un archivo a 2x (96 px)
  //   horizontal: footer, 80 px de alto        -> un archivo a 2x (160 px)
  //   vertical:   Quiénes somos, hasta 240 px  -> 1x (240 px) y @2x (480 px), con srcset
  //               (también footer en celular y og.png)
  // [nombre, alto del primer archivo, [[sufijo, multiplicador], ...]]
  const web = [
    ['symbol', 96, [['', 1]]],
    ['horizontal', 160, [['', 1]]],
    ['vertical', 240, [['', 1], ['@2x', 2]]],
  ];
  for (const [name, h1, densities] of web) {
    if (!want(name)) continue;
    const { src, box, ratio } = sources[name];
    const w1 = 2 * Math.round((h1 * ratio) / 2); // par: la mitad también queda entera
    for (const [suffix, k] of densities) {
      const w = w1 * k, h = h1 * k;
      const url = await page.evaluate(([s, b, o]) => render(s, b, o), [src, box, { w, h, pad: 0, quality: 0.9 }]);
      const file = `brand/logo-${name}${suffix}.webp`;
      const bytes = save(file, url);
      if (bytes > MAX_LOGO_BYTES) console.warn(`Aviso: ${file} pesa ${bytes} bytes (más de 40 KB).`);
      const pantalla = densities.length === 1 ? `${w / 2}x${h / 2}` : `${w1}x${h1}`;
      report.push({ archivo: `public/${file}`, px: `${w}x${h}`, pantalla, bytes });
    }
  }

  // Íconos de app desde el símbolo, sobre fondo oscuro (el púrpura contrasta con #101014).
  // El de la pestaña no: es el mismo símbolo sin fondo (ver "favicon" más abajo).
  if (want('icons')) {
  const sym = sources.symbol;
  const icons = [
    { name: 'icon-192.png', size: 192, pad: 34, radius: 0 },
    { name: 'icon-512.png', size: 512, pad: 92, radius: 0 },
    { name: 'apple-touch-icon.png', size: 180, pad: 30, radius: 0 },
  ];
  for (const ic of icons) {
    const url = await page.evaluate(([s, b, o]) => render(s, b, o), [
      sym.src,
      sym.box,
      { w: ic.size, h: ic.size, pad: ic.pad, bg: BG, radius: ic.radius, type: 'image/png' },
    ]);
    report.push({ archivo: `public/${ic.name}`, px: `${ic.size}x${ic.size}`, bytes: save(ic.name, url) });
  }
  }

  // favicon-32.png y favicon-96.png: ícono de la pestaña y de Google. El símbolo
  // (logo.png) sin fondo, con recorte cerrado: a 16-32 px cada píxel de la "S" cuenta.
  if (want('favicon')) {
  const sym = sources.symbol;
  for (const { name, size, pad } of [
    { name: 'favicon-32.png', size: 32, pad: 1 },
    { name: 'favicon-96.png', size: 96, pad: 3 },
  ]) {
    const fav = await page.evaluate(([s, b, o]) => render(s, b, o), [
      sym.src,
      sym.box,
      { w: size, h: size, pad, type: 'image/png' },
    ]);
    report.push({ archivo: `public/${name}`, px: `${size}x${size}`, bytes: save(name, fav) });
  }
  }

  // og.png 1200x630: logo vertical centrado sobre #101014.
  if (want('og')) {
  const v = sources.vertical;
  const og = await page.evaluate(([s, b, o]) => render(s, b, o), [
    v.src,
    v.box,
    { w: 1200, h: 630, pad: 105, bg: BG, type: 'image/png' },
  ]);
  report.push({ archivo: 'public/og.png', px: '1200x630', bytes: save('og.png', og) });
  }
} finally {
  await browser.close();
}

console.table(report);
