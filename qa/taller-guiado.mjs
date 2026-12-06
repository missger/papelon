// Recorre el Taller guiado de punta a punta a 390×844 (y 1440×900): capturas por paso, consola limpia,
// sin scroll horizontal, botonera visible, Atrás del navegador retrocede un paso y recargar conserva el paso.
// Uso: node qa/taller-guiado.mjs [base]   (con npx astro preview corriendo)
import { abrir, esperar } from './navegador.mjs';
import { fileURLToPath } from 'node:url';
const base = process.argv[2] ?? 'http://localhost:4330/papelon';
const out = new URL('../../auditoria/piloto/taller/', import.meta.url);
const fallas = [];
const b = await abrir();

async function recorrer(ancho, alto) {
  const p = await b.newPage();
  await p.setViewport({ width: ancho, height: alto, deviceScaleFactor: 1, isMobile: ancho < 500, hasTouch: ancho < 500 });
  const errores = [];
  p.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
  p.on('pageerror', (e) => errores.push(e.message));
  const foto = async (n) => { await esperar(500); await p.screenshot({ path: fileURLToPath(new URL(`${ancho}-${n}.png`, out)) }); };
  const revisar = async (n) => {
    const r = await p.evaluate(() => {
      const bot = document.querySelector('.t-botonera')?.getBoundingClientRect();
      return { hscroll: document.documentElement.scrollWidth > innerWidth, botonera: !!bot && bot.bottom <= innerHeight + 1 && bot.top >= 0,
        chicos: [...document.querySelectorAll('.taller button, .taller a')].filter((e) => { const x = e.getBoundingClientRect(); return x.width > 0 && x.height > 0 && x.height < 43.5 && !e.closest('.t-pasos'); }).map((e) => e.textContent.trim().slice(0, 20)) };
    });
    if (r.hscroll) fallas.push(`${ancho} ${n}: scroll horizontal`);
    if (!r.botonera) fallas.push(`${ancho} ${n}: botonera fuera de pantalla`);
    if (r.chicos.length) fallas.push(`${ancho} ${n}: tap < 44 → ${r.chicos.join(' | ')}`);
  };
  const click = async (sel, texto) => {
    const ok = await p.evaluate((sel, texto) => { const e = [...document.querySelectorAll(sel)].find((x) => !texto || x.textContent.includes(texto)); if (!e) return false; e.click(); return true; }, sel, texto);
    if (!ok) fallas.push(`${ancho}: no encontré ${sel} "${texto ?? ''}"`);
    await esperar(350);
  };
  const dice = () => p.$eval('.t-globo-texto', (e) => e.textContent);

  await p.goto(`${base}/`, { waitUntil: 'networkidle0' });
  await p.evaluate(() => { sessionStorage.clear(); localStorage.clear(); });
  await p.reload({ waitUntil: 'networkidle0' });
  await click('a.boton--primario', 'Entra al Taller');
  await p.waitForSelector('.t-globo-texto', { timeout: 8000 });
  await esperar(400);
  if (!(await dice()).startsWith('¡Bienvenido al Taller')) fallas.push(`${ancho}: saludo inicial: ${await dice()}`);
  await foto('1-ocasion'); await revisar('paso 1');
  await click('.chip', 'Cumpleaños infantil');
  if ((await dice()) !== '¿Y qué vas a envolver?') fallas.push(`${ancho}: texto tras ocasión: ${await dice()}`);
  await click('.t-objeto', 'Juguete');
  if (!(await dice()).startsWith('Te recomiendo el ')) fallas.push(`${ancho}: recomendación: ${await dice()}`);
  await foto('1-recomendacion');
  await click('.t-botonera .boton--primario');
  await foto('2-base'); await revisar('paso 2');
  await click('.t-base', 'Nombre gigante');
  for (const sub of ['fondo', 'frase', 'stickers', 'foto', 'patron', 'envuelto']) {
    await esperar(sub === 'fondo' ? 1200 : 600);
    const prog = await p.$eval('.t-progreso', (e) => e.textContent);
    await foto(`3-${sub}`); await revisar(sub);
    if (sub === 'frase') {
      // La base trae el campo Nombre: se edita directo
      const campo = await p.$('.lab-campo input');
      if (!campo) fallas.push(`${ancho}: la frase no abre el campo de la base`);
      else { await campo.click({ clickCount: 3 }); await campo.type('Mati'); await esperar(400); }
      if (ancho === 390) {
        // Teclado abierto a 360 px: con interactive-widget=resizes-content el viewport se achica; Siguiente sigue visible
        await p.setViewport({ width: 360, height: 400, isMobile: true, hasTouch: true }); await esperar(500);
        await p.focus('.lab-campo input');
        const ok = await p.evaluate(() => { const r = document.querySelector('.t-botonera .boton--primario').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; });
        if (!ok) fallas.push('360: con el teclado abierto Siguiente queda fuera de pantalla');
        await p.screenshot({ path: fileURLToPath(new URL('360-teclado.png', out)) });
        await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true }); await esperar(500);
      }
    }
    if (sub === 'stickers') {
      const ids = await p.$$eval('.grilla-stickers img', (l) => l.map((i) => i.getAttribute('src')));
      if (!ids.length || ids.some((x) => !x.includes('/stickers/cumple-infantil/'))) fallas.push(`${ancho}: stickers fuera del set: ${ids.join(',')}`);
      await click('.sticker', ''); // primero de la lista: se ubica el cohete abajo
      await p.evaluate(() => [...document.querySelectorAll('.sticker')].find((b) => b.getAttribute('aria-label') === 'Agregar Cohete')?.click());
      await esperar(400);
      const capas = await p.evaluate(() => window.__papelonDebug?.diseno().motivo.capas.filter((c) => c.stickerId === 'cohete').length ?? -1);
      if (capas === 0) fallas.push(`${ancho}: no se agregó el cohete`);
    }
    if (sub === 'envuelto') {
      // Atrás del navegador vuelve a Patrón (RF 4); recargar sigue en Patrón (RF 3); Adelante vuelve a Envuelto
      await p.goBack(); await esperar(500);
      const atras = await p.$eval('.t-progreso', (e) => e.textContent);
      if (!atras.includes('Patrón')) fallas.push(`${ancho}: Atrás del navegador no volvió a Patrón (${atras})`);
      await p.reload({ waitUntil: 'networkidle0' }); await esperar(900);
      const tras = await p.$eval('.t-progreso', (e) => e.textContent).catch(() => '');
      if (!tras.includes('Patrón')) fallas.push(`${ancho}: recargar perdió el paso (${tras})`);
      await click('.t-botonera .boton--primario'); await esperar(600); // vuelve a ¡Míralo envuelto!
    }
    if (!prog.includes(`Paso ${['fondo', 'frase', 'stickers', 'foto', 'patron', 'envuelto'].indexOf(sub) + 1} de 6`)) fallas.push(`${ancho}: progreso ${prog}`);
    if (sub === 'foto') await click('.t-botonera .t-enlace', 'Saltar');
    else await click('.t-botonera .boton--primario');
  }
  await foto('4-pedido');
  if (!(await p.$('.agregar'))) fallas.push(`${ancho}: el paso 4 no muestra el pedido`);
  // Paso 4 → carrito → "Transfiere y listo"
  await click('.agregar .lab-boton--primario', 'Agregar al carrito');
  await click('.agregar a', 'Ir a pagar');
  await p.waitForSelector('.pago', { timeout: 8000 }).catch(() => fallas.push(`${ancho}: el carrito no muestra el pago`));
  await esperar(600);
  const pago = await p.evaluate(() => document.querySelector('.pago')?.textContent ?? '');
  if (!pago.includes('Datos bancarios por confirmar')) fallas.push(`${ancho}: falta el aviso de datos por confirmar`);
  const nombre = await p.$('.datos input[autocomplete="name"]');
  if (nombre) { await nombre.type('Mati'); await esperar(300); } else fallas.push(`${ancho}: no encontré el campo A nombre de`);
  if (await p.evaluate((w) => document.documentElement.scrollWidth > w, ancho)) fallas.push(`${ancho}: el carrito tiene scroll horizontal`);
  await click('.pago .boton', 'Copiar datos');
  const st = await p.$eval('.pago-estado', (e) => e.textContent);
  if (!st) fallas.push(`${ancho}: Copiar datos no da respuesta`);
  const wa = await p.$eval('.enviar', (e) => decodeURIComponent(e.href));
  if (!/transferencia/.test(wa) || !/Mati/.test(wa)) fallas.push(`${ancho}: el enlace de WhatsApp no trae "transferencia" y "Mati"`);
  await p.screenshot({ path: fileURLToPath(new URL(`${ancho}-5-carrito.png`, out)), fullPage: true });
  await esperar(600);
  await p.goto(`${base}/taller/`, { waitUntil: 'networkidle0' }); await esperar(800);
  // Orden del Taller: volver a 3, abrir la hoja, Escape la cierra
  // Al volver al Taller sigue en el paso 4 (estado de la sesión): Atrás lleva a ¡Míralo envuelto!
  await click('.t-botonera .boton', 'Atrás');
  await click('.t-progreso'); await foto('3-orden');
  if (!(await p.$('.t-hoja'))) fallas.push(`${ancho}: no abre el orden del Taller`);
  await p.keyboard.press('Escape'); await esperar(300);
  if (await p.$('.t-hoja')) fallas.push(`${ancho}: Escape no cierra el orden`);
  // ?ocasion= pronto e inexistente
  for (const [q, aviso] of [['navidad', 'llega pronto'], ['pascua', 'No conozco']]) {
    await p.goto(`${base}/taller/?ocasion=${q}`, { waitUntil: 'networkidle0' }); await esperar(400);
    const t = await p.$eval('.t-aviso', (e) => e.textContent).catch(() => '');
    if (!t.includes(aviso)) fallas.push(`${ancho}: ?ocasion=${q} sin aviso`);
  }
  // /laboratorio/?plantilla= redirige al Taller en el paso 3
  await p.goto(`${base}/laboratorio/?plantilla=cumple-unicornio`, { waitUntil: 'networkidle0' }); await esperar(800);
  if (!p.url().includes('/taller/')) fallas.push(`${ancho}: /laboratorio/ no redirige`);
  const prog = await p.$eval('.t-progreso', (e) => e.textContent).catch(() => '');
  if (!prog.includes('Fondo')) fallas.push(`${ancho}: plantilla no entra al paso 3 fondo`);
  if (errores.length) fallas.push(`${ancho}: consola → ${[...new Set(errores)].join(' / ')}`);
  await p.close();
}

for (const [w, h] of [[390, 844], [1440, 900]]) {
  try { await recorrer(w, h); } catch (e) { fallas.push(`${w}: se cortó → ${e.message.split(String.fromCharCode(10))[0]}`); }
}
await b.close();
console.log(fallas.length ? fallas.join('\n') : 'OK taller guiado: 0 fallas');
process.exit(fallas.length ? 1 : 0);
