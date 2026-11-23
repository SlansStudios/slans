import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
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
