import { test } from 'node:test';
import assert from 'node:assert/strict';
import { promesa } from '../src/lib/entrega.ts';

// Diciembre: Santiago está en UTC−3. 2026-12-07 es lunes.
test('lunes 11:59 → retiro hoy; despacho sale mañana', () => {
  const t = new Date('2026-12-07T14:59:00Z');
  assert.match(promesa(t, 'retiro').texto, /hoy/);
  assert.match(promesa(t, 'despacho').texto, /mañana/);
});

test('lunes 12:00 → retiro mañana', () => {
  assert.match(promesa(new Date('2026-12-07T15:00:00Z'), 'retiro').texto, /mañana/);
});

test('viernes 13:00 → retiro el lunes, despacho el martes', () => {
  const t = new Date('2026-12-11T16:00:00Z');
  assert.match(promesa(t, 'retiro').texto, /lunes/);
  assert.match(promesa(t, 'despacho').texto, /martes/);
});

test('sábado → retiro el lunes', () => {
  assert.match(promesa(new Date('2026-12-12T13:00:00Z'), 'retiro').texto, /lunes/);
});

test('la zona del dispositivo no importa: 02:30 UTC del martes es lunes 23:30 en Santiago', () => {
  assert.match(promesa(new Date('2026-12-08T02:30:00Z'), 'retiro').texto, /mañana/);
});

test('corte = 12:00 de Santiago del día de producción', () => {
  assert.equal(promesa(new Date('2026-12-07T14:59:00Z'), 'retiro').corte.toISOString(), '2026-12-07T15:00:00.000Z');
});

test('promesa dice "si transfieres antes de las 12:00" (con el día cuando no es hoy)', () => {
  assert.match(promesa(new Date('2026-12-07T14:59:00Z'), 'retiro').texto, /si transfieres antes de las 12:00$/);
  assert.match(promesa(new Date('2026-12-07T15:00:00Z'), 'retiro').texto, /si transfieres antes de las 12:00 de mañana$/);
  assert.match(promesa(new Date('2026-12-11T16:00:00Z'), 'despacho').texto, /si transfieres antes de las 12:00 del lunes$/);
});
