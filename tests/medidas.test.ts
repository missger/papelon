import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cmAPx, ptDeIn, pxPliego, dpiEfectivo, PRESETS, LARGO_MIN, LARGO_MAX, SANGRADO_CM } from '../src/lib/diseno/medidas.ts';
import { crearPrng } from '../src/lib/diseno/prng.ts';

test('valores de referencia del plan', () => {
  assert.equal(cmAPx(60.96, 150), 3600);
  assert.equal(cmAPx(70.6, 150), 4169);
  assert.deepEqual([cmAPx(60.96, 200), cmAPx(70.6, 200)], [4800, 5559]);
  assert.deepEqual(pxPliego(100, 150, true), { w: 3600, h: 5941 });
  assert.equal(ptDeIn(24), 1728);
});

test('pliego sin sangrado y formatos', () => {
  assert.deepEqual(pxPliego(70, 150, false), { w: 3600, h: cmAPx(70, 150) });
  assert.equal(SANGRADO_CM, 0.3);
  assert.deepEqual(Object.keys(PRESETS).map(Number), [70, 100]);
  assert.deepEqual([LARGO_MIN, LARGO_MAX], [70, 150]);
});

test('dpi efectivo', () => {
  assert.equal(Math.round(dpiEfectivo(2400, 20.32)), 300);
});

test('prng determinista y en [0,1)', () => {
  const a = crearPrng(42), b = crearPrng(42), c = crearPrng(43);
  const xa = [a(), a(), a()];
  assert.deepEqual(xa, [b(), b(), b()]);
  assert.notDeepEqual(xa, [c(), c(), c()]);
  for (const x of xa) assert.ok(x >= 0 && x < 1);
});
