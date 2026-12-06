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

const URL_FUENTE: Partial<Record<FuenteId, string>> = { pacifico, bungee, caveat, fredoka, navidad }; // bricolage ya viene en global.css
const fuentes = new Map<FuenteId, Promise<void>>();

export const recursosVacios = (): Recursos => ({ fotos: new Map(), stickers: new Map() });

const imagen = (src: string) => new Promise<HTMLImageElement>((ok, mal) => {
  const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = mal; i.src = src;
});

/** Clave de lo que necesita una capa (para no pedir dos veces lo mismo). */
export const claveCapa = (c: Capa) => (c.tipo === 'sticker' ? 's:' + c.stickerId : c.tipo === 'foto' ? 'f:' + c.fotoId : 't:' + c.fuente);

/** Carga lo que necesita una capa dentro de `r`. Lanza si no existe (foto borrada, sticker desconocido). */
export async function cargarCapa(c: Capa, r: Recursos): Promise<void> {
  if (c.tipo === 'sticker') {
    const s = stickerPorId(c.stickerId);
    if (!s) throw new Error('sticker desconocido');
    r.stickers.set(c.stickerId, await imagen(ruta('/' + s.archivo)));
  } else if (c.tipo === 'foto') {
    if (c.fotoId === 'tu-foto') { r.fotos.set('tu-foto', await imagen(ruta('/lab/tu-foto.svg'))); return; }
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
