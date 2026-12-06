import { NAVIDAD } from './navidad.ts';
export type { Plantilla } from './ayudas.ts';
export const PLANTILLAS = [...NAVIDAD];
export const plantillaPorId = (id: string) => PLANTILLAS.find((p) => p.id === id);

/** Rutas de la preview generada por scripts/previews.ts (61×40 cm a 24 dpi). */
export const PREVIEW = { w: 576, h: 378 };
export const previewDe = (id: string) => ({ avif: `/previews/${id}.avif`, webp: `/previews/${id}.webp`, ...PREVIEW });
