// Flujo completo de compra en Chrome headless: portada → Ocasiones → Cumpleaños infantil → diseño base → Taller (frase, foto falsa (error),
// foto real, patrón disperso) → kit → carrito → datos → enlace wa.me (número, total, transferencia, #d= que reconstruye el diseño).
// Uso: node qa/flujo-compra.mjs [base] [ancho]   (sin ancho: 390×844 y 1440×900; además una corrida con storage bloqueado)
import { fileURLToPath } from 'node:url';
import { abrir, esperar } from './navegador.mjs';

const base = process.argv[2] ?? 'http://localhost:4330/papelon';
const anchos = process.argv[3] ? [[+process.argv[3], +process.argv[3] < 600 ? 844 : 900]] : [[390, 844], [1440, 900]];
const fixture = (n) => fileURLToPath(new URL(`../tests/fixtures/${n}`, import.meta.url));
const fallas = [];
const exigir = (ok, msg) => { if (!ok) fallas.push(msg); };

async function revisarPantalla(p, donde) {
  const r = await p.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const chicos = [...document.querySelectorAll('a, button, input[type=range], select, summary')]
      .filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && (b.height < 44 || b.width < 44) && !e.classList.contains('salto') && getComputedStyle(e).visibility !== 'hidden'; })
      .map((e) => `${e.tagName.toLowerCase()} "${(e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 24)}" ${Math.round(e.getBoundingClientRect().width)}×${Math.round(e.getBoundingClientRect().height)}`);
    return { horizontal: document.documentElement.scrollWidth > vw, chicos };
  });
  exigir(!r.horizontal, `${donde}: scroll horizontal`);
  exigir(!r.chicos.length, `${donde}: toques < 44 px: ${r.chicos.slice(0, 4).join(' | ')}`);
}

