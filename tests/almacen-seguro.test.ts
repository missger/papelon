import { test } from 'node:test';
import assert from 'node:assert/strict';
import { elegirAlmacen, enMemoria } from '../src/lib/almacen-seguro.ts';

test('usa el storage real si se puede escribir', () => {
  const m = new Map<string, string>();
  const real = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
  const s = elegirAlmacen(() => real);
  assert.equal(m.size, 0); // la prueba de escritura no deja basura
  s.setItem('k', 'v');
  assert.equal(m.get('k'), 'v');
  assert.equal(s.getItem('k'), 'v');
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

test('storage casi lleno: la prueba chica pasa pero una escritura grande falla → esa clave queda en memoria y se lee igual', () => {
  const m = new Map<string, string>();
  const casiLleno = { getItem: (k: string) => m.get(k) ?? null, removeItem: (k: string) => void m.delete(k),
    setItem: (k: string, v: string) => { if (v.length > 100) throw new DOMException('cuota', 'QuotaExceededError'); m.set(k, v); } };
  const s = elegirAlmacen(() => casiLleno);
  const grande = 'x'.repeat(5000);
  assert.doesNotThrow(() => s.setItem('papelon:diseno:abc', grande));
  assert.equal(s.getItem('papelon:diseno:abc'), grande);
  s.setItem('chica', '1');
  assert.equal(m.get('chica'), '1');
});
