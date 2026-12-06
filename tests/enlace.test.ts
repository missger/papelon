import { test } from 'node:test';
import assert from 'node:assert/strict';
import { codificarDiseno, decodificarDiseno, enlaceDiseno } from '../src/lib/diseno/enlace.ts';
import { PLANTILLAS } from '../src/data/plantillas/index.ts';

const mayor = [...PLANTILLAS].sort((a, b) => JSON.stringify(b.diseno).length - JSON.stringify(a.diseno).length)[0].diseno;

test('ida y vuelta de la plantilla más grande, en menos de 1.500 caracteres', async () => {
  const s = await codificarDiseno(mayor);
  assert.ok(s.length < 1500, `largo ${s.length}`);
  assert.match(s, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(await decodificarDiseno(s), mayor);
});

test('basura, truncado o manipulado → null (nunca lanza)', async () => {
  const s = await codificarDiseno(mayor);
  assert.equal(await decodificarDiseno('xx'), null);
  assert.equal(await decodificarDiseno(''), null);
  assert.equal(await decodificarDiseno(s.slice(0, Math.floor(s.length / 2))), null);
  const malo = structuredClone(mayor) as any; malo.motivo.capas[0].escala = 99;
  const forjado = await codificarDiseno(malo);
  assert.equal(await decodificarDiseno(forjado), null);
});

test('enlaceDiseno arma la ruta del laboratorio', async () => {
  const u = await enlaceDiseno('https://missger.github.io/papelon', mayor);
  assert.match(u, /^https:\/\/missger\.github\.io\/papelon\/laboratorio\/#d=[A-Za-z0-9_-]+$/);
});
