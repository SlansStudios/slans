/**
 * Capas compuestas del Inicio (OPTIMIZACION.md, Fase 0.3): cantidad, área en
 * píxeles de dispositivo y memoria de raster estimada (4 bytes por píxel).
 * Uso: node scripts/banco/capas.mjs <url> [ancho] [alto] [dpr]
 */
import { chromium } from './pw.mjs';
const [url, W = 1280, H = 650, DPR = 2] = process.argv.slice(2);
const br = await chromium.launch({ channel: 'chromium' });
const ctx = await br.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: +DPR });
await ctx.addInitScript(() => sessionStorage.setItem('splash-visto', '1'));
const p = await ctx.newPage();
const cdp = await ctx.newCDPSession(p);
let capas = [];
cdp.on('LayerTree.layerTreeDidChange', (e) => e.layers && (capas = e.layers));
await p.goto(url);
await p.waitForTimeout(4000);
// Después de navegar: un cambio de proceso (otro origen) reinicia los dominios de CDP.
await cdp.send('DOM.enable');
await cdp.send('LayerTree.enable');
await p.mouse.move(700, 300);
await p.mouse.move(900, 400, { steps: 10 });
await p.waitForTimeout(1500);
const dibujadas = capas.filter((l) => l.drawsContent);
let area = 0;
const motivos = {};
for (const l of dibujadas) {
  area += l.width * l.height;
  try {
    const { compositingReasons } = await cdp.send('LayerTree.compositingReasons', { layerId: l.layerId });
    for (const m of compositingReasons) motivos[m] = (motivos[m] || 0) + 1;
  } catch {}
}
const grandes = dibujadas.filter((l) => l.width * l.height > 0.25 * W * H).length;
const dev = area * DPR * DPR;
const mascaras = await p.evaluate(() => [...document.querySelectorAll('*')].filter((e) => { const c = getComputedStyle(e); return (c.maskImage && c.maskImage !== 'none') || (c.webkitMaskImage && c.webkitMaskImage !== 'none'); }).map((e) => { const r = e.getBoundingClientRect(); return r.width * r.height; }));
const filtros = await p.evaluate(() => [...document.querySelectorAll('*')].filter((e) => { const c = getComputedStyle(e); return c.filter !== 'none' || (c.backdropFilter && c.backdropFilter !== 'none'); }).length);
const anim = await p.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
console.log(JSON.stringify({
  vista: `${W}x${H}@${DPR}`, capasTotales: capas.length, capasQueDibujan: dibujadas.length, capasGrandes: grandes,
  areaCSSpx: Math.round(area), areaPantallas: +(area / (W * H)).toFixed(1), rasterMB: Math.round((dev * 4) / 1048576),
  elementosConMascara: mascaras.length, areaMascaraPantallas: +(mascaras.reduce((a, b) => a + b, 0) / (W * H)).toFixed(1),
  elementosConFiltro: filtros, animacionesCorriendo: anim, motivos,
}, null, 1));
await br.close();
