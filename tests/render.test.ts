import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas';
import { dibujarHoja, dibujarCapa, type Ctx2D, type Recursos } from '../src/lib/diseno/render.ts';
import { validarDiseno, type CapaTexto } from '../src/lib/diseno/esquema.ts';
import { FUENTES } from '../src/lib/diseno/fuentes.ts';

for (const f of FUENTES) {
  const dir = new URL(`../node_modules/${f.paquete}/files/`, import.meta.url);
  const nombre = readdirLatin(dir);
  GlobalFonts.registerFromPath(fileURLToPath(new URL(nombre, dir)), f.familia);
}
function readdirLatin(dir: URL): string {
  const fs = readdirSync(dir).filter((n) => /-latin-(wght-normal|400-normal)\.woff2$/.test(n));
  return fs[0];
}

const fixture = validarDiseno(JSON.parse(readFileSync(new URL('./fixtures/diseno-prueba.json', import.meta.url), 'utf8')))!;
const SVG_CUADRO = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect x="10" y="10" width="180" height="180" rx="30" fill="#006496"/></svg>';

async function recursos(): Promise<Recursos> {
  return { fotos: new Map(), stickers: new Map([['cuadro', await loadImage(Buffer.from(SVG_CUADRO))]]) };
}

test('render a 20 dpi igual a la referencia', async () => {
  const r = await recursos();
  const c = createCanvas(1, 1);
  const tam = dibujarHoja(c.getContext('2d') as unknown as Ctx2D, fixture, r, { dpi: 20, conSangrado: true });
  const lienzo = createCanvas(tam.w, tam.h);
  dibujarHoja(lienzo.getContext('2d') as unknown as Ctx2D, fixture, r, { dpi: 20, conSangrado: true });
  const ref = new URL('./referencias/render-20dpi.png', import.meta.url);
  if (!existsSync(ref)) { writeFileSync(ref, lienzo.toBuffer('image/png')); assert.fail('Referencia creada: revisarla a ojo y volver a correr'); }
  const img = await loadImage(readFileSync(ref));
  assert.deepEqual([img.width, img.height], [tam.w, tam.h]);
  const cr = createCanvas(tam.w, tam.h); const xr = cr.getContext('2d'); xr.drawImage(img, 0, 0);
  const a = lienzo.getContext('2d').getImageData(0, 0, tam.w, tam.h).data;
  const b = xr.getImageData(0, 0, tam.w, tam.h).data;
  let suma = 0; for (let i = 0; i < a.length; i++) suma += Math.abs(a[i] - b[i]);
  assert.ok(suma / a.length < 2, `diferencia media ${(suma / a.length).toFixed(2)}`);
});

test('recurso faltante y texto de 40 caracteres no lanzan', async () => {
  const x = createCanvas(400, 400).getContext('2d') as unknown as Ctx2D;
  const vacio: Recursos = { fotos: new Map(), stickers: new Map() };
  for (const capa of fixture.motivo.capas) dibujarCapa(x, capa, vacio, 20);
  const largo: CapaTexto = { ...(fixture.motivo.capas[1] as CapaTexto), texto: 'Ñ'.repeat(40) };
  dibujarCapa(x, largo, vacio, 20);
});
