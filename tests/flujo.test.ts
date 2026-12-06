import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SUBPASOS, siguiente, anterior, entrada, guardarEstado, leerEstado, type EstadoTaller } from '../src/components/taller/flujo.ts';

const base: EstadoTaller = { paso: 1, sub: 'fondo', ayudaVista: false };
const U = (s = '') => new URL('https://x.cl/papelon/taller/' + s);
const memoria = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), m }; };

test('SUBPASOS en el orden aprobado', () => {
  assert.deepEqual(SUBPASOS, ['fondo', 'frase', 'stickers', 'foto', 'patron', 'envuelto']);
});

test('siguiente recorre paso 1 → 2 → fondo→frase→stickers→foto→patron→envuelto → paso 4', () => {
  let e = base;
  const visto: string[] = [];
  for (let i = 0; i < 8; i++) { e = siguiente(e); visto.push(e.paso === 3 ? e.sub : `paso ${e.paso}`); }
  assert.deepEqual(visto, ['paso 2', 'fondo', 'frase', 'stickers', 'foto', 'patron', 'envuelto', 'paso 4']);
});

test('anterior desde fondo vuelve al paso 2; desde el paso 4 vuelve a envuelto', () => {
  assert.equal(anterior({ ...base, ocasion: 'cumpleanos-infantil', paso: 3, sub: 'fondo' }).paso, 2);
  assert.deepEqual([anterior({ ...base, paso: 4 }).paso, anterior({ ...base, paso: 4 }).sub], [3, 'envuelto']);
  assert.equal(anterior(base).paso, 1);
});

test('entrada: plantilla → paso 3 en fondo con la ocasión de la plantilla', () => {
  const r = entrada(U(), null, 'plantilla', 'cumpleanos-infantil');
  assert.deepEqual([r.estado.paso, r.estado.sub, r.estado.ocasion, r.aviso], [3, 'fondo', 'cumpleanos-infantil', undefined]);
});

test('entrada: enlace → paso 3 en envuelto y abre el orden del Taller', () => {
  const r = entrada(U(), null, 'enlace', undefined);
  assert.deepEqual([r.estado.paso, r.estado.sub, r.abrirOrden], [3, 'envuelto', true]);
});

test('entrada: ?ocasion= lista → paso 1 con la ocasión elegida', () => {
  const r = entrada(U('?ocasion=cumpleanos-infantil'), null, 'nuevo');
  assert.deepEqual([r.estado.paso, r.estado.ocasion, r.aviso], [1, 'cumpleanos-infantil', undefined]);
});

test('entrada: ?ocasion= pronto → paso 1 con aviso', () => {
  const r = entrada(U('?ocasion=navidad'), null, 'nuevo');
  assert.deepEqual([r.estado.paso, r.estado.ocasion], [1, undefined]);
  assert.equal(r.aviso, 'Esa ocasión llega pronto, mijo. Elige otra por ahora.');
});

test('entrada: ?ocasion= inexistente → paso 1 con aviso', () => {
  const r = entrada(U('?ocasion=pascua'), null, 'nuevo');
  assert.deepEqual([r.estado.paso, r.estado.ocasion], [1, undefined]);
  assert.equal(r.aviso, 'No conozco esa ocasión. Elige una de la lista.');
});

test('entrada: sin parámetros y con estado guardado → ese estado (recarga a mitad de camino)', () => {
  const g: EstadoTaller = { paso: 3, sub: 'stickers', ocasion: 'cumpleanos-infantil', objeto: 'polera', ayudaVista: true };
  assert.deepEqual(entrada(U(), g, 'borrador').estado, g);
});

test('entrada: sin nada → paso 1', () => {
  assert.deepEqual(entrada(U(), null, 'nuevo').estado, base);
});

test('guardarEstado/leerEstado ida y vuelta en donpliego:taller:v1', () => {
  const s = memoria();
  const e: EstadoTaller = { paso: 2, sub: 'fondo', ocasion: 'cumpleanos-infantil', ayudaVista: false };
  guardarEstado(s, e);
  assert.ok(s.m.has('donpliego:taller:v1'));
  assert.deepEqual(leerEstado(s), e);
});

test('leerEstado con JSON corrupto, forma inválida o storage que lanza → null; guardarEstado no lanza', () => {
  const s = memoria();
  s.setItem('donpliego:taller:v1', '{roto');
  assert.equal(leerEstado(s), null);
  s.setItem('donpliego:taller:v1', JSON.stringify({ paso: 9, sub: 'x' }));
  assert.equal(leerEstado(s), null);
  s.setItem('donpliego:taller:v1', JSON.stringify({ paso: 3, sub: 'fondo', ocasion: 'pascua', ayudaVista: false }));
  assert.equal(leerEstado(s), null);
  const mala = { getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('x'); } };
  assert.equal(leerEstado(mala), null);
  assert.doesNotThrow(() => guardarEstado(mala, base));
});

test('anterior desde fondo sin ocasión (enlace v1) va al paso 1, no a un paso 2 vacío', () => {
  const { ocasion: _, ...sin } = { ...base, paso: 3 as const, sub: 'fondo' as const };
  assert.equal(anterior(sin).paso, 1);
});
