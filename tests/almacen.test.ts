import { test } from 'node:test';
import assert from 'node:assert/strict';
import { guardarBorrador, leerBorrador, guardarDiseno, leerDiseno, nuevoId } from '../src/lib/diseno/almacen.ts';
import { nuevoDiseno } from '../src/lib/diseno/esquema.ts';

const memoria = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }; };
const rota = { getItem: () => { throw new Error('bloqueado'); }, setItem: () => { throw new DOMException('lleno', 'QuotaExceededError'); } };

test('borrador: ida y vuelta', () => {
  const s = memoria();
  assert.equal(guardarBorrador(s, nuevoDiseno(100)), true);
  assert.deepEqual(leerBorrador(s), nuevoDiseno(100));
});

test('storage bloqueado o lleno: false y null, sin lanzar', () => {
  assert.equal(guardarBorrador(rota, nuevoDiseno()), false);
  assert.equal(leerBorrador(rota), null);
  assert.equal(guardarDiseno(rota, 'abc', nuevoDiseno()), false);
  assert.equal(leerDiseno(rota, 'abc'), null);
});

test('borrador manipulado → null', () => {
  const s = memoria();
  s.setItem('papelon:borrador:v1', JSON.stringify({ ...nuevoDiseno(), v: 9 }));
  assert.equal(leerBorrador(s), null);
});

test('diseños guardados por id', () => {
  const s = memoria(), id = nuevoId();
  assert.match(id, /^[a-z0-9]{8}$/);
  guardarDiseno(s, id, nuevoDiseno(120));
  assert.equal(leerDiseno(s, id)?.formato, 120);
  assert.equal(leerDiseno(s, 'otro'), null);
});
