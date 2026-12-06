import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { colocaciones } from '../src/lib/diseno/patron.ts';
import { nuevoDiseno, validarDiseno, type Diseno } from '../src/lib/diseno/esquema.ts';
import { ROLLO_CM, SANGRADO_CM } from '../src/lib/diseno/medidas.ts';
import { crearPrng } from '../src/lib/diseno/prng.ts';

const fixture = validarDiseno(JSON.parse(readFileSync(new URL('./fixtures/diseno-prueba.json', import.meta.url), 'utf8')))!;
const areaDe = (largo: number) => ({ ancho_cm: ROLLO_CM, alto_cm: largo + 2 * SANGRADO_CM });

test('misma semilla → mismas colocaciones', () => {
  assert.deepEqual(colocaciones(fixture, areaDe(50)), colocaciones(structuredClone(fixture), areaDe(50)));
});

test('disperso: otra semilla → otras colocaciones', () => {
  const otro = { ...fixture, patron: { ...fixture.patron, semilla: 8 } };
  assert.notDeepEqual(colocaciones(fixture, areaDe(50)), colocaciones(otro, areaDe(50)));
});

test('cobertura con sangrado en los 3 modos y 3 formatos', () => {
  for (const modo of ['grilla', 'diagonal', 'disperso'] as const) {
    for (const f of [70, 100, 150]) {
      const d: Diseno = { ...nuevoDiseno(f), motivo: fixture.motivo, patron: { ...fixture.patron, modo } };
      const area = areaDe(f);
      const cs = colocaciones(d, area);
      const px = d.motivo.ancho_cm * d.patron.escala + d.patron.espaciado_cm;
      const py = d.motivo.alto_cm * d.patron.escala + d.patron.espaciado_cm;
      const r = crearPrng(123);
      for (let i = 0; i < 200; i++) {
        const x = r() * area.ancho_cm, y = r() * area.alto_cm;
        assert.ok(cs.some((c) => Math.abs(c.x_cm - x) <= px && Math.abs(c.y_cm - y) <= py), `${modo} ${f} punto (${x.toFixed(1)}, ${y.toFixed(1)}) sin cubrir`);
      }
    }
  }
});

test('referencia compartida con el navegador', () => {
  const ref = new URL('./referencias/colocaciones.json', import.meta.url);
  const actual = JSON.stringify(colocaciones(fixture, areaDe(50)));
  if (!existsSync(ref)) { writeFileSync(ref, actual); assert.fail('Referencia creada: revisarla y volver a correr'); }
  assert.equal(actual, readFileSync(ref, 'utf8'));
});
