/**
 * Banco de pruebas por perfil (OPTIMIZACION.md, Fase 0 y Fase 6).
 *
 * Uso: node scripts/banco/banco.mjs <url> <salida.json> [--navegador=chromium|firefox|webkit]
 *        [--perfiles=mac-1280,cel-390,...] [--reposo=30] [--capturas=<carpeta>]
 *
 * Por perfil, como primera visita (con la secuencia de entrada):
 * - tiempo hasta que el Inicio queda estable (fin de la secuencia),
 * - FPS (requestAnimationFrame) durante la entrada y durante el reposo con el
 *   mouse en movimiento,
 * - LCP, CLS y tiempo de bloqueo (tareas largas > 50 ms) con PerformanceObserver,
 * - memoria JS (solo chromium) y capas compuestas / memoria de raster (solo chromium),
 * - si al final siguen visibles firma, título, bajada y botón (píxeles en la captura).
 * Los tres navegadores corren con ventana visible para usar la GPU real (en
 * modo oculto dibujan por software: Chromium con SwiftShader y Firefox sin
 * aceleración, que dan FPS irreales); los perfiles "sin GPU" lo fuerzan.
 */
import { chromium, firefox, webkit, contarPixeles } from './pw.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const [url, salida] = args.filter((a) => !a.startsWith('--'));
const opt = (n, d) => args.find((a) => a.startsWith(`--${n}=`))?.split('=')[1] ?? d;
const navegador = opt('navegador', 'chromium');
const reposo = +opt('reposo', 30);
const carpetaCapturas = opt('capturas', null);
if (carpetaCapturas) mkdirSync(carpetaCapturas, { recursive: true });

const FAST_3G = { offline: false, latency: 562.5, downloadThroughput: (1.6 * 1024 * 1024) / 8 * 0.9, uploadThroughput: (750 * 1024) / 8 * 0.9 };
export const PERFILES = {
  'mac-1280': { w: 1280, h: 650, dpr: 2 },
  'mac-1440': { w: 1440, h: 760, dpr: 2 },
  escritorio: { w: 1920, h: 1080, dpr: 1 },
  'netbook-4x': { w: 1366, h: 768, dpr: 1, cpu: 4, red: FAST_3G },
  'netbook-6x': { w: 1366, h: 768, dpr: 1, cpu: 6, red: FAST_3G },
  'tablet-768v': { w: 768, h: 1024, dpr: 2, touch: true },
  'tablet-820v': { w: 820, h: 1180, dpr: 2, touch: true },
  'tablet-1024h': { w: 1024, h: 768, dpr: 2, touch: true },
  'tablet-1180h': { w: 1180, h: 820, dpr: 2, touch: true },
  'cel-390': { w: 390, h: 844, dpr: 3, touch: true, mobile: true, cpu: 4 },
  'cel-360': { w: 360, h: 640, dpr: 2, touch: true, mobile: true, cpu: 4 },
  'sin-gpu': { w: 1280, h: 650, dpr: 2, flags: ['--disable-gpu'] },
  'sin-composicion-gpu': { w: 1280, h: 650, dpr: 2, flags: ['--disable-gpu-compositing'] },
  'raster-software': { w: 1280, h: 650, dpr: 2, flags: ['--disable-gpu-rasterization'] },
  'poca-memoria-gpu': { w: 1280, h: 650, dpr: 2, flags: ['--force-gpu-mem-available-mb=24'] },
};
const lista = opt('perfiles', Object.keys(PERFILES).join(',')).split(',');
const motor = { chromium, firefox, webkit }[navegador];
const esChromium = navegador === 'chromium';

const OBSERVADORES = () => {
  window.__m = { lcp: 0, cls: 0, bloqueo: 0, cuadros: 0 };
  try {
    new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__m.lcp = e.startTime))).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => !e.hadRecentInput && (window.__m.cls += e.value))).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__m.bloqueo += Math.max(0, e.duration - 50)))).observe({ type: 'longtask', buffered: true });
  } catch {}
  const f = () => {
    window.__m.cuadros++;
    requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
};

const resultados = [];
let abierto = null; // navegador del perfil en curso (para cerrarlo si se cuelga)
for (const nombre of lista) {
  const pf = PERFILES[nombre];
  if (!pf) continue;
  if (pf.flags && !esChromium) continue;
  try {
    // Tiempo máximo por perfil: un navegador colgado no frena el banco.
    let corte;
    await Promise.race([
      medirPerfil(nombre, pf),
      new Promise((_, no) => (corte = setTimeout(() => no(new Error('tiempo agotado (perfil colgado)')), (reposo + 90) * 1000))),
    ]).finally(() => clearTimeout(corte));
  } catch (e) {
    await abierto?.close().catch(() => {});
    console.log(`${navegador} ${nombre}: ERROR ${String(e).split(String.fromCharCode(10))[0]}`);
    resultados.push({ navegador, perfil: nombre, error: String(e).split(String.fromCharCode(10))[0] });
  }
}
writeFileSync(salida, JSON.stringify(resultados, null, 1));

