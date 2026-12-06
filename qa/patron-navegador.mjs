// El patrón calculado en el navegador debe ser idéntico al de Node (tests/referencias/colocaciones.json).
// Uso: node qa/patron-navegador.mjs [base]   (con npx astro preview corriendo)
import { readFileSync } from 'node:fs';
import { abrir } from './navegador.mjs';

const base = process.argv[2] ?? 'http://localhost:4330/papelon';
const fixture = JSON.parse(readFileSync(new URL('../tests/fixtures/diseno-prueba.json', import.meta.url), 'utf8'));
const ref = readFileSync(new URL('../tests/referencias/colocaciones.json', import.meta.url), 'utf8');
const b = await abrir();
const p = await b.newPage();
await p.goto(`${base}/laboratorio/?debug`, { waitUntil: 'networkidle0' });
await p.waitForFunction(() => window.__papelonDebug);
const r = await p.evaluate((f) => {
  const { colocaciones, validarDiseno } = window.__papelonDebug;
  return JSON.stringify(colocaciones(validarDiseno(f), { ancho_cm: 60.96, alto_cm: 50 + 2 * 0.3 }));
}, fixture);
await b.close();
const igual = JSON.stringify(JSON.parse(r)) === JSON.stringify(JSON.parse(ref));
console.log(igual ? `OK: ${JSON.parse(r).length} colocaciones idénticas a Node` : 'FALLA: el navegador calcula otro patrón');
process.exit(igual ? 0 : 1);
