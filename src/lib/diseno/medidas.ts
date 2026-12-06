// Medidas de impresión (Epson T3170, rollo de 24"). Perfil configurable: cambia aquí, no en el código que lo usa.
export const ROLLO_CM = 60.96;
export const SANGRADO_CM = 0.3;

export type Formato = 'S' | 'M' | 'L';
export const FORMATOS: Record<Formato, { ancho_cm: number; largo_cm: 50 | 70 | 100; nombre: string }> = {
  S: { ancho_cm: ROLLO_CM, largo_cm: 50, nombre: '61×50' },
  M: { ancho_cm: ROLLO_CM, largo_cm: 70, nombre: '61×70' },
  L: { ancho_cm: ROLLO_CM, largo_cm: 100, nombre: '61×100' },
};

export const cmAPx = (cm: number, dpi: number): number => Math.round((cm / 2.54) * dpi);
export const ptDeIn = (inch: number): number => inch * 72;

/** Píxeles del pliego: el ancho es el rollo; el sangrado va solo arriba y abajo. */
export function pxPliego(f: Formato, dpi: number, conSangrado: boolean): { w: number; h: number } {
  const largo = FORMATOS[f].largo_cm + (conSangrado ? 2 * SANGRADO_CM : 0);
  return { w: cmAPx(FORMATOS[f].ancho_cm, dpi), h: cmAPx(largo, dpi) };
}

/** dpi con que se imprime una imagen de `pxAncho` píxeles estirada a `cmImpresos` centímetros. */
export const dpiEfectivo = (pxAncho: number, cmImpresos: number): number => pxAncho / (cmImpresos / 2.54);
