// Stickers del laboratorio. Licencia 'propia': dibujados para Papelón (scripts/stickers.py).
// Cualquier sticker de terceros necesita licencia permisiva verificada + fuente_url + registro en ../licencias.md.
export type Subtema = 'familia' | 'oficina' | 'ninos';
export type Sticker = { id: string; nombre: string; subtemas: Subtema[]; archivo: string; licencia: 'propia' | 'mit'; fuente_url?: string };

const s = (id: string, nombre: string, subtemas: Subtema[]): Sticker =>
  ({ id, nombre, subtemas, archivo: `stickers/navidad/${id}.svg`, licencia: 'propia' });

export const STICKERS: Sticker[] = [
  s('arbol', 'Árbol', ['familia', 'oficina', 'ninos']),
  s('regalo', 'Regalo', ['familia', 'oficina', 'ninos']),
  s('esfera', 'Esfera', ['familia', 'oficina']),
  s('gorro', 'Gorro', ['familia', 'oficina', 'ninos']),
  s('reno', 'Reno', ['familia', 'ninos']),
  s('galleta', 'Galleta', ['familia', 'ninos']),
  s('muneco-nieve', 'Mono de nieve', ['familia', 'ninos']),
  s('estrella', 'Estrella', ['familia', 'ninos']),
  s('vela', 'Vela', ['familia']),
  s('calcetin', 'Calcetín', ['familia', 'ninos']),
  s('taza-cafe', 'Café', ['oficina']),
  s('post-it', 'Post-it', ['oficina']),
  s('corchete', 'Corchetera', ['oficina']),
  s('planilla', 'Planilla', ['oficina']),
  s('ok-jefe', 'Ok del jefe', ['oficina']),
  s('reloj-horas-extra', 'Horas extra', ['oficina']),
  s('trineo', 'Trineo', ['ninos', 'familia']),
  s('duende', 'Duende', ['ninos']),
  s('dulce', 'Bastón de dulce', ['ninos', 'familia']),
  s('oso', 'Oso', ['ninos']),
];

export const stickerPorId = (id: string) => STICKERS.find((x) => x.id === id);
