// Tramo de tinta de un diseño (spec precios-modelo.md). Puro: lo usan el laboratorio y, después, el servidor.
import type { Diseno, Fondo } from './esquema.ts';
import { precio, type ProductoId } from '../../data/precios.ts';

export type Tramo = 'blanco' | 'pastel' | 'color';
const ORDEN: Tramo[] = ['blanco', 'pastel', 'color'];
export const UMBRAL_PASTEL = 0.75;
/** Nombre del tramo para el cliente: es la tinta que usa el diseño (fondo + motivo), no solo el fondo. */
export const NOMBRE_TRAMO: Record<Tramo, string> = { blanco: 'tinta baja', pastel: 'tinta media', color: 'full color' };

const lineal = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lumRGB = (r: number, g: number, b: number) => 0.2126 * lineal(r / 255) + 0.7152 * lineal(g / 255) + 0.0722 * lineal(b / 255);

/** Luminancia relativa WCAG de un "#RRGGBB" (0 = negro, 1 = blanco). */
export function luminancia(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  return lumRGB((n >> 16) & 255, (n >> 8) & 255, n & 255);
}

const porColores = (cs: string[]): Tramo => (cs.every((c) => luminancia(c) >= UMBRAL_PASTEL) ? 'pastel' : 'color');

export function tramoFondo(f: Fondo): Tramo {
  switch (f.tipo) {
    case 'ninguno': return 'blanco';
    case 'color': return porColores([f.color]);
    case 'degradado': return porColores([f.de, f.a]);
    case 'trama': return porColores([f.color, f.color2]);
  }
}

/** Promedio de (1 − luminancia) sobre píxeles RGBA (el alfa se ignora: el render pinta todo el pliego). */
export function cobertura(rgba: Uint8ClampedArray): number {
  const n = rgba.length / 4;
  if (!n) return 0;
  let s = 0;
  for (let i = 0; i < rgba.length; i += 4) s += 1 - lumRGB(rgba[i], rgba[i + 1], rgba[i + 2]);
  return s / n;
}

export const tramoCobertura = (c: number): Tramo => (c <= 0.25 ? 'blanco' : c <= 0.5 ? 'pastel' : 'color');
export const tramoFinal = (a: Tramo, b: Tramo): Tramo => ORDEN[Math.max(ORDEN.indexOf(a), ORDEN.indexOf(b))];
export const tramoDiseno = (d: Diseno, rgba: Uint8ClampedArray): Tramo => tramoFinal(tramoFondo(d.fondo), tramoCobertura(cobertura(rgba)));

/** Cuánto ahorra el cliente si deja el fondo en blanco ("ninguno").
 *  `rgba` = render actual; `rgbaSinFondo` = el mismo diseño con fondo "ninguno". 0 si ya es blanco o no baja de tramo. */
export function ahorroFondoBlanco(d: Diseno, rgba: Uint8ClampedArray, rgbaSinFondo: Uint8ClampedArray, p: ProductoId, largo_cm?: number): number {
  if (d.fondo.tipo === 'ninguno' || p === 'digital') return 0;
  const ahora = precio(p, tramoDiseno(d, rgba), largo_cm);
  const sinFondo = precio(p, tramoFinal('blanco', tramoCobertura(cobertura(rgbaSinFondo))), largo_cm);
  return Math.max(0, ahora - sinFondo);
}
