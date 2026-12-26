import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { brand, effects, seo, splash } from './src/config/site.ts';

/**
 * Carpeta donde se publica la página: '/' (raíz del dominio, en Netlify y en
 * tu compu). BASE_PATH solo la cambia el despliegue de GitHub Pages
 * (.github/workflows/deploy.yml) mientras siga activo.
 */
declare const process: { env: Record<string, string | undefined> };
const base = process.env.BASE_PATH || '/';

/**
 * Pantalla de bienvenida (index.html): valores de splash y effects en
 * src/config/site.ts. La firma no va acá: es la del hero (src/lib/splash.ts).
 */
function splashValues(): Record<string, string> {
  const color = (c: string, otro: string) => (/^#[0-9a-fA-F]{3,8}$/.test(c) ? c : otro);
  const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return {
    SPLASH_CONFIG: JSON.stringify({
      enabled: splash.enabled,
      frecuencia: splash.frecuencia,
      fx: effects.intensity,
      limite: splash.limiteCargaMs,
      tope: splash.topeMs,
    }),
    SPLASH_VIOLETA: color(splash.violeta, '#9374f2'),
    SPLASH_FONDO: color(splash.fondo, '#101014'),
    SPLASH_CELULAR: /^\([a-z-]+:\s*[\d.]+(rem|px|em)\)$/.test(splash.celular) ? splash.celular : '(max-width: 47.99rem)',
    SPLASH_MENSAJE_1: esc(splash.mensaje[0]),
    SPLASH_MENSAJE_2: esc(splash.mensaje[1]),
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
 * Precarga de las dos tipografías, solo su subconjunto latino: Manrope variable
 * y Space Grotesk 700 (solo al compilar: los nombres llevan hash).
 * Así el texto se pinta con su fuente final y no se corre al cargarla (CLS),
 * algo que se notaba con la pantalla de bienvenida (el Inicio se pinta debajo
 * de la bienvenida mientras carga).
 */
function preloadFonts(): Plugin {
  const fuentes = [/space-grotesk-latin-700-normal-[\w-]+\.woff2$/, /manrope-latin-wght-normal-[\w-]+\.woff2$/];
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

/**
 * Webs completas del Lab (public/bocetos/<id>/index.html): en `npm run dev` y
 * `npm run preview` se abren con la misma dirección que en Netlify, /bocetos/<id>/.
 */
function bocetos(): Plugin {
  const usar = (middlewares: { use: (fn: (req: { url?: string }, res: unknown, next: () => void) => void) => void }) =>
    void middlewares.use((req, _res, next) => {
      req.url = req.url?.replace(/(\/bocetos\/[\w-]+)\/?(?=\?|$)/, '$1/index.html');
      next();
    });
  return {
    name: 'bocetos',
    // Con llaves: si estas funciones devolvieran algo, Vite lo ejecutaría después.
    configureServer: (server) => {
      usar(server.middlewares);
    },
    configurePreviewServer: (server) => {
      usar(server.middlewares);
    },
  };
}

export default defineConfig({
  base,
  plugins: [bocetos(), brandFromConfig(), preloadFonts(), react(), tailwindcss()],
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
