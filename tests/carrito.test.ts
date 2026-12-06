import { test } from 'node:test';
import assert from 'node:assert/strict';
import { agregar, quitar, cambiarProducto, subtotal, total, cantidad, claveLinea, leerCarrito, guardarCarrito, type Linea } from '../src/lib/carrito.ts';

const base: Omit<Linea, 'cant'> = { producto: 'pliego', largo_cm: 70, tramo: 'color', tubo: true, disenoId: 'ab12cd34', nombreDiseno: 'Tío Pancho' };
const memoria = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), m }; };

test('subtotal: pliego color + tubo', () => {
  assert.equal(subtotal({ ...base, cant: 1 }), 9990 + 2990);
  assert.equal(subtotal({ ...base, cant: 2 }), 2 * (9990 + 2990));
});

test('digital ignora el tubo', () => {
  assert.equal(subtotal({ ...base, producto: 'digital', cant: 1 }), 2990);
  assert.equal(agregar([], { ...base, producto: 'digital' })[0].tubo, false);
});

test('total suma el despacho', () => {
  assert.equal(total(agregar([], base), 3990), 9990 + 2990 + 3990);
});

test('misma clave suma cantidad; otro producto es otra línea', () => {
  let l = agregar(agregar([], base), base);
  assert.equal(l.length, 1); assert.equal(l[0].cant, 2);
  l = agregar(l, { ...base, producto: 'kit' });
  assert.equal(l.length, 2); assert.equal(cantidad(l), 3);
});

test('quitar baja la cantidad y elimina en 0', () => {
  const k = claveLinea({ ...base, cant: 1 });
  let l = agregar(agregar([], base), base);
  l = quitar(l, k); assert.equal(l[0].cant, 1);
  assert.deepEqual(quitar(l, k), []);
});

test('cambiarProducto fusiona con una línea existente', () => {
  let l = agregar(agregar([], base), { ...base, producto: 'pliego_xl', largo_cm: 100 });
  l = cambiarProducto(l, claveLinea({ ...base, cant: 1 }), 'pliego_xl', 100);
  assert.equal(l.length, 1); assert.equal(l[0].cant, 2); assert.equal(l[0].producto, 'pliego_xl');
});

test('un precio inyectado en storage no cambia el total', () => {
  const s = memoria();
  s.setItem('papelon:carrito:v1', JSON.stringify([{ ...base, cant: 1, precio: 1 }]));
  const l = leerCarrito(s);
  assert.equal(total(l), 9990 + 2990);
  assert.equal('precio' in l[0], false);
});

test('leerCarrito descarta basura', () => {
  const s = memoria();
  s.setItem('papelon:carrito:v1', '{roto');
  assert.deepEqual(leerCarrito(s), []);
  s.setItem('papelon:carrito:v1', JSON.stringify([{ ...base, cant: 1, producto: 'gratis' }, { ...base, cant: 999 }, { ...base, cant: 1, largo_cm: 300 }, { ...base, cant: 1 }]));
  assert.equal(leerCarrito(s).length, 1);
});

test('guardarCarrito con cuota llena devuelve false', () => {
  const s = { setItem: () => { throw new DOMException('lleno', 'QuotaExceededError'); } };
  assert.equal(guardarCarrito(s, agregar([], base)), false);
  const ok = memoria();
  assert.equal(guardarCarrito(ok, agregar([], base)), true);
  assert.equal(leerCarrito(ok).length, 1);
});

test('disenoDeLinea: el enlace del taller usa el largo de la línea (si cambió el producto en el carrito)', async () => {
  const { disenoDeLinea } = await import('../src/lib/carrito.ts');
  const d = { formato: 70, otra: 1 };
  assert.deepEqual(disenoDeLinea(d, { producto: 'pliego_xl', largo_cm: 100 }), { formato: 100, otra: 1 });
  assert.deepEqual(disenoDeLinea(d, { producto: 'digital', largo_cm: 70 }), d);
});

