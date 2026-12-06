// Motor de patrón: dónde va cada copia del motivo. Puro y determinista (misma semilla → mismo pliego).
import { crearPrng } from './prng.ts';
import type { Diseno } from './esquema.ts';

export type Colocacion = { x_cm: number; y_cm: number; rot: number; escala: number };

const JITTER = 0.35;

/** Centros del motivo que cubren `area` (origen arriba a la izquierda) más medio motivo de margen en cada borde. */
export function colocaciones(d: Diseno, area: { ancho_cm: number; alto_cm: number }): Colocacion[] {
  const { modo, espaciado_cm, escala, rotacion, rotacionAleatoria, semilla } = d.patron;
  const pasoX = d.motivo.ancho_cm * escala + espaciado_cm;
  const pasoY = d.motivo.alto_cm * escala + espaciado_cm;
  const rnd = crearPrng(semilla);
  const filas = Math.ceil(area.alto_cm / pasoY) + 1;
  const cols = Math.ceil(area.ancho_cm / pasoX) + 1;
  const out: Colocacion[] = [];
  for (let j = -1; j < filas; j++) {
    const desfase = modo === 'grilla' ? 0 : (((j % 2) + 2) % 2) * pasoX / 2;
    for (let i = -1; i < cols; i++) {
      let x = i * pasoX + pasoX / 2 + desfase - (modo === 'grilla' ? 0 : pasoX / 4);
      let y = j * pasoY + pasoY / 2;
      if (modo === 'disperso') {
        x += (rnd() * 2 - 1) * JITTER * pasoX;
        y += (rnd() * 2 - 1) * JITTER * pasoY;
      }
      const rot = rotacion + (rotacionAleatoria > 0 ? (rnd() * 2 - 1) * rotacionAleatoria : 0);
      out.push({ x_cm: redondear(x), y_cm: redondear(y), rot: redondear(rot), escala });
    }
  }
  return out;
}

// Redondeo fijo para que Node y los navegadores serialicen exactamente lo mismo.
const redondear = (n: number) => Math.round(n * 1e6) / 1e6;
