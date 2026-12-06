// Carrito: lógica pura. No guarda precios (se recalculan siempre con precio()) y no sabe de WhatsApp ni de Flow.
import { PRECIO_TUBO, PRODUCTOS, precio, type ProductoId } from '../data/precios.ts';
import { LARGO_MAX, LARGO_MIN } from './diseno/medidas.ts';
import type { Tramo } from './diseno/tramo.ts';

export type Linea = { producto: ProductoId; largo_cm: number; tramo: Tramo; tubo: boolean; disenoId: string; nombreDiseno: string; cant: number };
const CLAVE = 'papelon:carrito:v1';
const MAX_CANT = 20;

export const claveLinea = (l: Omit<Linea, 'cant'>) => [l.producto, l.largo_cm, l.tramo, l.tubo ? 1 : 0, l.disenoId].join('|');
const normalizar = <T extends Omit<Linea, 'cant'>>(l: T): T => ({ ...l, tubo: PRODUCTOS[l.producto].fisico && l.tubo });

function sumar(lista: readonly Linea[], l: Linea): Linea[] {
  const k = claveLinea(l);
  const i = lista.findIndex((x) => claveLinea(x) === k);
  if (i < 0) return [...lista, l];
  return lista.map((x, j) => (j === i ? { ...x, cant: Math.min(MAX_CANT, x.cant + l.cant) } : x));
}

export const agregar = (lista: readonly Linea[], l: Omit<Linea, 'cant'>): Linea[] => sumar(lista, { ...normalizar(l), cant: 1 });

export function quitar(lista: readonly Linea[], clave: string): Linea[] {
  return lista.map((l) => (claveLinea(l) === clave ? { ...l, cant: l.cant - 1 } : l)).filter((l) => l.cant > 0);
}

export function cambiarProducto(lista: readonly Linea[], clave: string, producto: ProductoId, largo_cm: number): Linea[] {
  const l = lista.find((x) => claveLinea(x) === clave);
  if (!l) return [...lista];
  return sumar(lista.filter((x) => x !== l), normalizar({ ...l, producto, largo_cm }));
}

export const precioUnitario = (l: Omit<Linea, 'cant'>) => precio(l.producto, l.tramo, l.largo_cm) + (l.tubo && PRODUCTOS[l.producto].fisico ? PRECIO_TUBO : 0);
export const subtotal = (l: Linea) => precioUnitario(l) * l.cant;
export const total = (lista: readonly Linea[], despacho = 0) => lista.reduce((s, l) => s + subtotal(l), 0) + despacho;
export const cantidad = (lista: readonly Linea[]) => lista.reduce((s, l) => s + l.cant, 0);
export const tieneFisicos = (lista: readonly Linea[]) => lista.some((l) => PRODUCTOS[l.producto].fisico);

/** Reconstruye cada línea campo a campo: lo que no calza se descarta y nada extra (p. ej. un precio) sobrevive. */
function linea(x: unknown): Linea | null {
  if (!x || typeof x !== 'object') return null;
  const o = x as Record<string, unknown>;
  const ok =
    typeof o.producto === 'string' && o.producto in PRODUCTOS &&
    Number.isInteger(o.largo_cm) && (o.largo_cm as number) >= LARGO_MIN && (o.largo_cm as number) <= LARGO_MAX &&
    (o.tramo === 'blanco' || o.tramo === 'pastel' || o.tramo === 'color') &&
    typeof o.tubo === 'boolean' &&
    typeof o.disenoId === 'string' && /^[a-z0-9-]{1,40}$/.test(o.disenoId) &&
    typeof o.nombreDiseno === 'string' && o.nombreDiseno.length <= 60 &&
    Number.isInteger(o.cant) && (o.cant as number) >= 1 && (o.cant as number) <= MAX_CANT;
  if (!ok) return null;
  const l = { producto: o.producto as ProductoId, largo_cm: o.largo_cm as number, tramo: o.tramo as Tramo, tubo: o.tubo as boolean,
    disenoId: o.disenoId as string, nombreDiseno: o.nombreDiseno as string, cant: o.cant as number };
  try { precio(l.producto, l.tramo, l.largo_cm); } catch { return null; }
  return normalizar(l);
}

export function leerCarrito(storage: Pick<Storage, 'getItem'>): Linea[] {
  try {
    const datos = JSON.parse(storage.getItem(CLAVE) ?? '[]');
    return Array.isArray(datos) ? datos.map(linea).filter((l): l is Linea => l !== null) : [];
  } catch { return []; }
}

export function guardarCarrito(storage: Pick<Storage, 'setItem'>, lista: readonly Linea[]): boolean {
  try { storage.setItem(CLAVE, JSON.stringify(lista)); return true; } catch { return false; }
}

/** El diseño tal como se pide en una línea: en productos físicos, con el largo de la línea (puede haber cambiado en el carrito). */
export function disenoDeLinea<D extends { formato: number }>(d: D, l: Pick<Linea, 'producto' | 'largo_cm'>): D {
  return PRODUCTOS[l.producto].fisico && l.producto !== 'kit' ? { ...d, formato: l.largo_cm } : l.producto === 'kit' ? { ...d, formato: 70 } : d;
}
