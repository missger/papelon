import { test } from 'node:test';
import assert from 'node:assert/strict';
import { luminancia, tramoFondo, cobertura, tramoCobertura, tramoFinal, tramoDiseno } from '../src/lib/diseno/tramo.ts';
import { nuevoDiseno } from '../src/lib/diseno/esquema.ts';

const pixeles = (rgb: [number, number, number], n = 4) => new Uint8ClampedArray(Array.from({ length: n }, () => [...rgb, 255]).flat());

test('luminancia relativa WCAG', () => {
  assert.equal(luminancia('#FFFFFF'), 1);
  assert.equal(luminancia('#000000'), 0);
  assert.ok(luminancia('#FFE4E1') >= 0.75);
});

test('tramo del fondo', () => {
  assert.equal(tramoFondo({ tipo: 'ninguno' }), 'blanco');
  assert.equal(tramoFondo({ tipo: 'color', color: '#FFE4E1' }), 'pastel');
  assert.equal(tramoFondo({ tipo: 'color', color: '#C3006A' }), 'color');
  assert.equal(tramoFondo({ tipo: 'degradado', de: '#FFFFFF', a: '#0E0A07', angulo: 0 }), 'color');
  assert.equal(tramoFondo({ tipo: 'trama', trama: 'lunares', color: '#FFFCF9', color2: '#FFE4E1', escala_cm: 2 }), 'pastel');
  assert.equal(tramoFondo({ tipo: 'trama', trama: 'lunares', color: '#FFFCF9', color2: '#1F9D55', escala_cm: 2 }), 'color');
});

test('cobertura y su tramo', () => {
  assert.equal(cobertura(pixeles([255, 255, 255])), 0);
  assert.equal(cobertura(pixeles([0, 0, 0])), 1);
  assert.deepEqual([0.25, 0.5, 0.51].map(tramoCobertura), ['blanco', 'pastel', 'color']);
});

test('tramo final = el más caro (spec)', () => {
  assert.equal(tramoFinal(tramoFondo({ tipo: 'ninguno' }), tramoCobertura(0.6)), 'color');
  assert.equal(tramoFinal(tramoFondo({ tipo: 'color', color: '#FFE4E1' }), tramoCobertura(0.1)), 'pastel');
});

test('tramoDiseno combina fondo y píxeles', () => {
  assert.equal(tramoDiseno(nuevoDiseno(), pixeles([255, 255, 255])), 'blanco');
  assert.equal(tramoDiseno(nuevoDiseno(), pixeles([20, 20, 20])), 'color');
});
