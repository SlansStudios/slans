/**
 * Reproduce el fallo "el Inicio se deshace" (OPTIMIZACION.md, Fase 0.4).
 * Uso: node scripts/banco/repro.mjs <url> <variante> <carpeta> [--headed] [--segundos=30]
 * variante: normal | sin-gpu | sin-composicion-gpu | raster-software | poca-memoria-gpu
 * Abre el sitio como primera visita (con la secuencia de entrada) en 1280×650 dpr 2,
 * espera el final y durante N segundos mueve el mouse, hace un wheel corto y un clic
 * sobre la firma. En cada captura registra estilos y cuenta píxeles visibles.
 */
import { chromium, contarPixeles } from './pw.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';

const [url, variante = 'normal', carpeta = 'repro'] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const headed = process.argv.includes('--headed');
const segundos = +(process.argv.find((a) => a.startsWith('--segundos='))?.split('=')[1] ?? 30);
const FLAGS = {
  normal: [],
  'sin-gpu': ['--disable-gpu'],
  'sin-composicion-gpu': ['--disable-gpu-compositing'],
  'raster-software': ['--disable-gpu-rasterization', '--disable-zero-copy'],
  'poca-memoria-gpu': ['--force-gpu-mem-available-mb=64'],
  'muy-poca-memoria-gpu': ['--force-gpu-mem-available-mb=24'],
};
mkdirSync(carpeta, { recursive: true });
const br = await chromium.launch({ headless: !headed, args: [...FLAGS[variante], '--window-size=1300,800'] });
const ctx = await br.newContext({ viewport: { width: 1280, height: 650 }, deviceScaleFactor: 2 });
const p = await ctx.newPage();
const aux = await ctx.newPage();
const errores = [];
p.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
p.on('pageerror', (e) => errores.push(String(e)));
await p.bringToFront();
const t0 = Date.now();
await p.goto(url);
const gpu = await p.evaluate(() => {
  const gl = document.createElement('canvas').getContext('webgl');
  const ext = gl?.getExtension('WEBGL_debug_renderer_info');
  return gl ? gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) : 'sin WebGL';
});
await p.waitForFunction(() => !document.documentElement.dataset.splash, null, { timeout: 15000 }).catch(() => {});
const estable = Date.now() - t0;

const ESTADO = () => {
  const q = (s) => document.querySelector(s);
  const est = (el) => {
    if (!el) return null;
    const c = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return { opacity: c.opacity, transform: c.transform === 'none' ? 'none' : c.transform.slice(0, 40), clipPath: c.clipPath, play: c.animationPlayState, anim: c.animationName, visibility: c.visibility, rect: [r.x, r.y, r.width, r.height].map(Math.round) };
  };
  const h1 = q('.hero-title');
  // última línea del título
  const ult = h1 ? [...h1.querySelectorAll('span')].pop() : null;
  return {
    splash: document.documentElement.dataset.splash ?? null,
    motion: document.documentElement.dataset.motion ?? null,
    firma: est(q('.sig')), escena: est(q('.sig-scene')), trazo: est(q('.sig-trazo')),
    h1: est(h1), ultimaLinea: est(ult), bajada: est(q('.hero-subtitle')), boton: est(q('.hero-acciones')),
    scrollY: scrollY, vista: [innerWidth, innerHeight], memoria: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null,
  };
};
// Contador de cuadros (requestAnimationFrame) dentro de la página
await p.evaluate(() => { window.__cuadros = 0; const f = () => { window.__cuadros++; requestAnimationFrame(f); }; requestAnimationFrame(f); });
const registros = [];
let ultimaCaptura = 0, cuadrosPrev = 0, tPrev = Date.now();
const fin = Date.now() + segundos * 1000;
let i = 0, fase = 0;
while (Date.now() < fin) {
  const t = segundos - (fin - Date.now()) / 1000;
  // mouse: un recorrido amplio por el hero
  const a = i / 9;
  await p.mouse.move(640 + Math.cos(a) * 500, 325 + Math.sin(a * 1.3) * 250);
  if (fase === 0 && t > segundos / 3) { fase = 1; await p.mouse.wheel(0, 120); await p.waitForTimeout(300); await p.mouse.wheel(0, -120); }
  if (fase === 1 && t > (2 * segundos) / 3) { fase = 2; await p.mouse.click(900, 330); }
  if (Date.now() - ultimaCaptura > 3000) {
    ultimaCaptura = Date.now();
    const cuadros = await p.evaluate(() => window.__cuadros);
    const fps = Math.round(((cuadros - cuadrosPrev) * 1000) / (Date.now() - tPrev));
    cuadrosPrev = cuadros; tPrev = Date.now();
    const e = await p.evaluate(ESTADO);
    e.fps = fps;
    const png = await p.screenshot({ path: `${carpeta}/${variante}-${String(registros.length).padStart(2, '0')}.png` });
    const k = 2; // dpr
    const reg = {};
    if (e.trazo) reg.firma = e.trazo.rect.map((v) => v * k);
    if (e.ultimaLinea) reg.ultimaLinea = e.ultimaLinea.rect.map((v) => v * k);
    if (e.bajada) reg.bajada = e.bajada.rect.map((v) => v * k);
    if (e.boton) reg.boton = e.boton.rect.map((v) => v * k);
    for (const key in reg) { const [x, y, w, h] = reg[key]; reg[key] = [Math.max(0, x), Math.max(0, y), Math.min(w, 2560 - Math.max(0, x)), Math.min(h, 1300 - Math.max(0, y))]; }
    const px = await contarPixeles(aux, png, reg);
    registros.push({ t: Math.round(t * 10) / 10, ...e, pixeles: px });
  }
  i++;
  await p.waitForTimeout(16);
}
writeFileSync(`${carpeta}/${variante}.json`, JSON.stringify({ url, variante, gpu, estableMs: estable, errores, registros }, null, 1));
console.log(`${variante}: GPU=${gpu} | estable en ${estable} ms | errores=${errores.length}`);
for (const r of registros) {
  const px = r.pixeles;
  const pc = (o, campo) => (o ? ((o[campo] / o.total) * 100).toFixed(1) + '%' : '-');
  console.log(` t=${r.t}s firma violeta ${pc(px.firma, 'violeta')} | "propia." claro ${pc(px.ultimaLinea, 'violeta')} | bajada clara ${pc(px.bajada, 'claro')} | botón claro ${pc(px.boton, 'claro')} | op firma ${r.firma?.opacity} h1 ${r.h1?.opacity} bajada ${r.bajada?.opacity} botón ${r.boton?.opacity} | play ${r.firma?.play}/${r.motion} | vista ${r.vista} | fps ${r.fps} | mem ${r.memoria} MB`);
}
await br.close();
