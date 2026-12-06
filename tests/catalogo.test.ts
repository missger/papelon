import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OCASIONES, RUTAS_RESERVADAS } from '../src/data/ocasiones.ts';
import { PLANTILLAS } from '../src/data/plantillas/index.ts';
import { validarDiseno } from '../src/lib/diseno/esquema.ts';
import { stickerPorId } from '../src/data/stickers.ts';

test('cada plantilla es un diseño válido', () => {
  for (const p of PLANTILLAS) assert.ok(validarDiseno(p.diseno), p.id);
});

test('stickers existen', () => {
  for (const p of PLANTILLAS) for (const c of p.diseno.motivo.capas)
    if (c.tipo === 'sticker') assert.ok(stickerPorId(c.stickerId), `${p.id}: ${c.stickerId}`);
});

test('ningún slug de ocasión choca con una ruta reservada', () => {
  for (const o of OCASIONES) assert.ok(!RUTAS_RESERVADAS.includes(o.slug), o.slug);
});

test('las fotos de las plantillas son editables y con etiqueta', () => {
  for (const p of PLANTILLAS) for (const c of p.diseno.motivo.capas)
    if (c.tipo === 'foto') { assert.equal(c.editable, true, p.id); assert.ok(c.etiquetaCampo, p.id); }
});
