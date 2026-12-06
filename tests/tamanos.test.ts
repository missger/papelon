import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OBJETOS, papelNecesario, recomendarFormato } from '../src/lib/diseno/tamanos.ts';

test('papel necesario: contorno + 5 de traslape y largo + alto + 2', () => {
  // polera 30×25×5: rodeando ancho y alto → 2·(25+5)+5 = 65, 30+5+2 = 37
  assert.deepEqual(papelNecesario({ largo: 30, ancho: 25, alto: 5 }), { a: 65, b: 37 });
});

test('recomendaciones por objeto', () => {
  const r = Object.fromEntries(OBJETOS.map((o) => [o.id, recomendarFormato(o.caja)]));
  assert.deepEqual(r, { joya: 'S', taza: 'S', libro: 'S', botella: 'S', polera: 'M', zapatos: 'L', juguete: 'L', 'caja-grande': 'kit' });
});

test('cabe en el formato: lado mayor ≤ largo y lado menor ≤ 60.96', () => {
  assert.equal(recomendarFormato({ largo: 33, ancho: 20, alto: 12 }), 'M');
});

test('medidas absurdas o negativas no rompen', () => {
  assert.equal(recomendarFormato({ largo: 0, ancho: 0, alto: 0 }), 'S');
  assert.equal(recomendarFormato({ largo: 500, ancho: 500, alto: 500 }), 'kit');
});