async function corrida(b, [w, h], bloqueado) {
  const nombre = `${w}${bloqueado ? ' (storage bloqueado)' : ''}`;
  const ctx = await b.createBrowserContext();
  const p = await ctx.newPage();
  await p.setViewport({ width: w, height: h, isMobile: w < 600, hasTouch: w < 600 });
  const errores = [];
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errores.push(m.text()); });
  p.on('pageerror', (e) => errores.push(e.message));
  if (bloqueado) await p.evaluateOnNewDocument(() => { Storage.prototype.setItem = () => { throw new DOMException('bloqueado', 'SecurityError'); }; });
  const clic = (sel, txt) => p.evaluate((s, t) => { const e = [...document.querySelectorAll(s)].find((x) => x.textContent.includes(t)); if (!e) throw new Error(`no hay ${s} "${t}"`); e.click(); }, sel, txt);
  const sub = async (nombre) => { await clic('.t-progreso', 'Paso'); await p.waitForSelector('.t-hoja'); await clic('.t-orden-item', nombre); await esperar(500); };
  const ir = async (sel, txt) => { await Promise.all([p.waitForFunction((u) => location.href !== u, {}, p.url()), clic(sel, txt)]); await p.waitForNetworkIdle({ idleTime: 300 }); };

  await p.goto(`${base}/`, { waitUntil: 'networkidle0' });
  await revisarPantalla(p, `${nombre} portada`);
  await ir('a', 'Ver ocasiones');
  await ir('a.ocasion', 'Cumpleaños infantil');
  exigir(p.url().endsWith('/ocasiones/cumpleanos-infantil/'), `${nombre}: no llegó a Cumpleaños infantil`);
  await revisarPantalla(p, `${nombre} ocasión`);
  await ir('.plantilla a', 'Usar este diseño');
  await p.waitForSelector('.t-progreso'); await esperar(800);
  await revisarPantalla(p, `${nombre} taller`);
  exigir((await p.$eval('.precio-producto', (e) => e.textContent)).startsWith('Pliego 61×70'), `${nombre}: la base no partió en 61×70`);

  // Frase: el campo Nombre de la base
  await sub('Frase'); await p.waitForSelector('.panel-texto input[type=text]');
  await p.$eval('.panel-texto input[type=text]', (e) => { e.select(); });
  await p.type('.panel-texto input[type=text]', 'Matilde');
  await esperar(300);

  // Foto falsa → error amable y el lienzo sigue vivo; luego una real
  await sub('Foto'); await p.waitForSelector('.panel-foto input[type=file]');
  await (await p.$('.panel-foto input[type=file]')).uploadFile(fixture('falsa.heic'));
  await p.waitForSelector('.panel-foto .lab-error', { timeout: 5000 }).catch(() => exigir(false, `${nombre}: sin mensaje de error con .heic falso`));
  exigir(!!(await p.$('.lienzo canvas')), `${nombre}: el lienzo murió tras la foto falsa`);
  await (await p.$('.panel-foto input[type=file]')).uploadFile(fixture('foto.jpg'));
  await p.waitForSelector('.lab-dpi', { timeout: 8000 }).catch(() => exigir(false, `${nombre}: la foto real no quedó en el diseño`));

  // Patrón disperso
  await sub('Patrón'); await esperar(150);
  await clic('.modo', 'Disperso'); await esperar(900);

  // Kit al carrito
  await clic('.lab-pedir', 'Pedir'); await p.waitForSelector('.producto');
  await clic('.producto', 'Kit'); await esperar(200);
  await clic('.agregar .lab-boton--primario', 'Agregar al carrito');
  await p.waitForSelector('.agregar a[href$="/carrito/"]').catch(() => exigir(false, `${nombre}: no se pudo agregar al carrito`));
  await ir('.agregar a', 'Ir a pagar');
  await p.waitForSelector('.linea', { timeout: 5000 }).catch(() => exigir(false, `${nombre}: carrito vacío tras agregar`));
  await esperar(800);
  await revisarPantalla(p, `${nombre} carrito`);

  // Cambiar a XL en el carrito: el enlace del taller debe abrir 61×100 (no el 61×70 guardado)
  await p.select('.linea-info select', 'pliego_xl'); await esperar(800);

  // Datos y enlace
  await p.type('.datos input[type=text]', 'Ana Pérez');
  for (const c of await p.$$('.check input')) await c.evaluate((e) => e.click());
  await esperar(500);
  const href = await p.$eval('.carrito .enviar', (a) => a.href);
  const totalPantalla = (await p.$eval('.resumen .total b', (e) => e.textContent)).trim();
  const u = new URL(href), msg = u.searchParams.get('text') ?? '';
  exigir(u.origin + u.pathname === 'https://wa.me/56962543173', `${nombre}: número de WhatsApp incorrecto (${u.pathname})`);
  exigir(msg.includes(`Total referencial: ${totalPantalla}`), `${nombre}: el total del mensaje no calza con la pantalla (${totalPantalla})`);
  exigir(/1 × Pliego XL 61×100/.test(msg), `${nombre}: el mensaje no trae el XL`);
  exigir(/Pago: transferencia por/.test(msg), `${nombre}: el mensaje no trae la transferencia`);
  exigir(!!(await p.$('.pago')), `${nombre}: el carrito no muestra los datos de transferencia`);
  const enlace = msg.match(/Diseño: (\S+#d=[\w-]+)/)?.[1];
  exigir(!!enlace, `${nombre}: el mensaje no trae enlace #d=`);

  // El enlace reconstruye el diseño (pestaña nueva, otro storage)
  if (enlace && !bloqueado) {
    const guardado = await p.evaluate(() => { const k = Object.keys(localStorage).find((x) => x.startsWith('papelon:diseno:')); return k && JSON.parse(localStorage.getItem(k)); });
    const c2 = await b.createBrowserContext(), q = await c2.newPage();
    await q.goto(enlace.replace('/taller/#', '/taller/?debug#'), { waitUntil: 'networkidle0' });
    await q.waitForFunction(() => window.__papelonDebug); await esperar(300);
    const abierto = await q.evaluate(() => window.__papelonDebug.diseno());
    exigir(JSON.stringify(abierto) === JSON.stringify({ ...guardado, formato: 100 }), `${nombre}: el enlace #d= no reconstruye el diseño pedido (61×100); abre ${abierto?.formato}`);
    exigir((await q.$eval('.t-progreso', (e) => e.textContent).catch(() => '')).includes('Míralo envuelto'), `${nombre}: el enlace no abrió el diseño en ¡Míralo envuelto!`);
    await c2.close();
  }
  exigir(!errores.length, `${nombre}: consola con errores: ${errores.slice(0, 3).join(' | ')}`);
  await ctx.close();
  console.log(`· ${nombre}: total ${totalPantalla}, enlace ${enlace ? enlace.length + ' car.' : 'NO'}`);
}

const b = await abrir();
try {
  for (const a of anchos) await corrida(b, a, false);
  await corrida(b, anchos[0], true);
} catch (e) { fallas.push(`excepción: ${e.message}`); }
await b.close();
console.log(fallas.length ? `FALLA\n- ${fallas.join('\n- ')}` : 'OK: flujo de compra completo');
process.exit(fallas.length ? 1 : 0);
