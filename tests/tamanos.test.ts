import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OBJETOS, papelNecesario, recomendarLargo } from '../src/lib/diseno/tamanos.ts';

test('papel necesario: contorno + 5 de traslape y largo + alto + 2', () => {
  // polera 30×25×5: rodeando ancho y alto → 2·(25+5)+5 = 65, 30+5+2 = 37
  assert.deepEqual(papelNecesario({ largo: 30, ancho: 25, alto: 5 }), { a: 65, b: 37 });
});

test('recomendaciones por objeto (sin S: lo chico va en 61×70)', () => {
  const r = Object.fromEntries(OBJETOS.map((o) => [o.id, recomendarLargo(o.caja)]));
  const p70 = { producto: 'pliego', largo_cm: 70 }, xl = { producto: 'pliego_xl', largo_cm: 100 };
  assert.deepEqual(r, { joya: p70, taza: p70, libro: p70, botella: p70, polera: p70, zapatos: xl, juguete: xl, 'caja-grande': { producto: 'a_medida', largo_cm: 135 } });
});

test('cabe: lado mayor ≤ largo y lado menor ≤ 60.96', () => {
  assert.deepEqual(recomendarLargo({ largo: 33, ancho: 20, alto: 12 }), { producto: 'pliego', largo_cm: 70 });
});

test('medidas absurdas o negativas no rompen', () => {
  assert.deepEqual(recomendarLargo({ largo: 0, ancho: 0, alto: 0 }), { producto: 'pliego', largo_cm: 70 });
  assert.deepEqual(recomendarLargo({ largo: 500, ancho: 500, alto: 500 }), { producto: 'kit' });
});
