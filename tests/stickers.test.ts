import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { STICKERS } from '../src/data/stickers.ts';
import { FRASES } from '../src/data/frases.ts';

test('al menos 20 stickers e ids únicos', () => {
  assert.ok(STICKERS.length >= 20);
  assert.equal(new Set(STICKERS.map((s) => s.id)).size, STICKERS.length);
});

test('cada archivo existe, pesa < 4 KB y es SVG seguro', () => {
  for (const s of STICKERS) {
    const url = new URL(`../public/${s.archivo}`, import.meta.url);
    assert.ok(statSync(url).size < 4096, `${s.id} pesa ${statSync(url).size}`);
    const svg = readFileSync(url, 'utf8');
    assert.match(svg, /^<svg[^>]+viewBox="0 0 200 200"/, s.id);
    assert.doesNotMatch(svg, /<script|<text|href=|on\w+=|<image|<foreignObject/i, s.id);
  }
});

test('licencia de terceros ⇒ fuente_url', () => {
  for (const s of STICKERS) if (s.licencia !== 'propia') assert.ok(s.fuente_url, s.id);
});

test('frases propias cortas (caben en una capa de texto)', () => {
  const todas = Object.values(FRASES).flat();
  assert.ok(todas.length >= 6);
  for (const f of todas) assert.ok(f.texto.length <= 40, f.texto);
});

test('todo SVG rasterizable declara width y height (sin eso Skia y los navegadores asumen 150 px)', () => {
  for (const s of [...STICKERS.map((x) => x.archivo), 'lab/tu-foto.svg']) {
    const svg = readFileSync(new URL(`../public/${s}`, import.meta.url), 'utf8');
    assert.match(svg, /^<svg[^>]* width="200" height="200"/, s);
  }
});
