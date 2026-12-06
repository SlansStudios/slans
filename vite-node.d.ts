/**
 * Lo único de Node que usa vite.config.ts (leer public/brand/firma.svg para
 * el splash), sin sumar @types/node al proyecto.
 */
declare module 'node:fs' {
  export function readFileSync(path: URL | string, encoding: 'utf8'): string;
}
