// Esquema propio del diseño (v: 1). Es el contrato entre el editor, el carrito, el enlace y el PDF del servidor.
// zod/mini (6 KB gz) en vez de zod completo (93 KB): misma librería, API funcional.
import * as z from 'zod/mini';
import { FUENTE_IDS } from './fuentes.ts';
import { LARGO_MAX, LARGO_MIN } from './medidas.ts';
import { OCASION_SLUGS } from '../../data/ocasiones.ts';

export const PASO_MIN_CM = 2;
const num = (min: number, max: number) => z.number().check(z.minimum(min), z.maximum(max));
const color = z.string().check(z.regex(/^#[0-9A-Fa-f]{6}$/));
const texto = (min: number, max: number) => z.string().check(z.minLength(min), z.maxLength(max));

const base = {
  id: texto(1, 24),
  x: num(-50, 50),
  y: num(-50, 50),
  rot: num(-360, 360),
  escala: num(0.1, 5),
  editable: z.boolean(),
  etiquetaCampo: z.optional(texto(1, 30)),
};

const CapaTexto = z.strictObject({
  tipo: z.literal('texto'), ...base,
  texto: texto(1, 40),
  fuente: z.enum(FUENTE_IDS),
  tamano_pt: num(8, 200),
  color,
  contorno: z.optional(z.strictObject({ color, ancho_pt: num(0, 10) })),
});

const CapaFoto = z.strictObject({
  tipo: z.literal('foto'), ...base,
  fotoId: texto(1, 40),
  mascara: z.enum(['ninguna', 'circulo', 'corazon', 'estrella', 'redondeada']),
  recorte: z.strictObject({ x: num(0, 1), y: num(0, 1), w: num(0.01, 1), h: num(0.01, 1) }),
  ancho_cm: num(1, 40),
});

const CapaSticker = z.strictObject({
  tipo: z.literal('sticker'), ...base,
  stickerId: z.string().check(z.regex(/^[a-z0-9-]{1,40}$/)),
  ancho_cm: num(1, 40),
});

const Capa = z.discriminatedUnion('tipo', [CapaTexto, CapaFoto, CapaSticker]);

const Fondo = z.discriminatedUnion('tipo', [
  z.strictObject({ tipo: z.literal('ninguno') }),
  z.strictObject({ tipo: z.literal('color'), color }),
  z.strictObject({ tipo: z.literal('degradado'), de: color, a: color, angulo: num(0, 360) }),
  z.strictObject({
    tipo: z.literal('trama'),
    trama: z.enum(['rayas', 'lunares', 'cuadrille', 'nieve', 'zigzag']),
    color, color2: color,
    escala_cm: num(0.5, 10),
  }),
]);

const Texto120 = z.optional(z.strictObject({ texto: texto(0, 120) }));

export const DisenoSchema = z.strictObject({
  v: z.literal(1),
  formato: z.int().check(z.minimum(LARGO_MIN), z.maximum(LARGO_MAX)),
  fondo: Fondo,
  motivo: z.strictObject({
    ancho_cm: num(2, 40),
    alto_cm: num(2, 40),
    capas: z.array(Capa).check(z.maxLength(12)),
  }),
  patron: z.strictObject({
    modo: z.enum(['grilla', 'diagonal', 'disperso']),
    espaciado_cm: num(0, 20),
    escala: num(0.2, 3),
    rotacion: num(-180, 180),
    rotacionAleatoria: num(0, 180),
    semilla: z.int().check(z.minimum(0), z.maximum(4294967295)),
  }),
  tarjeta: Texto120,
  etiqueta: Texto120,
  tubo: Texto120,
  /** Ocasión del Taller (iteración 2): reabre el diseño con sus frases y stickers. Opcional: los diseños v1 no la traen. */
  ocasion: z.optional(z.enum(OCASION_SLUGS)),
}).check(z.refine(
  // Paso mínimo del patrón 2 cm: un motivo de 2 cm a escala 0,2 sin espacio son ~60.000 copias (congela la pestaña y el PDF)
  (d) => Math.min(d.motivo.ancho_cm, d.motivo.alto_cm) * d.patron.escala + d.patron.espaciado_cm >= PASO_MIN_CM,
  'paso del patrón menor a 2 cm',
));

export type Diseno = z.infer<typeof DisenoSchema>;
export type Capa = z.infer<typeof Capa>;
export type CapaTexto = z.infer<typeof CapaTexto>;
export type CapaFoto = z.infer<typeof CapaFoto>;
export type CapaSticker = z.infer<typeof CapaSticker>;
export type Fondo = z.infer<typeof Fondo>;

export function nuevoDiseno(formato = 70): Diseno {
  return {
    v: 1,
    formato,
    fondo: { tipo: 'ninguno' },
    motivo: { ancho_cm: 12, alto_cm: 10, capas: [] },
    patron: { modo: 'diagonal', espaciado_cm: 2, escala: 1, rotacion: 0, rotacionAleatoria: 0, semilla: 1 },
  };
}

/** Nunca lanza: lo que no cumple el esquema (manipulado, viejo, corrupto) es null. */
export function validarDiseno(x: unknown): Diseno | null {
  const r = z.safeParse(DisenoSchema, x);
  return r.success ? r.data : null;
}
