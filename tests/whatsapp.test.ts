import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mensajePedido, enlaceWhatsApp, numeroWhatsApp } from '../src/lib/envio/whatsapp.ts';
import { agregar, type Linea } from '../src/lib/carrito.ts';

const l: Omit<Linea, 'cant'> = { producto: 'pliego', largo_cm: 70, tramo: 'blanco', tubo: false, disenoId: 'ab12cd34', nombreDiseno: 'Oficina & amigos #1?' };
const enlaces = { ab12cd34: 'https://missger.github.io/papelon/laboratorio/#d=XYZ' };

test('mensaje con líneas, enlace, despacho y total', () => {
  const m = mensajePedido(agregar([], l), { nombre: 'Ñuño', entrega: 'despacho', destino: 'Providencia' }, enlaces);
  assert.match(m, /^Hola Don Pliego/);
  assert.match(m, /Pliego 61×70/);
  assert.match(m, /tinta baja/);
  assert.match(m, /\$ 5\.990/);
  assert.match(m, /#d=XYZ/);
  assert.match(m, /Providencia.*\$ 3\.990/);
  assert.match(m, /Total referencial: \$ 9\.980/);
  assert.match(m, /Ñuño/);
});

test('destino desconocido → despacho por confirmar', () => {
  const m = mensajePedido(agregar([], l), { nombre: 'A', entrega: 'despacho', destino: 'Narnia' }, enlaces);
  assert.match(m, /por confirmar/);
  assert.match(m, /Total referencial: \$ 5\.990/);
});

test('tubo y nota', () => {
  const m = mensajePedido(agregar([], { ...l, tubo: true }), { nombre: 'A', entrega: 'retiro', nota: 'sin prisa' }, enlaces);
  assert.match(m, /tubo personalizado/);
  assert.match(m, /Nota: sin prisa/);
});

test('& # ? ñ sobreviven el enlace', () => {
  const m = mensajePedido(agregar([], l), { nombre: 'Ñandú & Co #1?', entrega: 'retiro' }, enlaces);
  const url = enlaceWhatsApp('56962543173', m);
  assert.equal(decodeURIComponent(url.split('?text=')[1]), m);
  assert.equal(numeroWhatsApp('+56 9 6254 3173'), '56962543173');
});

test('mensajePedido menciona transferencia por el total y el comprobante', () => {
  const m = mensajePedido(agregar([], l), { nombre: 'A', entrega: 'retiro' }, enlaces);
  assert.match(m, /Pago: transferencia por \$ 5\.990\. Te mando el comprobante en este chat\.$/);
});
