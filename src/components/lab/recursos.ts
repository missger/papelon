// Recursos del navegador para render.ts: stickers (SVG del sitio), fotos (IndexedDB) y fuentes (FontFace).
// Mismos archivos que registra scripts/node-recursos.ts en Node, para que el lienzo y el PDF coincidan.
import { signal } from '@preact/signals';
import type { Diseno } from '../../lib/diseno/esquema.ts';
import type { Recursos } from '../../lib/diseno/render.ts';
import { familiaDe, type FuenteId } from '../../lib/diseno/fuentes.ts';
import { stickerPorId } from '../../data/stickers.ts';
import { leerFoto } from '../../lib/foto.ts';
import { ruta } from '../../lib/ruta.ts';
import pacifico from '@fontsource/pacifico/files/pacifico-latin-400-normal.woff2?url';
import bungee from '@fontsource/bungee/files/bungee-latin-400-normal.woff2?url';
import caveat from '@fontsource/caveat/files/caveat-latin-400-normal.woff2?url';
import fredoka from '@fontsource/fredoka/files/fredoka-latin-400-normal.woff2?url';
import navidad from '@fontsource/mountains-of-christmas/files/mountains-of-christmas-latin-400-normal.woff2?url';

const URL_FUENTE: Partial<Record<FuenteId, string>> = { pacifico, bungee, caveat, fredoka, navidad }; // bricolage ya viene en global.css

export const recursos: Recursos = { fotos: new Map(), stickers: new Map() };
/** Sube cada vez que llega un recurso nuevo: el lienzo se vuelve a dibujar. */
export const versionRecursos = signal(0);
const pedidos = new Set<string>();

const imagen = (src: string) => new Promise<HTMLImageElement>((ok, mal) => {
  const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = mal; i.src = src;
});

function una(clave: string, cargar: () => Promise<void>) {
  if (pedidos.has(clave)) return;
  pedidos.add(clave);
  cargar().then(() => { versionRecursos.value++; }, () => pedidos.delete(clave));
}

/** Registra una foto recién subida (ya en memoria) sin pasar por IndexedDB. */
export function agregarFoto(id: string, bmp: ImageBitmap) {
  recursos.fotos.set(id, bmp); pedidos.add('f:' + id); versionRecursos.value++;
}

export function asegurarRecursos(d: Diseno): void {
  for (const c of d.motivo.capas) {
    if (c.tipo === 'sticker') {
      const s = stickerPorId(c.stickerId);
      if (s) una('s:' + c.stickerId, async () => { recursos.stickers.set(c.stickerId, await imagen(ruta('/' + s.archivo))); });
    } else if (c.tipo === 'foto') {
      una('f:' + c.fotoId, async () => {
        if (c.fotoId === 'tu-foto') { recursos.fotos.set('tu-foto', await imagen(ruta('/lab/tu-foto.svg'))); return; }
        const b = await leerFoto(c.fotoId);
        if (!b) throw new Error('sin foto');
        recursos.fotos.set(c.fotoId, await createImageBitmap(b));
      });
    } else {
      const url = URL_FUENTE[c.fuente];
      // weight 100–900: el navegador no inventa negrita (igual que Skia en el servidor)
      if (url) una('t:' + c.fuente, async () => { const f = new FontFace(familiaDe(c.fuente), `url(${url})`, { weight: '100 900' }); document.fonts.add(await f.load()); });
    }
  }
}
