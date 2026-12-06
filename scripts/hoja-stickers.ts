// Hoja de contacto de stickers dibujada con render.ts (mismo camino que las previews y el PDF).
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { readFileSync, writeFileSync } from 'node:fs';
import { STICKERS } from '../src/data/stickers.ts';
import { dibujarCapa, type Ctx2D, type Recursos } from '../src/lib/diseno/render.ts';

const r: Recursos = { fotos: new Map(), stickers: new Map() };
for (const s of STICKERS) r.stickers.set(s.id, await loadImage(readFileSync(new URL(`../public/${s.archivo}`, import.meta.url))));
const celda = 160, cols = 5, filas = Math.ceil(STICKERS.length / cols);
const c = createCanvas(cols * celda, filas * celda), ctx = c.getContext('2d');
ctx.fillStyle = '#FCF1E7'; ctx.fillRect(0, 0, c.width, c.height);
STICKERS.forEach((s, i) => {
  ctx.save(); ctx.translate((i % cols) * celda + celda / 2, Math.floor(i / cols) * celda + celda / 2);
  dibujarCapa(ctx as unknown as Ctx2D, { tipo: 'sticker', id: s.id, x: 0, y: 0, rot: 0, escala: 1, editable: true, stickerId: s.id, ancho_cm: 5 }, r, 26);
  ctx.restore();
});
writeFileSync(process.argv[2] ?? '../auditoria/stickers.png', c.toBuffer('image/png'));
