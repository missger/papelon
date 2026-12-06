import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DATOS_TRANSFERENCIA, pendiente, textoDatos } from '../src/lib/envio/transferencia.ts';

test('textoDatos incluye monto formateado y los 6 campos', () => {
  const t = textoDatos(15980);
  for (const v of Object.values(DATOS_TRANSFERENCIA)) assert.ok(t.includes(v));
  for (const k of ['Banco', 'Tipo de cuenta', 'N° de cuenta', 'RUT', 'Nombre', 'Correo']) assert.match(t, new RegExp(k));
  assert.match(t, /Monto: \$ 15\.980/);
});

test('pendiente() es true con los datos actuales', () => {
  assert.equal(pendiente(), true);
});
