import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { dibujarHoja, dibujarCapa, type Ctx2D, type Recursos } from '../src/lib/diseno/render.ts';
import { validarDiseno, type CapaTexto } from '../src/lib/diseno/esquema.ts';
import { registrarFuentes } from '../scripts/node-recursos.ts';

registrarFuentes();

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

test('medirCapa: caja en px de cada tipo de capa (hit del lienzo y Transformer)', async () => {
  const { medirCapa } = await import('../src/lib/diseno/render.ts');
  const { createCanvas } = await import('@napi-rs/canvas');
  const ctx = createCanvas(10, 10).getContext('2d') as any;
  const r = { fotos: new Map([['f', { width: 200, height: 100 }]]), stickers: new Map([['s', { width: 200, height: 200 }]]) };
  const b = { id: 'a', x: 0, y: 0, rot: 0, escala: 1, editable: true };
  assert.deepEqual(medirCapa(ctx, { ...b, tipo: 'sticker', stickerId: 's', ancho_cm: 4 }, r, 10), { w: 40, h: 40 });
  assert.deepEqual(medirCapa(ctx, { ...b, tipo: 'foto', fotoId: 'f', mascara: 'circulo', recorte: { x: 0, y: 0, w: 1, h: 1 }, ancho_cm: 6 }, r, 10), { w: 60, h: 30 });
  assert.deepEqual(medirCapa(ctx, { ...b, tipo: 'foto', fotoId: 'no', mascara: 'circulo', recorte: { x: 0, y: 0, w: 1, h: 1 }, ancho_cm: 6 }, r, 10), { w: 60, h: 60 });
  const t = medirCapa(ctx, { ...b, tipo: 'texto', texto: 'Hola', fuente: 'bricolage', tamano_pt: 72, color: '#000000' }, r, 10);
  assert.equal(Math.round(t.h), 25); // 72 pt = 2,54 cm → 25,4 px
  assert.ok(t.w > 30 && t.w < 120, `ancho ${t.w}`);
});

test('las 6 bases de Cumpleaños infantil se dibujan a 6 dpi con sus stickers reales', async () => {
  const { plantillasDe } = await import('../src/data/plantillas/index.ts');
  const { stickerPorId } = await import('../src/data/stickers.ts');
  const bases = plantillasDe('cumpleanos-infantil');
  assert.equal(bases.length, 6);
  for (const p of bases) {
    const r: Recursos = { fotos: new Map(), stickers: new Map() };
    for (const capa of p.diseno.motivo.capas) if (capa.tipo === 'sticker' && !r.stickers.has(capa.stickerId))
      r.stickers.set(capa.stickerId, await loadImage(readFileSync(new URL(`../public/${stickerPorId(capa.stickerId)!.archivo}`, import.meta.url))));
    const tam = dibujarHoja(createCanvas(1, 1).getContext('2d') as unknown as Ctx2D, p.diseno, r, { dpi: 6, conSangrado: false });
    const c = createCanvas(tam.w, tam.h);
    dibujarHoja(c.getContext('2d') as unknown as Ctx2D, p.diseno, r, { dpi: 6, conSangrado: false });
    assert.ok(tam.w > 100 && tam.h > 100, p.id);
  }
});
