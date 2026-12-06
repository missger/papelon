// Stickers del Taller. Licencia 'propia': dibujados para Donpliego (scripts/stickers.py).
// Cualquier sticker de terceros necesita licencia permisiva verificada + fuente_url + registro en ../licencias.md.
import { ocasionPorSlug, type OcasionSlug } from './ocasiones.ts';

export type Publico = 'todos' | 'adultos' | 'ninos' | 'empresa';
export type Sticker = { id: string; nombre: string; archivo: string; ocasiones: OcasionSlug[]; publico: Publico; rubros?: string[]; licencia: 'propia' | 'mit'; fuente_url?: string };

// Set Navidad v1 (se redibuja en la fase 2). Los de oficina también sirven para el amigo secreto.
const nav = (id: string, nombre: string, publico: Publico = 'todos'): Sticker =>
  ({ id, nombre, archivo: `stickers/navidad/${id}.svg`, ocasiones: publico === 'empresa' ? ['navidad', 'amigo-secreto'] : ['navidad'], publico, licencia: 'propia' });

// Cumpleaños infantil (estilo v4 de Don Pliego). Torta, globo, regalo y serpentina sirven para cualquier público.
const cumple = (id: string, nombre: string, publico: Publico = 'ninos'): Sticker =>
  ({ id, nombre, archivo: `stickers/cumple-infantil/${id}.svg`, ocasiones: ['cumpleanos-infantil'], publico, licencia: 'propia' });

export const STICKERS: Sticker[] = [
  cumple('torta', 'Torta', 'todos'),
  cumple('globo', 'Globo', 'todos'),
  cumple('gorro-fiesta', 'Gorro de fiesta'),
  cumple('regalo-cumple', 'Regalo de cumpleaños', 'todos'),
  cumple('dinosaurio-bebe', 'Dinosaurio bebé'),
  cumple('cohete', 'Cohete'),
  cumple('unicornio', 'Unicornio'),
  cumple('pelota', 'Pelota'),
  cumple('serpentina', 'Serpentina', 'todos'),
  cumple('numero-estrella', 'Estrella con brillos'),
  nav('arbol', 'Árbol'),
  nav('regalo', 'Regalo'),
  nav('esfera', 'Esfera'),
  nav('gorro', 'Gorro'),
  nav('reno', 'Reno'),
  nav('galleta', 'Galleta'),
  nav('muneco-nieve', 'Mono de nieve'),
  nav('estrella', 'Estrella'),
  nav('vela', 'Vela'),
  nav('calcetin', 'Calcetín'),
  nav('taza-cafe', 'Café', 'empresa'),
  nav('post-it', 'Post-it', 'empresa'),
  nav('corchete', 'Corchetera', 'empresa'),
  nav('planilla', 'Planilla', 'empresa'),
  nav('ok-jefe', 'Ok del jefe', 'empresa'),
  nav('reloj-horas-extra', 'Horas extra', 'empresa'),
  nav('trineo', 'Trineo'),
  nav('duende', 'Duende', 'ninos'),
  nav('dulce', 'Bastón de dulce'),
  nav('oso', 'Oso', 'ninos'),
];

export const stickerPorId = (id: string) => STICKERS.find((x) => x.id === id);

/** Stickers de una ocasión (y su rubro). Sin ocasión (enlace v1): solo los 'todos' de ocasiones listas. */
export function stickersDe(slug?: OcasionSlug, rubro?: string): Sticker[] {
  if (!slug) return STICKERS.filter((s) => s.publico === 'todos' && s.ocasiones.some((o) => ocasionPorSlug(o)?.estado === 'lista'));
  return STICKERS.filter((s) => s.ocasiones.includes(slug) && (!s.rubros || (rubro !== undefined && s.rubros.includes(rubro))));
}
