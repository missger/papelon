// Carga en el navegador lo que render.ts necesita para un diseño: stickers (SVG), fotos (IndexedDB) y fuentes.
// Sin estado reactivo: lo usan el laboratorio (con su señal de redibujo) y el carrito (miniaturas).
import type { Capa, Diseno } from './esquema.ts';
import type { Recursos } from './render.ts';
import { familiaDe, type FuenteId } from './fuentes.ts';
import { stickerPorId } from '../../data/stickers.ts';
import { leerFoto } from '../foto.ts';
import { ruta } from '../ruta.ts';
import pacifico from '@fontsource/pacifico/files/pacifico-latin-400-normal.woff2?url';
import bungee from '@fontsource/bungee/files/bungee-latin-400-normal.woff2?url';
import caveat from '@fontsource/caveat/files/caveat-latin-400-normal.woff2?url';
import fredoka from '@fontsource/fredoka/files/fredoka-latin-400-normal.woff2?url';
import navidad from '@fontsource/mountains-of-christmas/files/mountains-of-christmas-latin-400-normal.woff2?url';
import bricolage from '@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2?url';

// Todas bajo demanda: la interfaz usa Fredoka, pero los diseños pueden usar cualquiera (incluida la Grotesca de la v1)
const URL_FUENTE: Partial<Record<FuenteId, string>> = { bricolage, pacifico, bungee, caveat, fredoka, navidad };
const fuentes = new Map<FuenteId, Promise<void>>();

export const recursosVacios = (): Recursos => ({ fotos: new Map(), stickers: new Map() });

const imagen = (src: string) => new Promise<HTMLImageElement>((ok, mal) => {
  const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = mal; i.src = src;
});

/** Un SVG dibujado en canvas se re-rasteriza en cada drawImage; el pliego lo dibuja ~30 veces por cuadro.
 *  Se rasteriza una sola vez a 768 px (sobra para pantalla; el PDF se hace en el servidor). */
async function svgComoBitmap(src: string): Promise<HTMLCanvasElement | HTMLImageElement> {
  const i = await imagen(src);
  const lado = 768, f = lado / Math.max(i.naturalWidth || lado, i.naturalHeight || lado);
  const c = document.createElement('canvas');
  c.width = Math.round((i.naturalWidth || lado) * f); c.height = Math.round((i.naturalHeight || lado) * f);
  const ctx = c.getContext('2d');
  if (!ctx) return i;
  ctx.drawImage(i, 0, 0, c.width, c.height);
  return c;
}

/** Clave de lo que necesita una capa (para no pedir dos veces lo mismo). */
export const claveCapa = (c: Capa) => (c.tipo === 'sticker' ? 's:' + c.stickerId : c.tipo === 'foto' ? 'f:' + c.fotoId : 't:' + c.fuente);

/** Carga lo que necesita una capa dentro de `r`. Lanza si no existe (foto borrada, sticker desconocido). */
export async function cargarCapa(c: Capa, r: Recursos): Promise<void> {
  if (c.tipo === 'sticker') {
    const s = stickerPorId(c.stickerId);
    if (!s) throw new Error('sticker desconocido');
    r.stickers.set(c.stickerId, await svgComoBitmap(ruta('/' + s.archivo)));
  } else if (c.tipo === 'foto') {
    if (c.fotoId === 'tu-foto') { r.fotos.set('tu-foto', await svgComoBitmap(ruta('/lab/tu-foto.svg'))); return; }
    const b = await leerFoto(c.fotoId);
    if (!b) throw new Error('sin foto');
    r.fotos.set(c.fotoId, await createImageBitmap(b));
  } else {
    const url = URL_FUENTE[c.fuente];
    if (!url) return;
    // weight 100–900: el navegador no inventa negrita (igual que Skia en el servidor)
    if (!fuentes.has(c.fuente)) fuentes.set(c.fuente, new FontFace(familiaDe(c.fuente), `url(${url})`, { weight: '100 900' }).load().then((f) => { document.fonts.add(f); }));
    await fuentes.get(c.fuente);
  }
}

/** Todo lo de un diseño; lo que falla queda fuera (render.ts dibuja un hueco en su lugar). */
export async function cargarRecursos(d: Diseno, r: Recursos = recursosVacios()): Promise<Recursos> {
  await Promise.allSettled(d.motivo.capas.map((c) => cargarCapa(c, r)));
  return r;
}
