import { useSyncExternalStore } from 'react';
import { effects, type EffectsIntensity } from '../config/site';

/**
 * Nivel de efectos de ESTE equipo (OPTIMIZACION.md, Fase 4): 'alto' | 'medio'
 * | 'bajo', reflejado en <html data-fx>, que es lo que lee el CSS.
 *
 * - Lo decide index.html antes del primer pintado: el valor de
 *   effects.intensity (site.ts) es el techo y se baja con ahorro de datos,
 *   poca memoria o pocos núcleos, pantalla táctil o muchísimos píxeles.
 * - Durante la entrada (o al cargar, si no hay bienvenida) una sonda de FPS
 *   de ~600 ms puede bajarlo un escalón más, en el momento.
 * - Nunca se guarda: se calcula en cada carga.
 *
 * En todos los niveles el contenido y la navegación funcionan igual:
 * - alto / medio: como está diseñado (los valores de cada uno, en index.css).
 * - bajo: sin bienvenida, firma quieta, nada que se mueva en bucle y sin
 *   backdrop-filter (fondos sólidos semitransparentes en su lugar).
 */
export type Nivel = EffectsIntensity;
const NIVELES: Nivel[] = ['bajo', 'medio', 'alto'];
/** Debajo de esto, el equipo no llega: se baja un nivel. */
export const FPS_MINIMO = 40;

const listeners = new Set<() => void>();

function leer(): Nivel {
  const v = typeof document === 'undefined' ? undefined : document.documentElement.dataset.fx;
  return NIVELES.includes(v as Nivel) ? (v as Nivel) : effects.intensity;
}

export function nivelActual(): Nivel {
  return leer();
}

/** Baja un escalón (o hasta `hasta`). Nunca sube. */
export function bajarNivel(hasta?: Nivel) {
  const actual = NIVELES.indexOf(leer());
  const destino = hasta ? Math.min(actual, NIVELES.indexOf(hasta)) : Math.max(0, actual - 1);
  if (destino === actual) return;
  document.documentElement.dataset.fx = NIVELES[destino];
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Nivel vigente, reactivo (se actualiza si la sonda lo baja). */
export function useNivel(): Nivel {
  return useSyncExternalStore(subscribe, leer, () => effects.intensity);
}

/**
 * Cuadros por segundo típicos durante `ms` (requestAnimationFrame), a partir
 * de la MEDIANA del tiempo entre cuadros: un tirón aislado (la página
 * terminando de arrancar, una imagen que se decodifica) no la mueve; un
 * equipo que no llega, sí. Con la pestaña oculta no mide (devuelve Infinity).
 */
export function sondaFps(ms = 600): Promise<number> {
  return new Promise((resolve) => {
    if (document.hidden) return resolve(Infinity);
    let inicio = 0;
    let anterior = 0;
    const intervalos: number[] = [];
    const paso = (t: number) => {
      if (!inicio) inicio = t;
      else intervalos.push(t - anterior);
      anterior = t;
      if (t - inicio < ms || intervalos.length < 5) {
        requestAnimationFrame(paso);
        return;
      }
      intervalos.sort((a, b) => a - b);
      const mediana = intervalos[Math.floor(intervalos.length / 2)];
      resolve(1000 / mediana);
    };
    requestAnimationFrame(paso);
  });
}
