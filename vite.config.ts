import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { brand, seo } from './src/config/site.ts';

/**
 * Nombre de marca desde src/config/site.ts (brand.name) en lo que no es React:
 * - index.html y privacidad/index.html: reemplaza %BRAND_NAME%, %SEO_TITLE%
 *   y %SEO_DESCRIPTION% (<title>, descripción, Open Graph, Twitter).
 * - /site.webmanifest: se genera acá (nombre y nombre corto).
 * Así, cambiar la marca es cambiar brand.name y nada más.
 */
function brandFromConfig(): Plugin {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const values: Record<string, string> = {
    BRAND_NAME: brand.name,
    SEO_TITLE: seo.title,
    SEO_DESCRIPTION: seo.description,
  };
  const manifest = () =>
    JSON.stringify(
      {
        name: brand.name,
        short_name: brand.shortName,
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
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
        html.replace(/%(BRAND_NAME|SEO_TITLE|SEO_DESCRIPTION)%/g, (_, key: string) => esc(values[key])),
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

export default defineConfig({
  plugins: [brandFromConfig(), react(), tailwindcss()],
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
