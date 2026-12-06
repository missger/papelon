import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tintaPorMetro, redondear990, precio, tablaPrecios, desde, PRECIO_TUBO } from '../src/data/precios.ts';

test('tinta por metro lineal', () => {
  const casi = (a: number, b: number) => assert.ok(Math.abs(a - b) <= 1, `${a} vs ${b}`);
  casi(tintaPorMetro('blanco'), 1578); casi(tintaPorMetro('pastel'), 3157); casi(tintaPorMetro('color'), 5261);
});

test('redondear990', () => {
  assert.deepEqual([5863, 9052, 12556, 18934].map(redondear990), [5990, 9990, 12990, 18990]);
  assert.equal(redondear990(5990), 5990);
  assert.equal(redondear990(5991), 6990);
});

test('tabla de precios exacta (spec 2026-12-06)', () => {
  assert.deepEqual(tablaPrecios(), {
    pliego: { blanco: 5990, pastel: 7990, color: 9990 },
    pliego_xl: { blanco: 7990, pastel: 9990, color: 12990 },
    kit: { blanco: 12990, pastel: 15990, color: 18990 },
  });
});

test('fijos: digital y tubo', () => {
  assert.equal(precio('digital', 'color'), 2990);
  assert.equal(precio('digital', 'blanco'), 2990);
  assert.equal(PRECIO_TUBO, 2990);
});

test('a medida usa la misma fórmula con margen 2.300 + 1.000·(L − 0,70)', () => {
  assert.equal(precio('a_medida', 'blanco', 70), precio('pliego', 'blanco'));
  assert.ok(precio('a_medida', 'color', 150) > precio('pliego_xl', 'color'));
  assert.throws(() => precio('a_medida', 'blanco', 160));
  assert.throws(() => precio('a_medida', 'blanco', 60));
  assert.throws(() => precio('a_medida', 'blanco'));
});

test('desde = tramo blanco', () => {
  assert.equal(desde('pliego'), 5990);
  assert.equal(desde('kit'), 12990);
});

test('productoPorLargo: 70 pliego, 100 XL, el resto a medida', async () => {
  const { productoPorLargo } = await import('../src/data/precios.ts');
  assert.deepEqual([70, 100, 120, 85, 150].map(productoPorLargo), ['pliego', 'pliego_xl', 'a_medida', 'a_medida', 'a_medida']);
});
