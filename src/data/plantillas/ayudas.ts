// Ayudas para escribir plantillas cortas y legibles. Todo termina validado por DisenoSchema (tests/catalogo.test.ts).
import type { Capa, Diseno } from '../../lib/diseno/esquema.ts';
import type { FuenteId } from '../../lib/diseno/fuentes.ts';
import type { OcasionSlug } from '../ocasiones.ts';

/** `para`: filtro de las ocasiones mixtas (Navidad, Amigo Secreto). `rubro`: solo Días por rubro. */
export type Plantilla = { id: string; ocasion: OcasionSlug; para?: 'familia' | 'pega' | 'ninos'; rubro?: string; nombre: string; diseno: Diseno };

let n = 0;
const id = (p: string) => `${p}${++n}`;
type Pos = { x?: number; y?: number; rot?: number; escala?: number; editable?: boolean };
const pos = (o: Pos) => ({ x: o.x ?? 0, y: o.y ?? 0, rot: o.rot ?? 0, escala: o.escala ?? 1, editable: o.editable ?? true });

export const foto = (o: Pos & { ancho?: number; mascara?: 'circulo' | 'corazon' | 'estrella' | 'redondeada' }): Capa => ({
  tipo: 'foto', id: id('f'), ...pos(o), editable: true, etiquetaCampo: 'Foto del festejado', fotoId: 'tu-foto',
  mascara: o.mascara ?? 'circulo', recorte: { x: 0, y: 0, w: 1, h: 1 }, ancho_cm: o.ancho ?? 7,
});
export const texto = (t: string, o: Pos & { fuente?: FuenteId; pt?: number; color?: string; contorno?: string; campo?: string }): Capa => ({
  tipo: 'texto', id: id('t'), ...pos(o), texto: t, fuente: o.fuente ?? 'bricolage', tamano_pt: o.pt ?? 32, color: o.color ?? '#0E0A07',
  ...(o.contorno ? { contorno: { color: o.contorno, ancho_pt: 2.5 } } : {}),
  ...(o.campo ? { etiquetaCampo: o.campo } : {}),
});
export const sticker = (s: string, o: Pos & { ancho?: number }): Capa => ({
  tipo: 'sticker', id: id('s'), ...pos(o), stickerId: s, ancho_cm: o.ancho ?? 4,
});

export const diseno = (p: Omit<Diseno, 'v' | 'formato'> & { formato?: Diseno['formato'] }): Diseno => ({ v: 1, formato: p.formato ?? 70, ...p });
