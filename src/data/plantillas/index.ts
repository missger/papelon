import { NAVIDAD } from './navidad.ts';
export type { Plantilla } from './ayudas.ts';
export const PLANTILLAS = [...NAVIDAD];
export const plantillaPorId = (id: string) => PLANTILLAS.find((p) => p.id === id);
