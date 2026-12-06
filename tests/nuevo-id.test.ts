import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nuevoId } from '../src/lib/diseno/almacen.ts';

test('nuevoId funciona sin crypto.randomUUID (http en la red local no es contexto seguro)', () => {
  const original = crypto.randomUUID;
  // @ts-expect-error simula un navegador en contexto no seguro
  crypto.randomUUID = undefined;
  try {
    const ids = new Set(Array.from({ length: 200 }, () => nuevoId()));
    assert.equal(ids.size, 200);
    for (const id of ids) assert.match(id, /^[0-9a-f]{8}$/);
  } finally { crypto.randomUUID = original; }
});
