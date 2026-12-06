// Precios: UNA fórmula y estas constantes (spec: clientes/papelon/precios-modelo.md).
// Al medir la tinta real, cambia las constantes, corre `npm test` y revisa la tabla nueva antes de publicar.
import type { Tramo } from '../lib/diseno/tramo.ts';
import { LARGO_MAX, LARGO_MIN } from '../lib/diseno/medidas.ts';

// — Constantes NETAS (sin IVA), CLP
export const TINTA_ML = 750;
export const FACTOR_LIMPIEZA = 1.15;
export const ML_M2: Record<Tramo, number> = { blanco: 3, pastel: 6, color: 10 }; // SUPUESTO hasta medir con balanza
export const ANCHO_ROLLO_M = 0.61;
export const PAPEL_M_LINEAL = 150;
export const FRANJA = 330;
export const EMBALAJE = 900;
export const IVA = 0.19;
export const COMISION_PASARELA = 0.0319;
export const FACTOR_NETO = 1 / (1 + IVA) - COMISION_PASARELA;

export const PRECIO_TUBO = 2990;   // adicional fijo, cualquier tramo
export const PRECIO_DIGITAL = 2990; // fijo, sin tramos ni despacho

export type ProductoId = 'pliego' | 'pliego_xl' | 'kit' | 'a_medida' | 'digital';
export const PRODUCTOS: Record<ProductoId, { nombre: string; descripcion: string; fisico: boolean }> = {
  pliego: { nombre: 'Pliego 61×70', descripcion: 'Un pliego para un regalo mediano (o varios chicos).', fisico: true },
  pliego_xl: { nombre: 'Pliego XL 61×100', descripcion: 'Para zapatos, juguetes y cajas grandes.', fisico: true },
  kit: { nombre: 'Kit', descripcion: '2 pliegos 61×70 del mismo diseño + tarjeta + etiqueta.', fisico: true },
  a_medida: { nombre: 'A medida', descripcion: 'Un pliego de 61 cm × el largo que necesites.', fisico: true },
  digital: { nombre: 'Descarga digital', descripcion: 'PDF listo para imprimir donde quieras. Sin despacho.', fisico: false },
};

const MARGEN: Record<'pliego' | 'pliego_xl' | 'kit', number> = { pliego: 2300, pliego_xl: 3300, kit: 6500 };
const margenAMedida = (largo_m: number) => 2300 + 1000 * (largo_m - 0.7);

export const tintaPorMetro = (t: Tramo) => ANCHO_ROLLO_M * ML_M2[t] * FACTOR_LIMPIEZA * TINTA_ML;
export const costoPliego = (largo_m: number, t: Tramo) => largo_m * (PAPEL_M_LINEAL + tintaPorMetro(t));
export const redondear990 = (x: number) => Math.ceil((x + 10) / 1000) * 1000 - 10;
const costoFisico = (pliegos_m: number[], t: Tramo) => EMBALAJE + FRANJA + pliegos_m.reduce((s, l) => s + costoPliego(l, t), 0);
const vender = (costo: number, margen: number) => redondear990((costo + margen) / FACTOR_NETO);

/** Precio con IVA de un producto. `largo_cm` solo para 'a_medida' (70–150). */
export function precio(p: ProductoId, t: Tramo, largo_cm?: number): number {
  switch (p) {
    case 'digital': return PRECIO_DIGITAL;
    case 'pliego': return vender(costoFisico([0.7], t), MARGEN.pliego);
    case 'pliego_xl': return vender(costoFisico([1.0], t), MARGEN.pliego_xl);
    case 'kit': return vender(costoFisico([0.7, 0.7], t), MARGEN.kit);
    case 'a_medida': {
      if (largo_cm === undefined || !Number.isInteger(largo_cm) || largo_cm < LARGO_MIN || largo_cm > LARGO_MAX)
        throw new RangeError(`Largo a medida fuera de ${LARGO_MIN}–${LARGO_MAX} cm: ${largo_cm}`);
      const m = largo_cm / 100;
      return vender(costoFisico([m], t), margenAMedida(m));
    }
  }
}

export const desde = (p: ProductoId, largo_cm?: number) => precio(p, 'blanco', largo_cm);

export function tablaPrecios() {
  const fila = (p: 'pliego' | 'pliego_xl' | 'kit') => ({ blanco: precio(p, 'blanco'), pastel: precio(p, 'pastel'), color: precio(p, 'color') });
  return { pliego: fila('pliego'), pliego_xl: fila('pliego_xl'), kit: fila('kit') };
}

/** Producto físico que corresponde a un largo de diseño (el kit se elige al agregar al carrito). */
export const productoPorLargo = (largo_cm: number): Exclude<ProductoId, 'kit' | 'digital'> =>
  largo_cm === 70 ? 'pliego' : largo_cm === 100 ? 'pliego_xl' : 'a_medida';
