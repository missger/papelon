// Estado del laboratorio: un solo diseño (JSON propio), historial y autoguardado.
// Todo cambio pasa por aplicar() → validarDiseno(): el editor nunca guarda algo que el esquema rechaza.
import { signal } from '@preact/signals';
import { nuevoDiseno, validarDiseno, type Diseno } from '../../lib/diseno/esquema.ts';
import { decodificarDiseno } from '../../lib/diseno/enlace.ts';
import { guardarBorrador, leerBorrador } from '../../lib/diseno/almacen.ts';
import { plantillaPorId } from '../../data/plantillas/index.ts';
import type { Tramo } from '../../lib/diseno/tramo.ts';
import { huboFallas } from '../../lib/almacen-seguro.ts';

type Almacen = Pick<Storage, 'getItem' | 'setItem'>;
export type Panel = 'texto' | 'foto' | 'sticker' | 'fondo' | 'patron' | 'hoja' | null;

export const diseno = signal<Diseno>(nuevoDiseno());
export const seleccion = signal<string | null>(null);
export const panel = signal<Panel>(null);
export const objeto = signal<string | null>(null);
export const avisoGuardado = signal(false);
export const puedeDeshacer = signal(false);
export const puedeRehacer = signal(false);
/** Tramo de tinta calculado por PrecioVivo (solo para mostrar; el servidor lo recalcula). */
export const tramoActual = signal<Tramo>('blanco');
/** Nombre del diseño para el carrito (el de la plantilla, si partió de una). */
export const nombreDiseno = signal('Mi papel');

const LIMITE = 30;
let atras: Diseno[] = [];
let adelante: Diseno[] = [];
let almacen: Almacen | null = null;
let reloj: ReturnType<typeof setTimeout> | undefined;

function marcar() { puedeDeshacer.value = atras.length > 0; puedeRehacer.value = adelante.length > 0; }

function autoguardar() {
  clearTimeout(reloj);
  reloj = setTimeout(() => { if (almacen && (!guardarBorrador(almacen, diseno.value) || huboFallas())) avisoGuardado.value = true; }, 500);
}

export function aplicar(cambio: (d: Diseno) => Diseno): void {
  const nuevo = validarDiseno(cambio(structuredClone(diseno.value)));
  if (!nuevo) return;
  atras = [...atras, diseno.value].slice(-LIMITE);
  adelante = [];
  diseno.value = nuevo;
  marcar(); autoguardar();
}

export function deshacer(): void {
  const prev = atras.pop();
  if (!prev) return;
  adelante.push(diseno.value);
  diseno.value = prev;
  marcar(); autoguardar();
}

export function rehacer(): void {
  const sig = adelante.pop();
  if (!sig) return;
  atras.push(diseno.value);
  diseno.value = sig;
  marcar(); autoguardar();
}

export type Origen = 'enlace' | 'plantilla' | 'borrador' | 'nuevo';

/** Prioridad: #d= → ?plantilla= → borrador → nuevo. Lo que falla deja un error legible y cae al siguiente. */
export async function cargarInicial(url: URL, storage: Almacen): Promise<{ diseno: Diseno; origen: Origen; error?: string }> {
  almacen = storage;
  atras = []; adelante = []; marcar();
  let error: string | undefined;
  let r: { diseno: Diseno; origen: Origen } | null = null;

  const d = new URLSearchParams(url.hash.slice(1)).get('d');
  if (d) {
    const x = await decodificarDiseno(d);
    if (x) r = { diseno: x, origen: 'enlace' };
    else error = 'Ese enlace de diseño está incompleto o dañado. Partimos de nuevo.';
  }
  const id = url.searchParams.get('plantilla');
  if (!r && id) {
    const p = plantillaPorId(id);
    if (p) { r = { diseno: structuredClone(p.diseno), origen: 'plantilla' }; nombreDiseno.value = p.nombre; }
    else error ??= 'No encontramos esa plantilla. Partimos de nuevo.';
  }
  if (!r) { const b = leerBorrador(storage); if (b) r = { diseno: b, origen: 'borrador' }; }
  r ??= { diseno: nuevoDiseno(), origen: 'nuevo' };

  diseno.value = r.diseno;
  seleccion.value = null;
  // Lo que vino por URL pasa a ser el borrador: el laboratorio limpia la URL y una recarga no lo pisa
  if (r.origen === 'enlace' || r.origen === 'plantilla') guardarBorrador(storage, r.diseno);
  return error ? { ...r, error } : r;
}
