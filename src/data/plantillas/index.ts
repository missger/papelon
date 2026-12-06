import { NAVIDAD } from './navidad.ts';
import { CUMPLEANOS_INFANTIL } from './cumpleanos-infantil.ts';
import type { Plantilla } from './ayudas.ts';
import type { OcasionSlug } from '../ocasiones.ts';
export type { Plantilla } from './ayudas.ts';
export const PLANTILLAS: Plantilla[] = [...CUMPLEANOS_INFANTIL, ...NAVIDAD];
export const plantillaPorId = (id: string) => PLANTILLAS.find((p) => p.id === id);
export const plantillasDe = (slug: OcasionSlug) => PLANTILLAS.filter((p) => p.ocasion === slug);

/** Filtros del paso 2 del Taller: se derivan del diseño, no se declaran a mano. */
export function etiquetas(p: Plantilla): { conFoto: boolean; conNombre: boolean; fondoBlanco: boolean } {
  const capas = p.diseno.motivo.capas;
  return {
    conFoto: capas.some((c) => c.tipo === 'foto'),
    conNombre: capas.some((c) => c.tipo === 'texto' && c.editable && !!c.etiquetaCampo),
    fondoBlanco: p.diseno.fondo.tipo === 'ninguno',
  };
}

/** Rutas de la preview generada por scripts/previews.ts (61×40 cm a 24 dpi). */
export const PREVIEW = { w: 576, h: 378 };
export const previewDe = (id: string) => ({ avif: `/previews/${id}.avif`, webp: `/previews/${id}.webp`, ...PREVIEW });
