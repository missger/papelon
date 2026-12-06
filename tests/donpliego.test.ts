import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { cuerpo, cara, POSES, EXPRESIONES } from '../src/lib/donpliego/arte.ts';

const PERMITIDOS = new Set(['#1d1230', '#7A3FD1', '#FF7A1A', '#FFE14D', '#F7B98B', '#F0806A', '#F4F2EA', '#FFFFFF', '#D98F6E', '#4A2A80', '#FFB25C'].map((c) => c.toUpperCase()));
const todos = () => [...POSES.flatMap((p) => EXPRESIONES.map((e) => cuerpo(p, e))), ...EXPRESIONES.map((e) => cara(e))];

test('cada pose y expresión produce un SVG con viewBox y sin href externos (solo #ids)', () => {
  assert.deepEqual([...POSES], ['saluda', 'pincel', 'lapiz', 'tijeras', 'camara', 'regalo']);
  assert.deepEqual([...EXPRESIONES], ['explica', 'feliz', 'uy']);
  for (const s of todos()) {
    assert.match(s, /^<svg[^>]+viewBox="[^"]+"/);
    for (const h of s.matchAll(/href="([^"]*)"/g)) assert.match(h[1], /^#/, h[1]);
    assert.doesNotMatch(s, /<script|on\w+=|<image|<foreignObject|filter=/i);
  }
});

test('solo usa colores de la paleta del personaje y la tinta', () => {
  for (const s of todos()) for (const m of s.matchAll(/#[0-9A-Fa-f]{6}\b/g)) assert.ok(PERMITIDOS.has(m[0].toUpperCase()), m[0]);
});

test('dos llamadas no comparten ids', () => {
  const ids = (s: string) => [...s.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  const a = ids(cuerpo('saluda')), b = ids(cuerpo('saluda'));
  assert.ok(a.length > 0);
  assert.equal(a.filter((x) => b.includes(x)).length, 0);
});

test('cuerpo + 3 caras + 6 poses ≤ 9 KB gzip en total', () => {
  const total = gzipSync([...POSES.map((p) => cuerpo(p)), ...EXPRESIONES.map((e) => cara(e))].join('')).length;
  assert.ok(total <= 9 * 1024, `${total} B`);
});
