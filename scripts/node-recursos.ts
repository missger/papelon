// Carga en Node (Skia) las mismas fuentes y stickers que usa el navegador. Para previews, tests y, después, el PDF.
import { GlobalFonts, loadImage } from '@napi-rs/canvas';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { FUENTES } from '../src/lib/diseno/fuentes.ts';
import { STICKERS } from '../src/data/stickers.ts';
import type { Recursos } from '../src/lib/diseno/render.ts';

const raiz = new URL('../', import.meta.url);

export function registrarFuentes(): void {
  for (const f of FUENTES) {
    const dir = new URL(`node_modules/${f.paquete}/files/`, raiz);
    const archivo = readdirSync(dir).find((n) => /-latin-(wght-normal|400-normal)\.woff2$/.test(n));
    if (!archivo) throw new Error(`Sin woff2 latin para ${f.paquete}`);
    GlobalFonts.registerFromPath(fileURLToPath(new URL(archivo, dir)), f.familia);
  }
}

export async function recursosNode(): Promise<Recursos> {
  const stickers = new Map();
  for (const s of STICKERS) stickers.set(s.id, await loadImage(readFileSync(new URL(`public/${s.archivo}`, raiz))));
  const fotos = new Map([['tu-foto', await loadImage(readFileSync(new URL('public/lab/tu-foto.svg', raiz)))]]);
  return { fotos, stickers };
}
