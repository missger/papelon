import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tarifaDespacho, REGIONES } from '../src/data/despacho.ts';

test('tarifas de despacho (provisorias, a costo)', () => {
  assert.equal(tarifaDespacho('retiro'), 0);
  assert.equal(tarifaDespacho('despacho', 'Providencia'), 3990);
  assert.equal(tarifaDespacho('despacho', 'Puente Alto'), 5490);
  assert.equal(tarifaDespacho('despacho', 'Comuna Inventada'), null);
  assert.equal(tarifaDespacho('despacho'), null);
  for (const r of REGIONES) assert.ok(r.tarifa >= 4990 && r.tarifa <= 7990, r.nombre);
  assert.equal(tarifaDespacho('despacho', REGIONES[0].id), REGIONES[0].tarifa);
});
