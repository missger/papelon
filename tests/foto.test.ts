import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcularReduccion, nivelDpi } from '../src/lib/foto.ts';

test('reduce el lado mayor a 2400 manteniendo proporción', () => {
  assert.deepEqual(calcularReduccion(6000, 4000), { w: 2400, h: 1600 });
  assert.deepEqual(calcularReduccion(3000, 6000), { w: 1200, h: 2400 });
  assert.deepEqual(calcularReduccion(1000, 800), { w: 1000, h: 800 });
});

test('nivel de dpi: bajo 120 es advertencia', () => {
  assert.equal(nivelDpi(119), 'advertencia');
  assert.equal(nivelDpi(120), 'ok');
});
