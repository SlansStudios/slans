import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { readFileSync } from 'node:fs';
import { brand, effects, seo, splash } from './src/config/site.ts';
import { firmaCaja, firmaCapas } from './src/lib/firmaCaja.ts';

/**
 * Carpeta donde se publica la página. '/' en tu compu y en un dominio propio;
 * en GitHub Pages ('https://slansstudios.github.io/slans/') el despliegue
 * usa BASE_PATH=/slans/ (ver .github/workflows/deploy.yml).
 */
declare const process: { env: Record<string, string | undefined> };
const base = process.env.BASE_PATH || '/';

/**
 * Pantalla de bienvenida (index.html): valores de splash y effects en
 * src/config/site.ts, y la firma de public/brand/firma.svg copiada en línea
 * (sin pedido aparte: se ve en el primer pintado y sigue al archivo si cambia).
 */
function splashValues(): Record<string, string> {
  const svg = readFileSync(new URL('./public/brand/firma.svg', import.meta.url), 'utf8');
  const grupo = /<g\b[^>]*>[\s\S]*<\/g>/.exec(svg)?.[0] ?? '';
  const firma = grupo
    .replace(/\s(id|style)="[^"]*"/g, '')
    .replace('<g', '<g id="splash-firma"')
    .replace(/>\s+</g, '><');
  const fondo = /^#[0-9a-fA-F]{3,8}$/.test(splash.fondo) ? splash.fondo : '#101014';
  // Los degradados del telón (userSpaceOnUse) se miden en las coordenadas del
  // trazo, que en firma.svg está dentro de un <g transform="matrix(...)">: se
  // pasan los bordes del lienzo (x 0 y 440) a esas coordenadas.
  const m = /transform="matrix\(([^)]*)\)"/.exec(grupo)?.[1].split(/[\s,]+/).map(Number);
  const [escala, , , , dx] = m && m.length === 6 && m.every(Number.isFinite) ? m : [1, 0, 0, 1, 0, 0];
  const gx = (x: number) => ((x - dx) / escala).toFixed(2);
  // Capas del borde, de la más profunda (i = capas) a la más cercana, como el
  // hero; las que sobran en pantallas táctiles o angostas llevan splash-extra.
  const capas = Array.from({ length: firmaCapas.capas }, (_, j) => {
    const i = firmaCapas.capas - j;
    const extra = i > firmaCapas.capasLite ? ' splash-extra' : '';
    return `<use href="#splash-firma" class="splash-capa splash-borde${extra}" style="--i:${i}" />`;
  }).join('');
  // Fundido hacia la derecha (= máscara de .sig-scene): proporción del color
  // (--t) y opacidad (--a) en cada parada; ver .splash-g en index.html.
  const paradas = [
    [0.3, 1],
    [0.5, 0.94],
    [0.7, 0.76],
    [1, 0.5],
  ]
    .map(([o, t]) => `<stop offset="${o}" style="--t:${Math.round(t * 100)}%;--a:${t}" />`)
    .join('');
  const degradados = ['borde', 'cara', 'brillo']
    .map(
      (n) =>
        `<linearGradient id="splash-g-${n}" class="splash-g" x1="${gx(0)}" x2="${gx(440)}" y1="0" y2="0" gradientUnits="userSpaceOnUse">${paradas}</linearGradient>`,
    )
    .join('');
  return {
    SPLASH_CONFIG: JSON.stringify({
      enabled: splash.enabled,
      frecuencia: splash.frecuencia,
      fx: effects.intensity,
    }),
    SPLASH_FONDO: fondo,
    SPLASH_EXPANSION: `${Math.max(0, Math.round(splash.expansionMs))}ms`,
    SPLASH_FIRMA: firma,
    SPLASH_ANCHO: String(firmaCaja.ancho),
    SPLASH_CX: String(firmaCaja.cx),
    SPLASH_CY: String(firmaCaja.cy),
    SPLASH_CAPAS: capas,
    SPLASH_DEGRADADOS: degradados,
    SPLASH_CAPAS_N: String(firmaCapas.capas),
    SPLASH_CAPAS_LITE: String(firmaCapas.capasLite),
    SPLASH_PROFUNDIDAD: String(firmaCapas.profundidad),
    SPLASH_LITE: firmaCapas.liteQuery,
  };
}

/**
 * Nombre de marca desde src/config/site.ts (brand.name) en lo que no es React:
 * - index.html y privacidad/index.html: reemplaza %BRAND_NAME%, %SEO_TITLE%,
 *   %SEO_DESCRIPTION% (<title>, descripción, Open Graph, Twitter) y %BASE%
 *   (carpeta de publicación, para íconos e imagen para compartir).
 * - /site.webmanifest: se genera acá (nombre y nombre corto).
 * Así, cambiar la marca es cambiar brand.name y nada más.
 */
function brandFromConfig(): Plugin {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const values: Record<string, string> = {
    BRAND_NAME: brand.name,
    SEO_TITLE: seo.title,
    SEO_DESCRIPTION: seo.description,
    BASE: base,
  };
  const manifest = () =>
    JSON.stringify(
      {
        name: brand.name,
        short_name: brand.shortName,
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
        theme_color: '#101014',
        background_color: '#101014',
        display: 'browser',
      },
      null,
      2,
    );

  return {
    name: 'brand-from-config',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) =>
        html
          .replace(/%(SPLASH_[A-Z0-9_]+)%/g, (_, key: string) => splashValues()[key] ?? '')
          .replace(/%(BRAND_NAME|SEO_TITLE|SEO_DESCRIPTION|BASE)%/g, (_, key: string) => esc(values[key])),
    },
    configureServer(server) {
      server.middlewares.use('/site.webmanifest', (_req, res) => {
        res.setHeader('Content-Type', 'application/manifest+json');
        res.end(manifest());
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'site.webmanifest', source: manifest() });
    },
  };
}

/**
 * Precarga de las dos tipografías (solo al compilar: los nombres llevan hash).
 * Así el texto se pinta con su fuente final y no se corre al cargarla (CLS),
 * algo que se notaba con la pantalla de bienvenida (el Inicio se pinta debajo
 * del telón mientras carga).
 */
function preloadFonts(): Plugin {
  const fuentes = [/plus-jakarta-sans-latin-wght-normal-[\w-]+\.woff2$/, /manrope-latin-wght-normal-[\w-]+\.woff2$/];
  return {
    name: 'preload-fonts',
    transformIndexHtml: {
      order: 'post',
      handler: (html, ctx) => {
        if (!ctx.bundle) return html;
        const archivos = Object.keys(ctx.bundle).filter((f) => fuentes.some((re) => re.test(f)));
        return {
          html,
          tags: archivos.map((f) => ({
            tag: 'link',
            attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: base + f, crossorigin: '' },
            injectTo: 'head-prepend' as const,
          })),
        };
      },
    },
  };
}

export default defineConfig({
  base,
  plugins: [brandFromConfig(), preloadFonts(), react(), tailwindcss()],
  build: {
    rollupOptions: {
      // Dos páginas (rutas relativas a la raíz del proyecto):
      // la landing y la Política de privacidad (/privacidad/).
      input: {
        main: 'index.html',
        privacidad: 'privacidad/index.html',
      },
    },
  },
});
