// Edición en celular: (1) el primer arrastre táctil de una capa NO seleccionada la mueve;
// (2) abrir desde plantilla, editar y recargar (o volver atrás) conserva lo editado.
// Uso: node qa/edicion-movil.mjs [base]
import { abrir, esperar } from './navegador.mjs';
const base = process.argv[2] ?? 'http://localhost:4330/papelon';
const fallas = [];
const b = await abrir();
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
const errores = []; p.on('pageerror', (e) => errores.push(e.message));
await p.goto(`${base}/taller/?debug&plantilla=cumple-nombre-gigante`, { waitUntil: 'networkidle0' });
await p.waitForFunction(() => window.__papelonDebug); await esperar(900);

// (1) arrastre táctil de la primera capa editable, sin tocarla antes
const d0 = await p.evaluate(() => window.__papelonDebug.diseno());
const c0 = d0.motivo.capas.find((c) => c.editable);
const r = await p.$eval('.lienzo', (e) => { const x = e.getBoundingClientRect(); return { x: x.x, y: x.y, w: x.width, h: x.height }; });
const ppc = Math.min(r.w / d0.motivo.ancho_cm, r.h / d0.motivo.alto_cm) * 0.72;
const x = r.x + r.w / 2 + c0.x * ppc, y = r.y + r.h / 2 + c0.y * ppc;
await p.touchscreen.touchStart(x, y);
for (let i = 1; i <= 10; i++) { await p.touchscreen.touchMove(x + i * 6, y + i * 3); await esperar(16); }
await p.touchscreen.touchEnd(); await esperar(400);
const c1 = (await p.evaluate(() => window.__papelonDebug.diseno())).motivo.capas.find((c) => c.id === c0.id);
const movido = Math.hypot(c1.x - c0.x, c1.y - c0.y) * ppc;
if (movido < 40) fallas.push(`(1) primer arrastre táctil movió ${Math.round(movido)} px de 67`);

// (2) recargar tras editar desde plantilla
await p.evaluate(() => document.querySelector('.t-progreso').click()); await esperar(300);
await p.evaluate(() => [...document.querySelectorAll('.t-orden-item')].find((b) => b.textContent.includes('Patrón')).click());
await esperar(400);
await p.evaluate(() => [...document.querySelectorAll('.modo')].find((b) => b.textContent.includes('Grilla')).click());
await esperar(900); // autoguardado 500 ms
const url = p.url();
if (url.includes('plantilla=')) fallas.push('(2) la URL conserva ?plantilla= después de cargar');
await p.reload({ waitUntil: 'networkidle0' });
await p.waitForFunction(() => window.__papelonDebug || true); await esperar(900);
const tras = await p.evaluate(() => window.__papelonDebug?.diseno?.() ?? JSON.parse(localStorage.getItem('papelon:borrador:v1')));
if (tras.patron.modo !== 'grilla') fallas.push(`(2) al recargar volvió la plantilla (modo ${tras.patron.modo})`);
if (Math.abs(tras.motivo.capas.find((c) => c.id === c0.id).x - c1.x) > 1e-6) fallas.push('(2) al recargar se perdió el arrastre');
if (errores.length) fallas.push('errores: ' + errores.join(' | '));
await b.close();
console.log(fallas.length ? `FALLA\n- ${fallas.join('\n- ')}` : 'OK: arrastre táctil al primer toque y edición que sobrevive a recargar');
process.exit(fallas.length ? 1 : 0);
