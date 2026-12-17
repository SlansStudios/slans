/// <reference types="vite/client" />

/** Variables de entorno del sitio (ver .env.example). */
interface ImportMetaEnv {
  /** URL del servicio de formularios (Formspree o similar). Vacía = el formulario arma un mailto:. */
  readonly VITE_CONTACT_ENDPOINT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
