import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Fuentes autoalojadas (sin servicios externos). El navegador descarga
// solo los subconjuntos que usa la página gracias a unicode-range.
import '@fontsource-variable/plus-jakarta-sans/wght.css';
import '@fontsource-variable/manrope/wght.css';
import './styles/index.css';

import App from './App';
import { effects } from './config/site';

// Interruptor general de efectos (src/config/site.ts), antes del primer render.
document.documentElement.dataset.fx = effects.intensity;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
