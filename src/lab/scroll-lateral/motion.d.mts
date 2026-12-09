/**
 * Tipos de motion.mjs (las seis escenas del portfolio de scroll lateral).
 *
 * motion.mjs es la copia sin cambios de assets-origen/portfolioslans/motion.mjs:
 * se usa tal cual (en especial liquid(), la escena Fusión) y este archivo solo
 * describe lo que exporta, para que TypeScript lo compruebe con `strict`.
 */

/** Imagen ya cargada o lienzo con la máscara de la marca (se usa su alfa). */
export type MarkSource = HTMLImageElement | HTMLCanvasElement;

/** Las dos máscaras: firma manuscrita (partículas, fusión, tinta) e isotipo (vidrio). */
export interface SlansMarks {
  signature: HTMLCanvasElement;
  symbol: HTMLCanvasElement;
}

export type SceneKind = 'wall' | 'gradient' | 'glass' | 'ink' | 'stamp' | 'light';

/** Estado que el módulo pasa a cada escena en cada cuadro. */
export interface SceneState {
  t: number;
  x: number;
  y: number;
  e: number;
  mode: number;
  press: number;
}

export interface MountOptions {
  /** Máscaras ya preparadas (recortadas con trimLogo). Si están, no se carga nada. */
  marks?: SlansMarks;
  /** URL de la firma (si no se pasan `marks`). */
  signature?: string;
  /** URL del isotipo (si no se pasan `marks`). */
  symbol?: string;
  /** Carpeta de la marca para las URL por defecto. */
  brand?: string;
  /** Al abortar, se desmonta todo y se restaura el DOM. */
  signal?: AbortSignal;
}

export interface SlansMotion {
  /** Detiene (true) o reanuda (false) el movimiento automático. La interacción manual sigue. */
  pause(paused?: boolean): void;
  destroy(): void;
}

/** Recorta los bordes transparentes de la imagen (ancho de trabajo: 640 px). */
export function trimLogo(img: MarkSource, crop?: number): HTMLCanvasElement;

/** Carga una imagen y la devuelve recortada con trimLogo. */
export function loadMark(url: string, crop?: number): Promise<HTMLCanvasElement>;

export function makeScene(
  kind: SceneKind,
  marks: SlansMarks,
): (canvas: HTMLCanvasElement, state: SceneState) => void;

/** Monta las seis escenas sobre los paneles .hs-tile--{wall,gradient,glass,ink,stamp,light} de `root`. */
export function mountSlans(root: ParentNode & EventTarget, options?: MountOptions): Promise<SlansMotion>;
