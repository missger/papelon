import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { OCASIONES, GRUPOS, RUTAS_RESERVADAS, ocasionPorSlug } from '../src/data/ocasiones.ts';
import { frasesDe } from '../src/data/frases.ts';
import { STICKERS, stickersDe } from '../src/data/stickers.ts';
import { PLANTILLAS, plantillasDe, etiquetas } from '../src/data/plantillas/index.ts';
import { validarDiseno } from '../src/lib/diseno/esquema.ts';

const listas = OCASIONES.filter((o) => o.estado === 'lista');
const EMOJI = /\p{Extended_Pictographic}/u;

test('26 ocasiones, slugs únicos, kebab ascii, ninguno en RUTAS_RESERVADAS', () => {
  assert.equal(OCASIONES.length, 26);
  assert.equal(new Set(OCASIONES.map((o) => o.slug)).size, 26);
  for (const o of OCASIONES) { assert.match(o.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, o.slug); assert.ok(!RUTAS_RESERVADAS.includes(o.slug), o.slug); }
});

test('grupos: 8 fechas, 10 hitos, 4 sociales, 4 empresas', () => {
  const n = (g: string) => OCASIONES.filter((o) => o.grupo === g).length;
  assert.deepEqual([n('fechas'), n('hitos'), n('sociales'), n('empresas')], [8, 10, 4, 4]);
  assert.deepEqual(GRUPOS.map((g) => g.id), ['fechas', 'hitos', 'sociales', 'empresas']);
});

test('dias-por-rubro trae 5 rubros', () => {
  assert.deepEqual(ocasionPorSlug('dias-por-rubro')?.rubros?.map((r) => r.id), ['enfermeria', 'medicina', 'ingenieria', 'construccion', 'secretaria']);
});

for (const o of listas) {
  test(`${o.slug}: ≥8 frases ≤40 caracteres sin emoji`, () => {
    const f = frasesDe(o.slug);
    assert.ok(f.length >= 8, `${f.length}`);
    for (const x of f) { assert.ok(x.texto.length <= 40, x.texto); assert.doesNotMatch(x.texto, EMOJI); }
  });
  test(`${o.slug}: ≥8 stickers con archivo existente`, () => {
    const s = stickersDe(o.slug);
    assert.ok(s.length >= 8, `${s.length}`);
    for (const x of s) assert.ok(existsSync(new URL(`../public/${x.archivo}`, import.meta.url)), x.archivo);
  });
  test(`${o.slug}: 6 plantillas válidas con diseno.ocasion === slug`, () => {
    const ps = plantillasDe(o.slug);
    assert.equal(ps.length, 6);
    for (const p of ps) { assert.ok(validarDiseno(p.diseno), p.id); assert.equal(p.diseno.ocasion, o.slug, p.id); }
  });
  test(`${o.slug}: las plantillas solo usan stickers de la ocasión`, () => {
    const ok = new Set(stickersDe(o.slug).map((s) => s.id));
    for (const p of plantillasDe(o.slug)) for (const c of p.diseno.motivo.capas) if (c.tipo === 'sticker') assert.ok(ok.has(c.stickerId), `${p.id}: ${c.stickerId}`);
  });
  test(`${o.slug}: entre las 6 hay conFoto, conNombre y fondoBlanco`, () => {
    const e = plantillasDe(o.slug).map(etiquetas);
    assert.ok(e.some((x) => x.conFoto)); assert.ok(e.some((x) => x.conNombre)); assert.ok(e.some((x) => x.fondoBlanco));
  });
}

test('ningún sticker adultos/empresa está en una ocasión de audiencia ninos', () => {
  for (const s of STICKERS) if (s.publico === 'adultos' || s.publico === 'empresa')
    for (const o of s.ocasiones) assert.notEqual(ocasionPorSlug(o)?.audiencia, 'ninos', `${s.id} en ${o}`);
});

test('ningún sticker ninos está en despedida-soltera/soltero', () => {
  for (const s of STICKERS) if (s.publico === 'ninos')
    assert.ok(!s.ocasiones.some((o) => o === 'despedida-soltera' || o === 'despedida-soltero'), s.id);
});

test('todo sticker.ocasiones existe', () => {
  for (const s of STICKERS) { assert.ok(s.ocasiones.length > 0, s.id); for (const o of s.ocasiones) assert.ok(ocasionPorSlug(o), `${s.id}: ${o}`); }
});

test('stickersDe(undefined) devuelve solo publico todos de ocasiones lista', () => {
  for (const s of stickersDe(undefined)) {
    assert.equal(s.publico, 'todos', s.id);
    assert.ok(s.ocasiones.some((o) => ocasionPorSlug(o)?.estado === 'lista'), s.id);
  }
});

test('ids de plantillas únicos', () => {
  assert.equal(new Set(PLANTILLAS.map((p) => p.id)).size, PLANTILLAS.length);
});
