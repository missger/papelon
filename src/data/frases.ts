// Frases propias por ocasión (sin imágenes de terceros). Máx. 40 caracteres: caben en una capa de texto.
// `campo`: la frase lleva un dato a completar (___) y el Taller la edita como ese campo.
import { ocasionPorSlug, type OcasionSlug } from './ocasiones.ts';

export type Frase = { texto: string; campo?: string; rubro?: string };

export const FRASES: Partial<Record<OcasionSlug, Frase[]>> = {
  'cumpleanos-infantil': [
    { texto: '¡Feliz cumple, ___!', campo: 'Nombre' },
    { texto: '¡___ cumple ___ años!', campo: 'Nombre y edad' },
    { texto: 'Para el más regalón' },
    { texto: 'Para la más regalona' },
    { texto: '¡Hoy se celebra en grande!' },
    { texto: 'Abrir con cuidado: contiene alegría' },
    { texto: 'Un año más de travesuras' },
    { texto: '¡Que se apaguen las velas!' },
    { texto: 'Pide un deseo' },
    { texto: 'Hecho con cariño para ti' },
  ],
  navidad: [
    { texto: 'Me porté (más o menos) bien' },
    { texto: 'Cero estrés, mucho pan de pascua' },
    { texto: 'Feliz Navidad, equipo' },
    { texto: 'Ho-ho-horas extra' },
  ],
  'amigo-secreto': [
    { texto: 'De parte del amigo secreto' },
    { texto: 'Aprobado por RR.HH.' },
    { texto: 'Esta reunión pudo ser un regalo' },
    { texto: 'El regalo llegó antes que el bono' },
  ],
};

/** Frases de una ocasión (y su rubro, si tiene). Sin ocasión: las de las ocasiones listas. */
export function frasesDe(slug?: OcasionSlug, rubro?: string): Frase[] {
  if (!slug) return Object.entries(FRASES).filter(([k]) => ocasionPorSlug(k)?.estado === 'lista').flatMap(([, v]) => v!.filter((f) => !f.rubro));
  return (FRASES[slug] ?? []).filter((f) => !f.rubro || f.rubro === rubro);
}
