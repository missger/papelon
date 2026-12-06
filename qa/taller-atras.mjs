// Botón Atrás dentro del Taller (Review Focus 4) y enlace v1 sin ocasión (Review Focus 1):
// (1) Atrás del navegador no recarga la página ni borra el deshacer; (2) "Atrás" de la app y luego Atrás del teléfono
// no vuelve hacia adelante; (3) un enlace #d= sin ocasión no deja un paso 2 vacío y conserva el diseño al elegir ocasión.
// Uso: node qa/taller-atras.mjs [base]
import { abrir, esperar } from './navegador.mjs';
const base = process.argv[2] ?? 'http://localhost:4330/papelon';
const fallas = [];
const b = await abrir();
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
const errores = []; p.on('pageerror', (e) => errores.push(e.message));
const docs = []; p.on('request', (r) => { if (r.resourceType() === 'document' || /\/taller\/?$/.test(new URL(r.url()).pathname)) docs.push(r.url()); });
const clic = (sel, t) => p.evaluate((sel, t) => { const e = [...document.querySelectorAll(sel)].find((x) => !t || x.textContent.includes(t)); e?.click(); return !!e; }, sel, t);
const sub = () => p.evaluate(() => document.querySelector('.t-progreso')?.textContent ?? `paso ${document.querySelector('.taller')?.className}`);

await p.goto(`${base}/taller/?debug&plantilla=cumple-nombre-gigante`, { waitUntil: 'networkidle0' }); await esperar(900);
await clic('.panel-fondo .chip', 'Color'); await esperar(300); // una edición: deshacer queda disponible
await clic('.t-botonera .boton--primario'); await esperar(500); // → Frase
await p.evaluate(() => { document.querySelector('.taller').dataset.marca = '1'; });
docs.length = 0;
await p.goBack(); await esperar(1200);
if (docs.length) fallas.push(`(1) Atrás del navegador pidió de nuevo la página: ${docs.join(', ')}`);
if (!(await p.evaluate(() => document.querySelector('.taller')?.dataset.marca))) fallas.push('(1) Atrás del navegador remontó el Taller');
if (!(await sub()).includes('Fondo')) fallas.push(`(1) Atrás del navegador no volvió a Fondo: ${await sub()}`);
if (await p.evaluate(() => document.querySelector('[aria-label=Deshacer]')?.disabled)) fallas.push('(1) Atrás del navegador borró el deshacer');

await clic('.t-botonera .boton--primario'); await esperar(500); // Frase
await clic('.t-botonera .boton--primario'); await esperar(500); // Stickers
await clic('.t-botonera .boton--secundario', 'Atrás'); await esperar(500); // Frase
await p.goBack(); await esperar(1200);
if (!(await sub()).includes('Fondo')) fallas.push(`(2) "Atrás" de la app y luego Atrás del teléfono dejó en: ${await sub()} (esperado Fondo)`);

// (3) enlace v1 sin ocasión
const enlace = await p.evaluate(async () => { const d = structuredClone(window.__papelonDebug.diseno()); delete d.ocasion; d.motivo.capas.forEach((c) => { if (c.tipo === 'texto') c.texto = 'V1 Tío'; }); return d; });
const q = await b.newPage(); await q.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
q.on('pageerror', (e) => errores.push(e.message));
const url = await p.evaluate(async (d) => { // mismo algoritmo que enlace.ts: JSON → deflate-raw → base64url
  const st = new Blob([new TextEncoder().encode(JSON.stringify(d))]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  const by = new Uint8Array(await new Response(st).arrayBuffer()); let t = ''; for (const x of by) t += String.fromCharCode(x);
  return location.origin + '/papelon/taller/?debug#d=' + btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}, enlace);
if (!url) { fallas.push('(3) no pude generar el enlace v1'); }
else {
  await q.goto(url, { waitUntil: 'networkidle0' }); await esperar(900);
  await q.keyboard.press('Escape'); await esperar(200);
  await q.evaluate(() => { const t = document.querySelector('.t-progreso'); t?.click(); }); await esperar(300);
  await q.evaluate(() => [...document.querySelectorAll('.t-orden-item')].find((x) => x.textContent.includes('Fondo'))?.click()); await esperar(400);
  await q.evaluate(() => [...document.querySelectorAll('.t-botonera .boton--secundario')].find((x) => x.textContent.includes('Atrás'))?.click()); await esperar(500);
  const clase = await q.evaluate(() => document.querySelector('.taller').className);
  if (!clase.includes('taller--p1')) fallas.push(`(3) Atrás desde Fondo con enlace v1 llevó a ${clase} (esperado paso 1)`);
  await q.evaluate(() => [...document.querySelectorAll('[aria-label=Ocasiones] .chip:not([disabled])')].find((x) => x.textContent.includes('Cumpleaños infantil'))?.click()); await esperar(300);
  await q.evaluate(() => document.querySelector('.t-objeto')?.click()); await esperar(300);
  await q.evaluate(() => document.querySelector('.t-botonera .boton--primario')?.click()); await esperar(500);
  const habilitado = await q.evaluate(() => { const x = [...document.querySelectorAll('.t-botonera .boton--primario')].find((x) => x.textContent.includes('Seguir con el que tengo')); return x && !x.disabled; });
  if (!habilitado) fallas.push('(3) con enlace v1, tras elegir ocasión "Seguir con el que tengo" sigue deshabilitado');
  const texto = await q.evaluate(() => window.__papelonDebug.diseno().motivo.capas.find((c) => c.tipo === 'texto')?.texto);
  if (texto !== 'V1 Tío') fallas.push(`(3) el diseño v1 se perdió (texto ${texto})`);
}
if (errores.length) fallas.push('errores: ' + errores.join(' | '));
await b.close();
console.log(fallas.length ? `FALLA\n- ${fallas.join('\n- ')}` : 'OK: Atrás del navegador y de la app, y enlace v1 sin ocasión');
process.exit(fallas.length ? 1 : 0);
