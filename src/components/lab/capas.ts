// Operaciones sobre capas del motivo (todas pasan por aplicar → validarDiseno).
import { aplicar, diseno, seleccion } from './estado.ts';
import { nuevoId } from '../../lib/diseno/almacen.ts';
import type { Capa } from '../../lib/diseno/esquema.ts';

export const MAX_CAPAS = 12;
export const lleno = () => diseno.value.motivo.capas.length >= MAX_CAPAS;

export function agregarCapa(c: Omit<Capa, 'id' | 'x' | 'y' | 'rot' | 'escala' | 'editable'> & Partial<Capa>): boolean {
  if (lleno()) return false;
  const id = 'c-' + nuevoId();
  // Cada capa nueva cae un poco desplazada para que no tape exactamente a la anterior
  const n = diseno.value.motivo.capas.length;
  const capa = { id, x: ((n % 3) - 1) * 1.5, y: ((n % 2) - 0.5) * 1.5, rot: 0, escala: 1, editable: true, ...c } as Capa;
  aplicar((d) => ({ ...d, motivo: { ...d.motivo, capas: [...d.motivo.capas, capa] } }));
  seleccion.value = id;
  return true;
}

export function cambiarCapa<T extends Capa>(id: string, f: (c: T) => T): void {
  aplicar((d) => ({ ...d, motivo: { ...d.motivo, capas: d.motivo.capas.map((c) => (c.id === id ? f(c as T) : c)) } }));
}

export function quitarCapa(id: string): void {
  aplicar((d) => ({ ...d, motivo: { ...d.motivo, capas: d.motivo.capas.filter((c) => c.id !== id) } }));
  if (seleccion.value === id) seleccion.value = null;
}

export const capaSeleccionada = () => diseno.value.motivo.capas.find((c) => c.id === seleccion.value);
