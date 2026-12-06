import { test } from 'node:test';
import assert from 'node:assert/strict';
import { elegirAlmacen, enMemoria } from '../src/lib/almacen-seguro.ts';

test('usa el storage real si se puede escribir', () => {
  const m = new Map<string, string>();
  const real = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
  assert.equal(elegirAlmacen(() => real), real);
  assert.equal(m.size, 0); // la prueba de escritura no deja basura
});

test('storage bloqueado, inexistente o que lanza al leerlo → memoria compartida (sobrevive a la navegación del ClientRouter)', () => {
  const bloqueado = { getItem: () => null, setItem: () => { throw new DOMException('no', 'SecurityError'); }, removeItem: () => {} };
  const a = elegirAlmacen(() => bloqueado);
  const b = elegirAlmacen(() => { throw new Error('acceso denegado'); });
  assert.equal(a, b);
  assert.equal(a, enMemoria);
  a.setItem('x', '1');
  assert.equal(b.getItem('x'), '1');
});