async function medirPerfil(nombre, pf) {
  if (pf.cpu && !esChromium) console.log(`  (${nombre}: sin limitación de CPU/red en ${navegador})`);
  const br = (abierto = await motor.launch({ headless: false, args: esChromium ? [...(pf.flags ?? []), `--window-size=${pf.w + 20},${pf.h + 160}`] : [] }));
  const ctx = await br.newContext({
    viewport: { width: pf.w, height: pf.h },
    deviceScaleFactor: pf.dpr,
    hasTouch: !!pf.touch,
    ...(navegador !== 'firefox' && pf.mobile ? { isMobile: true } : {}),
  });
  await ctx.addInitScript(OBSERVADORES);
  const p = await ctx.newPage();
  const aux = await ctx.newPage();
  await p.bringToFront();
  const errores = [];
  p.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
  p.on('pageerror', (e) => errores.push(String(e)));
  let cdp = null;
  if (esChromium) {
    cdp = await ctx.newCDPSession(p);
    if (pf.cpu) await cdp.send('Emulation.setCPUThrottlingRate', { rate: pf.cpu });
    if (pf.red) {
      await cdp.send('Network.enable');
      await cdp.send('Network.emulateNetworkConditions', pf.red);
    }
  }
  const t0 = Date.now();
  await p.goto(url, { timeout: 120000 });
  // Entrada: hasta que termina la secuencia (o 20 s)
  const tEntrada = Date.now();
  await p.waitForFunction(() => !document.documentElement.dataset.splash, null, { timeout: 20000, polling: 100 }).catch(() => {});
  const estableMs = Date.now() - t0;
  const cEntrada = await p.evaluate(() => window.__m.cuadros);
  const fpsEntrada = Math.round((cEntrada * 1000) / Math.max(1, Date.now() - tEntrada));
  // Reposo con el mouse en movimiento (en táctiles, sin mouse)
  const c0 = await p.evaluate(() => window.__m.cuadros);
  const tR = Date.now();
  let i = 0;
  while (Date.now() - tR < reposo * 1000) {
    if (!pf.touch) {
      const a = i++ / 7;
      await p.mouse.move(pf.w / 2 + Math.cos(a) * pf.w * 0.4, pf.h / 2 + Math.sin(a * 1.3) * pf.h * 0.4);
    }
    await p.waitForTimeout(50);
  }
  const c1 = await p.evaluate(() => window.__m.cuadros);
  const fpsReposo = Math.round(((c1 - c0) * 1000) / (Date.now() - tR));
  const m = await p.evaluate(() => ({
    ...window.__m,
    memoria: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null,
    rects: Object.fromEntries(
      [['firma', '.sig-trazo, .sig'], ['titulo', '.hero-title'], ['bajada', '.hero-subtitle'], ['boton', '.hero-acciones']].map(([k, s]) => {
        const r = document.querySelector(s)?.getBoundingClientRect();
        return [k, r ? [r.x, r.y, r.width, r.height] : null];
      }),
    ),
  }));
  // Visibilidad real (píxeles) de cada parte del Inicio
  const png = await p.screenshot(carpetaCapturas ? { path: `${carpetaCapturas}/${navegador}-${nombre}.png` } : {});
  const reg = {};
  for (const [k, r] of Object.entries(m.rects)) {
    if (!r) continue;
    const [x, y, w, h] = r.map((v) => v * pf.dpr);
    const X = Math.max(0, x), Y = Math.max(0, y);
    reg[k] = [X, Y, Math.max(1, Math.min(w, pf.w * pf.dpr - X)), Math.max(1, Math.min(h, pf.h * pf.dpr - Y))];
  }
  const px = await contarPixeles(aux, png, reg);
  const visible = {
    firma: px.firma ? px.firma.violeta / px.firma.total > 0.005 : false,
    titulo: px.titulo ? (px.titulo.claro + px.titulo.violeta) / px.titulo.total > 0.02 : false,
    bajada: px.bajada ? px.bajada.claro / px.bajada.total > 0.02 : false,
    boton: px.boton ? px.boton.claro / px.boton.total > 0.003 : false,
  };
  // Capas compuestas (chromium)
  let capas = null;
  if (cdp) {
    let arbol = [];
    cdp.on('LayerTree.layerTreeDidChange', (e) => e.layers && (arbol = e.layers));
    await cdp.send('LayerTree.enable');
    await p.mouse.move(pf.w * 0.6, pf.h * 0.5, { steps: 5 });
    await p.waitForTimeout(800);
    const dib = arbol.filter((l) => l.drawsContent);
    const area = dib.reduce((a, l) => a + l.width * l.height, 0);
    capas = { dibujan: dib.length, pantallas: +(area / (pf.w * pf.h)).toFixed(1), rasterMB: Math.round((area * pf.dpr * pf.dpr * 4) / 1048576) };
  }
  const r = {
    navegador, perfil: nombre, estableMs, fpsEntrada, fpsReposo,
    lcp: Math.round(m.lcp), cls: +m.cls.toFixed(3), bloqueoMs: Math.round(m.bloqueo), memoriaMB: m.memoria,
    capas, visible, errores: errores.length,
  };
  resultados.push(r);
  const ok = Object.values(visible).every(Boolean) ? 'todo visible' : 'FALTA: ' + Object.entries(visible).filter(([, v]) => !v).map(([k]) => k).join(', ');
  console.log(`${navegador} ${nombre}: estable ${estableMs} ms | FPS entrada ${fpsEntrada} reposo ${fpsReposo} | LCP ${r.lcp} CLS ${r.cls} bloqueo ${r.bloqueoMs} | mem ${m.memoria ?? '-'} MB | capas ${capas ? `${capas.dibujan} (${capas.pantallas} pantallas, ${capas.rasterMB} MB)` : '-'} | ${ok} | errores ${errores.length}`);
  await br.close();
}
