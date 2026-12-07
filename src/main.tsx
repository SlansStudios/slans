import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Fuentes autoalojadas (sin servicios externos): Manrope variable (Inicio,
// textos, botones y navegación) y Space Grotesk 700 (títulos de sección).
// El navegador descarga solo los subconjuntos que usa la página gracias a unicode-range.
import '@fontsource/space-grotesk/700.css';
import '@fontsource-variable/manrope/wght.css';
import './styles/index.css';

import App from './App';
import { effects } from './config/site';

// Nivel de efectos: lo decide index.html antes del primer pintado, según el
// equipo (techo: effects.intensity en src/config/site.ts). Respaldo si no corrió.
document.documentElement.dataset.fx ??= effects.intensity;

// Pantalla de bienvenida (index.html, src/lib/splash.ts): si no corresponde
// en esta carga, su marcado se retira del DOM.
const root = document.getElementById('root')!;
if (!document.documentElement.dataset.splash) document.getElementById('splash')?.remove();

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
