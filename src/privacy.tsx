import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import '@fontsource-variable/plus-jakarta-sans/wght.css';
import '@fontsource-variable/manrope/wght.css';
import './styles/index.css';

import PrivacyPage from './PrivacyPage';
import { effects } from './config/site';

document.documentElement.dataset.fx = effects.intensity;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PrivacyPage />
  </StrictMode>,
);
