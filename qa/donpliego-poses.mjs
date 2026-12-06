// Hoja de poses y caras de Don Pliego (revisión visual contra la hoja v4). Uso: node qa/donpliego-poses.mjs
import { writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { abrir, esperar } from './navegador.mjs';
const { cuerpo, cara, POSES, EXPRESIONES } = await import('tsx/esm/api').then((m) => m.tsImport('../src/lib/donpliego/arte.ts', import.meta.url));
const celdas = POSES.map((p) => `<figure>${cuerpo(p)}<figcaption>${p}</figcaption></figure>`).join('') + EXPRESIONES.map((e) => `<figure>${cara(e)}<figcaption>cara: ${e}</figcaption></figure>`).join('');
const html = `<!doctype html><meta charset=utf-8><style>body{margin:0;background:#FFF4D6;font:600 16px system-ui;color:#1d1230}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:16px;padding:16px}figure{margin:0;background:#fff;border:3px solid #1d1230;border-radius:16px;box-shadow:4px 4px 0 #1d1230;padding:8px;text-align:center}svg{width:100%;height:auto}</style><main>${celdas}</main>`;
const f = join(tmpdir(), 'donpliego-poses.html'); writeFileSync(f, html);
const b = await abrir();
for (const w of [390, 1440]) {
  const p = await b.newPage(); await p.setViewport({ width: w, height: 900 });
  await p.goto(pathToFileURL(f).href); await esperar(200);
  await p.screenshot({ path: new URL(`../../auditoria/piloto/donpliego-poses-${w}.png`, import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'), fullPage: true });
}
await b.close(); console.log('OK: auditoria/piloto/donpliego-poses-{390,1440}.png');
