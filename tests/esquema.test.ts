import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nuevoDiseno, validarDiseno, type Diseno } from '../src/lib/diseno/esquema.ts';

const completo = (): Diseno => ({
  ...nuevoDiseno(70),
  fondo: { tipo: 'trama', trama: 'lunares', color: '#C3006A', color2: '#FFFCF9', escala_cm: 2 },
  motivo: {
    ancho_cm: 12,
    alto_cm: 10,
    capas: [
      { tipo: 'foto', id: 'f1', x: 0, y: 0, rot: 0, escala: 1, editable: true, etiquetaCampo: 'Foto del festejado', fotoId: 'abc', mascara: 'circulo', recorte: { x: 0, y: 0, w: 1, h: 1 }, ancho_cm: 6 },
      { tipo: 'texto', id: 't1', x: 0, y: 4, rot: -8, escala: 1, editable: true, texto: 'Ñandú José', fuente: 'bricolage', tamano_pt: 36, color: '#0E0A07', contorno: { color: '#FFFFFF', ancho_pt: 2 } },
      { tipo: 'sticker', id: 's1', x: 4, y: -3, rot: 12, escala: 0.8, editable: false, stickerId: 'arbol', ancho_cm: 4 },
    ],
  },
  tarjeta: { texto: 'Feliz Navidad' },
});

test('nuevoDiseno es válido', () => {
  assert.ok(validarDiseno(nuevoDiseno()));
  assert.equal(nuevoDiseno().formato, 70);
  assert.deepEqual(nuevoDiseno().fondo, { tipo: 'ninguno' });
  assert.equal(nuevoDiseno(100).formato, 100);
});

test('acepta un diseño con las tres clases de capa y fondo de trama', () => {
  assert.deepEqual(validarDiseno(completo()), completo());
});

test('rechaza JSON manipulado', () => {
  const casos: [string, (d: any) => void][] = [
    ['v:2', (d) => (d.v = 2)],
    ['color con nombre', (d) => (d.fondo = { tipo: 'color', color: 'red' })],
    ['13 capas', (d) => (d.motivo.capas = Array.from({ length: 13 }, () => d.motivo.capas[2]))],
    ['escala 99', (d) => (d.motivo.capas[0].escala = 99)],
    ['propiedad extra konva', (d) => (d.konva = { attrs: {} })],
    ['propiedad extra en capa', (d) => (d.motivo.capas[1].onclick = 'x')],
    ['stickerId con ruta', (d) => (d.motivo.capas[2].stickerId = '../x')],
    ['texto de 41', (d) => (d.motivo.capas[1].texto = 'x'.repeat(41))],
    ['fuente inexistente', (d) => (d.motivo.capas[1].fuente = 'comic-sans')],
    ['semilla negativa', (d) => (d.patron.semilla = -1)],
    ['formato XL', (d) => (d.formato = 'XL')],
    ['formato M viejo', (d) => (d.formato = 'M')],
    ['largo 60', (d) => (d.formato = 60)],
    ['largo 160', (d) => (d.formato = 160)],
    ['largo decimal', (d) => (d.formato = 70.5)],
  ];
  for (const [nombre, mutar] of casos) {
    const d = structuredClone(completo());
    mutar(d);
    assert.equal(validarDiseno(d), null, nombre);
  }
  assert.equal(validarDiseno(null), null);
  assert.equal(validarDiseno('{}'), null);
});

test('rechaza patrones patológicos (paso < 2 cm: decenas de miles de copias congelan la pestaña y el PDF)', () => {
  const d: any = structuredClone(completo());
  d.formato = 150; d.motivo.ancho_cm = 2; d.motivo.alto_cm = 2; d.patron.escala = 0.2; d.patron.espaciado_cm = 0;
  assert.equal(validarDiseno(d), null);
  d.patron.escala = 1; // paso 2 cm: el mínimo permitido
  assert.ok(validarDiseno(d));
});

test('acepta ocasion válida y diseño sin ocasion (v1)', () => {
  assert.ok(validarDiseno({ ...nuevoDiseno(70), ocasion: 'cumpleanos-infantil' }));
  assert.ok(validarDiseno(nuevoDiseno(70)));
});

test('rechaza ocasion desconocida', () => {
  assert.equal(validarDiseno({ ...nuevoDiseno(70), ocasion: 'halloween' }), null);
});
