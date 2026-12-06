// INP aproximado del Taller con CPU 4× más lenta: duración de los eventos (PerformanceEventTiming) al recorrer los sub-pasos.
// Uso: node qa/inp-taller.mjs [base]   Meta: peor interacción < 200 ms.
import { abrir, esperar } from './navegador.mjs';
const base = process.argv[2] ?? 'http://localhost:4330/papelon';
const b = await abrir();
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await p.evaluateOnNewDocument(() => {
  window.__eventos = [];
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.interactionId) window.__eventos.push({ n: e.name, d: e.duration }); })
    .observe({ type: 'event', buffered: true, durationThreshold: 16 });
});
await p.goto(`${base}/taller/?plantilla=cumple-nombre-gigante`, { waitUntil: 'networkidle0' });
await esperar(1200);
const cdp = await p.createCDPSession();
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
const tocar = async (sel, txt) => {
  const h = await p.evaluateHandle((s, t) => [...document.querySelectorAll(s)].find((x) => x.textContent.includes(t)), sel, txt);
  await h.asElement().tap(); await esperar(700);
};
const sig = () => tocar('.t-botonera .boton--primario', 'Siguiente');
await tocar('.panel-fondo .chip', 'Trama');
await tocar('.panel-fondo .chip', 'Color');
await sig(); // Frase
await p.focus('.panel-texto input[type=text]'); await p.keyboard.type('Sofía!', { delay: 120 }); await esperar(700);
await sig(); await sig(); await tocar('.t-botonera .t-enlace', 'Saltar'); // Stickers → Foto → Patrón
for (const m of ['Grilla', 'Disperso', 'Diagonal']) await tocar('.modo', m);
await tocar('.lab-boton', 'Otra mezcla');
await sig(); // ¡Míralo envuelto!
await tocar('.t-botonera .boton', 'Atrás');
await tocar('.t-progreso', 'Paso'); await tocar('.t-orden-item', 'Frase');
await p.focus('.panel-texto input[type=text]'); await p.keyboard.type('Sofía!', { delay: 120 }); await esperar(700);
const ev = await p.evaluate(() => window.__eventos);
await b.close();
const peor = ev.reduce((m, e) => Math.max(m, e.d), 0);
console.log(`${ev.length} eventos ≥ 16 ms; peor ${Math.round(peor)} ms ${peor < 200 ? 'OK' : 'FALLA'} (CPU 4×)`);
console.log(ev.sort((a, c) => c.d - a.d).slice(0, 6).map((e) => `${e.n} ${Math.round(e.d)}`).join(' · '));
process.exit(peor < 200 ? 0 : 1);
