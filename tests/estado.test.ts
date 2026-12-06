import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cargarInicial, aplicar, deshacer, rehacer, diseno } from '../src/components/lab/estado.ts';
import { codificarDiseno } from '../src/lib/diseno/enlace.ts';
import { guardarBorrador } from '../src/lib/diseno/almacen.ts';
import { nuevoDiseno } from '../src/lib/diseno/esquema.ts';
import { PLANTILLAS } from '../src/data/plantillas/index.ts';

const memoria = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }; };
const U = (s: string) => new URL('https://x.cl/papelon/laboratorio/' + s);
const p = PLANTILLAS[1];

test('cargarInicial: prioridad enlace → plantilla → borrador → nuevo', async () => {
  const s = memoria(); guardarBorrador(s, nuevoDiseno(120));
  const enlace = await codificarDiseno(nuevoDiseno(100));
  assert.equal((await cargarInicial(U(`?plantilla=${p.id}#d=${enlace}`), s)).origen, 'enlace');
  assert.equal((await cargarInicial(U(`?plantilla=${p.id}`), s)).diseno.motivo.capas.length, p.diseno.motivo.capas.length);
  guardarBorrador(s, nuevoDiseno(120)); // abrir por enlace/plantilla lo reemplaza: se restaura para el caso borrador
  const b = await cargarInicial(U(''), s);
  assert.deepEqual([b.origen, b.diseno.formato], ['borrador', 120]);
  assert.equal((await cargarInicial(U(''), memoria())).origen, 'nuevo');
});

test('cargarInicial: enlace roto o plantilla inexistente caen al siguiente con error legible', async () => {
  const r = await cargarInicial(U('#d=basura!!'), memoria());
  assert.equal(r.origen, 'nuevo');
  assert.match(r.error ?? '', /enlace/i);
  const q = await cargarInicial(U('?plantilla=no-existe'), memoria());
  assert.equal(q.origen, 'nuevo');
  assert.match(q.error ?? '', /plantilla/i);
});

test('aplicar ignora cambios inválidos; deshacer y rehacer', async () => {
  await cargarInicial(U(''), memoria());
  aplicar((d) => ({ ...d, formato: 100 }));
  assert.equal(diseno.value.formato, 100);
  aplicar((d) => ({ ...d, formato: 999 }));
  assert.equal(diseno.value.formato, 100);
  deshacer(); assert.equal(diseno.value.formato, 70);
  rehacer(); assert.equal(diseno.value.formato, 100);
});

test('cargarInicial guarda como borrador lo abierto desde plantilla o enlace (para poder limpiar la URL sin perderlo al recargar)', async () => {
  const { leerBorrador } = await import('../src/lib/diseno/almacen.ts');
  const s = memoria();
  await cargarInicial(U(`?plantilla=${p.id}`), s);
  assert.deepEqual(leerBorrador(s), p.diseno);
  const s2 = memoria(), d = nuevoDiseno(130);
  await cargarInicial(U(`#d=${await codificarDiseno(d)}`), s2);
  assert.deepEqual(leerBorrador(s2), d);
});

test('cargarInicial con plantilla pone diseno.ocasion de la plantilla', async () => {
  const r = await cargarInicial(U('?plantilla=cumple-dinos'), memoria());
  assert.equal(r.origen, 'plantilla');
  assert.equal(r.diseno.ocasion, 'cumpleanos-infantil');
});

test('enlace v1 sin ocasion carga igual (Review Focus 1)', async () => {
  const v1 = nuevoDiseno(100); delete (v1 as { ocasion?: string }).ocasion;
  const r = await cargarInicial(U(`#d=${await codificarDiseno(v1)}`), memoria());
  assert.deepEqual([r.origen, r.diseno.formato, r.diseno.ocasion], ['enlace', 100, undefined]);
});
