// Medidas de impresión (Epson T3170, rollo de 24"). Perfil configurable: cambia aquí, no en el código que lo usa.
export const ROLLO_CM = 60.96;
export const SANGRADO_CM = 0.3;

// El formato es el largo del pliego en cm (entero). Presets de producción: 70 y 100; a medida hasta 150.
export const LARGO_MIN = 70;
export const LARGO_MAX = 150;
export const PRESETS: Record<70 | 100, string> = { 70: 'Pliego 61×70', 100: 'Pliego XL 61×100' };
export const nombreLargo = (largo_cm: number) => `61×${largo_cm}`;

export const cmAPx = (cm: number, dpi: number): number => Math.round((cm / 2.54) * dpi);
export const ptDeIn = (inch: number): number => inch * 72;

/** Píxeles del pliego: el ancho es el rollo; el sangrado va solo arriba y abajo. */
export function pxPliego(largo_cm: number, dpi: number, conSangrado: boolean): { w: number; h: number } {
  const largo = largo_cm + (conSangrado ? 2 * SANGRADO_CM : 0);
  return { w: cmAPx(ROLLO_CM, dpi), h: cmAPx(largo, dpi) };
}

/** dpi con que se imprime una imagen de `pxAncho` píxeles estirada a `cmImpresos` centímetros. */
export const dpiEfectivo = (pxAncho: number, cmImpresos: number): number => pxAncho / (cmImpresos / 2.54);
