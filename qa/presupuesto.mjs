// Presupuesto JS por ruta (gzip): scripts de módulo + islas + imports estáticos y dinámicos alcanzables.
// Uso: node qa/presupuesto.mjs  (después de npm run build). Falla si una ruta ≠ /taller/ pasa de 100 KB o /taller/ pasa de 250 KB.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join, relative, dirname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const LIMITE = { '/taller/': 250, otro: 100 };

const html = (dir) => readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? html(p) : n.endsWith('.html') ? [p] : []; });
// "/papelon/_astro/x.js" → dist/_astro/x.js (la base se descarta: dist es la raíz publicada)
const aArchivo = (url) => join(DIST, url.replace(/^\/[^/]+(?=\/_astro\/)/, ''));
const gz = new Map();
const peso = (f) => { if (!gz.has(f)) gz.set(f, gzipSync(readFileSync(f)).length); return gz.get(f); };

function alcanzables(entradas) {
  const vistos = new Set(), cola = [...entradas];
  while (cola.length) {
    const f = cola.pop();
    if (vistos.has(f)) continue;
    vistos.add(f);
    const src = readFileSync(f, 'utf8');
    for (const m of src.matchAll(/(?:import|from)\s*\(?\s*["'`](\.{1,2}\/[^"'`]+\.js)["'`]/g)) cola.push(resolve(dirname(f), m[1]));
  }
  return vistos;
}

let falla = false;
const filas = [];
for (const h of html(DIST)) {
  const rel = relative(DIST, dirname(h)).split(sep).join('/');
  const ruta = rel ? `/${rel}/` : '/';
  const doc = readFileSync(h, 'utf8');
  const urls = [
    ...[...doc.matchAll(/<script[^>]*type="module"[^>]*src="([^"]+)"/g)].map((m) => m[1]),
    ...[...doc.matchAll(/(?:component|renderer)-url="([^"]+)"/g)].map((m) => m[1]),
  ];
  // scripts inline de módulo con imports (Astro los hoistea así)
  const inline = [...doc.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const deInline = inline.flatMap((s) => [...s.matchAll(/["'](\/[^"']+\/_astro\/[^"']+\.js)["']/g)].map((m) => m[1]));
  const archivos = alcanzables([...urls, ...deInline].filter((u) => u.includes('/_astro/')).map(aArchivo));
  const inlineKb = inline.reduce((s, x) => s + gzipSync(x).length, 0);
  const kb = ([...archivos].reduce((s, f) => s + peso(f), 0) + inlineKb) / 1024;
  const limite = LIMITE[ruta] ?? LIMITE.otro;
  const ok = kb <= limite;
  falla ||= !ok;
  filas.push(`${ok ? 'OK  ' : 'FALLA'} ${ruta.padEnd(24)} ${kb.toFixed(1).padStart(6)} KB / ${limite} KB  (${archivos.size} archivos)`);
}
console.log(filas.sort().join('\n'));
process.exit(falla ? 1 : 0);
