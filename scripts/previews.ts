// Previews del catálogo dibujadas con render.ts en Node (mismo camino que el PDF del servidor).
// Salida versionada en public/previews/: <id>.avif y <id>.webp (61×40 cm a 24 dpi) + envoltorio.avif (textura de la portada).
import { createCanvas } from '@napi-rs/canvas';
import { mkdirSync, writeFileSync } from 'node:fs';
import { PLANTILLAS } from '../src/data/plantillas/index.ts';
import { dibujarHoja, type Ctx2D } from '../src/lib/diseno/render.ts';
import { recursosNode, registrarFuentes } from './node-recursos.ts';

registrarFuentes();
const r = await recursosNode();
const dest = new URL('../public/previews/', import.meta.url);
mkdirSync(dest, { recursive: true });

const DPI = 24, ALTO_CM = 40;
async function exportar(nombre: string, d: (typeof PLANTILLAS)[number]['diseno'], recorte?: { w: number; h: number }) {
  const hoja = createCanvas(1, 1);
  const { w, h } = dibujarHoja(hoja.getContext('2d') as unknown as Ctx2D, d, r, { dpi: DPI, conSangrado: false });
  const full = createCanvas(w, h);
  dibujarHoja(full.getContext('2d') as unknown as Ctx2D, d, r, { dpi: DPI, conSangrado: false });
  const out = createCanvas(recorte?.w ?? w, recorte?.h ?? Math.round((ALTO_CM / 2.54) * DPI));
  out.getContext('2d').drawImage(full, 0, 0);
  writeFileSync(new URL(`${nombre}.avif`, dest), await out.encode('avif', { quality: 55 }));
  writeFileSync(new URL(`${nombre}.webp`, dest), await out.encode('webp', 72));
  return { w: out.width, h: out.height };
}

for (const p of PLANTILLAS) console.log(p.id, await exportar(p.id, p.diseno));
const tex = PLANTILLAS.find((p) => p.id === 'familia-arbolitos')!;
console.log('envoltorio', await exportar('envoltorio', { ...tex.diseno, formato: 'M' }, { w: 576, h: 576 }));
