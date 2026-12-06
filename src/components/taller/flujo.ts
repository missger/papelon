// Flujo del Taller de Don Pliego (lógica pura): paso 1 ocasión y tamaño → 2 diseño base → 3 edición en 6 sub-pasos → 4 pago.
import { OCASION_SLUGS, ocasionPorSlug, type OcasionSlug } from '../../data/ocasiones.ts';
import type { Origen } from '../lab/estado.ts';

export type Paso = 1 | 2 | 3 | 4;
export type SubPaso = 'fondo' | 'frase' | 'stickers' | 'foto' | 'patron' | 'envuelto';
/** Orden aprobado por GerLabs: Fondo → Frase → Stickers → Foto (opcional) → Patrón y tamaño → ¡Míralo envuelto! */
export const SUBPASOS: SubPaso[] = ['fondo', 'frase', 'stickers', 'foto', 'patron', 'envuelto'];
export type EstadoTaller = { paso: Paso; sub: SubPaso; ocasion?: OcasionSlug; rubro?: string; objeto?: string; ayudaVista: boolean };

const INICIAL: EstadoTaller = { paso: 1, sub: 'fondo', ayudaVista: false };
const CLAVE = 'donpliego:taller:v1';

export function siguiente(e: EstadoTaller): EstadoTaller {
  if (e.paso === 1 || e.paso === 2) return { ...e, paso: (e.paso + 1) as Paso, sub: 'fondo' };
  if (e.paso === 3) {
    const i = SUBPASOS.indexOf(e.sub);
    return i < SUBPASOS.length - 1 ? { ...e, sub: SUBPASOS[i + 1] } : { ...e, paso: 4 };
  }
  return e;
}

export function anterior(e: EstadoTaller): EstadoTaller {
  if (e.paso === 4) return { ...e, paso: 3, sub: 'envuelto' };
  if (e.paso === 3) {
    const i = SUBPASOS.indexOf(e.sub);
    if (i > 0) return { ...e, sub: SUBPASOS[i - 1] };
    // Sin ocasión (enlace v1) no hay bases que mostrar en el paso 2: se vuelve a elegir la ocasión
    return e.ocasion ? { ...e, paso: 2, sub: 'fondo' } : { ...e, paso: 1, sub: 'fondo' };
  }
  if (e.paso === 2) return { ...e, paso: 1 };
  return e;
}

/** Dónde arranca el Taller según cómo se llegó. `abrirOrden`: el enlace de un diseño abre el orden del Taller. */
export function entrada(url: URL, guardado: EstadoTaller | null, origen: Origen, ocasionDeDiseno?: OcasionSlug):
  { estado: EstadoTaller; aviso?: string; abrirOrden?: boolean } {
  const ayudaVista = guardado?.ayudaVista ?? false;
  if (origen === 'plantilla') return { estado: { ...INICIAL, ayudaVista, paso: 3, sub: 'fondo', ocasion: ocasionDeDiseno } };
  if (origen === 'enlace') return { estado: { ...INICIAL, ayudaVista, paso: 3, sub: 'envuelto', ocasion: ocasionDeDiseno }, abrirOrden: true };
  const slug = url.searchParams.get('ocasion');
  if (slug !== null) {
    const o = ocasionPorSlug(slug);
    if (!o) return { estado: { ...INICIAL, ayudaVista }, aviso: 'No conozco esa ocasión. Elige una de la lista.' };
    if (o.estado !== 'lista') return { estado: { ...INICIAL, ayudaVista }, aviso: 'Esa ocasión llega pronto, mijo. Elige otra por ahora.' };
    return { estado: { ...INICIAL, ayudaVista, ocasion: o.slug } };
  }
  if (guardado) return { estado: guardado };
  return { estado: { ...INICIAL } };
}

type Almacen = Pick<Storage, 'getItem' | 'setItem'>;

export function guardarEstado(s: Almacen, e: EstadoTaller): void {
  try { s.setItem(CLAVE, JSON.stringify(e)); } catch { /* sin storage: el Taller sigue en memoria */ }
}

export function leerEstado(s: Almacen): EstadoTaller | null {
  try {
    const x = JSON.parse(s.getItem(CLAVE) ?? 'null');
    if (!x || typeof x !== 'object') return null;
    if (![1, 2, 3, 4].includes(x.paso) || !SUBPASOS.includes(x.sub) || typeof x.ayudaVista !== 'boolean') return null;
    if (x.ocasion !== undefined && !(OCASION_SLUGS as readonly string[]).includes(x.ocasion)) return null;
    for (const k of ['rubro', 'objeto'] as const) if (x[k] !== undefined && typeof x[k] !== 'string') return null;
    const e: EstadoTaller = { paso: x.paso, sub: x.sub, ayudaVista: x.ayudaVista };
    if (x.ocasion) e.ocasion = x.ocasion;
    if (x.rubro) e.rubro = x.rubro;
    if (x.objeto) e.objeto = x.objeto;
    return e;
  } catch { return null; }
}
