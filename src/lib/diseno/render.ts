// LA función de dibujo. La usan el lienzo (Konva sceneFunc), la vista del pliego, el mockup,
// las previews del build (Node + @napi-rs/canvas) y el PDF del servidor.
// Regla: no usa document, window ni Image. Recibe el contexto y los recursos ya cargados.
import type { Capa, CapaFoto, Diseno, Fondo } from './esquema.ts';
import { familiaDe } from './fuentes.ts';
import { ROLLO_CM, SANGRADO_CM, pxPliego } from './medidas.ts';
import { colocaciones } from './patron.ts';
import { crearPrng } from './prng.ts';

export type Ctx2D = Pick<
  CanvasRenderingContext2D,
  | 'save' | 'restore' | 'translate' | 'rotate' | 'scale' | 'fillRect' | 'strokeRect' | 'drawImage' | 'fillText' | 'strokeText'
  | 'measureText' | 'beginPath' | 'arc' | 'moveTo' | 'lineTo' | 'bezierCurveTo' | 'closePath' | 'clip' | 'fill' | 'stroke'
  | 'createLinearGradient' | 'font' | 'fillStyle' | 'strokeStyle' | 'lineWidth' | 'lineJoin' | 'textAlign' | 'textBaseline'
  | 'globalAlpha'
>;
/** Cualquier imagen ya decodificada (HTMLImageElement, ImageBitmap, Image de @napi-rs/canvas). */
export type Dibujable = { width: number; height: number };
export type Recursos = { fotos: Map<string, Dibujable>; stickers: Map<string, Dibujable> };

const PT_A_CM = 2.54 / 72;
const rad = (g: number) => (g * Math.PI) / 180;
const img = (x: Dibujable) => x as unknown as CanvasImageSource;

export function dibujarFondo(ctx: Ctx2D, fondo: Fondo, w: number, h: number, pxPorCm: number): void {
  if (fondo.tipo === 'ninguno') { ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, w, h); return; } // el papel
  if (fondo.tipo === 'color') { ctx.fillStyle = fondo.color; ctx.fillRect(0, 0, w, h); return; }
  if (fondo.tipo === 'degradado') {
    const a = rad(fondo.angulo), r = Math.hypot(w, h) / 2, cx = w / 2, cy = h / 2;
    const g = ctx.createLinearGradient(cx - Math.cos(a) * r, cy - Math.sin(a) * r, cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    g.addColorStop(0, fondo.de); g.addColorStop(1, fondo.a);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); return;
  }
  ctx.fillStyle = fondo.color; ctx.fillRect(0, 0, w, h);
  const s = fondo.escala_cm * pxPorCm;
  ctx.save();
  ctx.fillStyle = fondo.color2; ctx.strokeStyle = fondo.color2;
  switch (fondo.trama) {
    case 'rayas': {
      ctx.lineWidth = s / 2;
      ctx.beginPath();
      for (let x = -h; x < w + h; x += s * 1.4) { ctx.moveTo(x, 0); ctx.lineTo(x + h, h); }
      ctx.stroke(); break;
    }
    case 'lunares': {
      ctx.beginPath();
      for (let j = 0, y = s / 2; y < h + s; y += s, j++)
        for (let x = (j % 2) * s / 2; x < w + s; x += s) { ctx.moveTo(x + s / 5, y); ctx.arc(x, y, s / 5, 0, Math.PI * 2); }
      ctx.fill(); break;
    }
    case 'cuadrille': {
      ctx.lineWidth = Math.max(1, s / 14);
      ctx.beginPath();
      for (let x = 0; x <= w; x += s) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
      for (let y = 0; y <= h; y += s) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
      ctx.stroke(); break;
    }
    case 'zigzag': {
      ctx.lineWidth = s / 6; ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let y = s / 2; y < h + s; y += s) {
        ctx.moveTo(0, y);
        for (let x = 0, k = 0; x < w + s; x += s / 2, k++) ctx.lineTo(x, y + (k % 2 ? -s / 4 : s / 4));
      }
      ctx.stroke(); break;
    }
    case 'nieve': {
      const r = crearPrng(7);
      ctx.lineWidth = Math.max(1, s / 20);
      ctx.beginPath();
      for (let y = 0; y < h + s; y += s) for (let x = 0; x < w + s; x += s) {
        const cx = x + r() * s, cy = y + r() * s, l = s * (0.12 + r() * 0.12);
        for (let k = 0; k < 3; k++) {
          const a = (k * Math.PI) / 3;
          ctx.moveTo(cx - Math.cos(a) * l, cy - Math.sin(a) * l); ctx.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l);
        }
      }
      ctx.stroke(); break;
    }
  }
  ctx.restore();
}

function trazarMascara(ctx: Ctx2D, m: CapaFoto['mascara'], w: number, h: number): void {
  ctx.beginPath();
  const x = -w / 2, y = -h / 2;
  switch (m) {
    case 'circulo': { ctx.save(); ctx.scale(1, h / w); ctx.arc(0, 0, w / 2, 0, Math.PI * 2); ctx.restore(); break; }
    case 'redondeada': {
      const r = Math.min(w, h) * 0.18;
      ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arc(x + w - r, y + r, r, -Math.PI / 2, 0);
      ctx.lineTo(x + w, y + h - r); ctx.arc(x + w - r, y + h - r, r, 0, Math.PI / 2);
      ctx.lineTo(x + r, y + h); ctx.arc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
      ctx.lineTo(x, y + r); ctx.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5); break;
    }
    case 'corazon': {
      ctx.moveTo(0, y + h * 0.3);
      ctx.bezierCurveTo(0, y, x, y, x, y + h * 0.32);
      ctx.bezierCurveTo(x, y + h * 0.62, 0, y + h * 0.8, 0, y + h);
      ctx.bezierCurveTo(0, y + h * 0.8, x + w, y + h * 0.62, x + w, y + h * 0.32);
      ctx.bezierCurveTo(x + w, y, 0, y, 0, y + h * 0.3); break;
    }
    case 'estrella': {
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? 0.42 : 1;
        const px = (Math.cos(a) * r * w) / 2, py = (Math.sin(a) * r * h) / 2;
        k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      break;
    }
    default: ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h);
  }
  ctx.closePath();
}

function hueco(ctx: Ctx2D, w: number, h: number, etiqueta: string): void {
  ctx.fillStyle = 'rgba(14,10,7,0.06)'; ctx.fill();
  ctx.strokeStyle = 'rgba(14,10,7,0.45)'; ctx.lineWidth = Math.max(1, w / 80); ctx.stroke();
  ctx.fillStyle = 'rgba(14,10,7,0.6)';
  ctx.font = `600 ${Math.max(6, Math.min(w, h) / 7)}px "${familiaDe('bricolage')}", sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(etiqueta, 0, 0);
}

/** Dibuja una capa centrada en su (x, y) del motivo. El origen del contexto es el centro del motivo. */
export function dibujarCapa(ctx: Ctx2D, capa: Capa, r: Recursos, pxPorCm: number): void {
  ctx.save();
  ctx.translate(capa.x * pxPorCm, capa.y * pxPorCm);
  ctx.rotate(rad(capa.rot));
  ctx.scale(capa.escala, capa.escala);
  if (capa.tipo === 'texto') {
    const px = capa.tamano_pt * PT_A_CM * pxPorCm;
    ctx.font = `800 ${px}px "${familiaDe(capa.fuente)}", sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (capa.contorno && capa.contorno.ancho_pt > 0) {
      ctx.strokeStyle = capa.contorno.color; ctx.lineJoin = 'round';
      ctx.lineWidth = 2 * capa.contorno.ancho_pt * PT_A_CM * pxPorCm;
      ctx.strokeText(capa.texto, 0, 0);
    }
    ctx.fillStyle = capa.color; ctx.fillText(capa.texto, 0, 0);
  } else if (capa.tipo === 'sticker') {
    const im = r.stickers.get(capa.stickerId);
    const w = capa.ancho_cm * pxPorCm, h = im ? (w * im.height) / im.width : w;
    if (im) ctx.drawImage(img(im), -w / 2, -h / 2, w, h);
    else { trazarMascara(ctx, 'redondeada', w, h); hueco(ctx, w, h, '?'); }
  } else {
    const im = r.fotos.get(capa.fotoId);
    const w = capa.ancho_cm * pxPorCm;
    const sw = im ? capa.recorte.w * im.width : 1, sh = im ? capa.recorte.h * im.height : 1;
    const h = im ? (w * sh) / sw : w;
    trazarMascara(ctx, capa.mascara, w, h);
    if (im) { ctx.clip(); ctx.drawImage(img(im), capa.recorte.x * im.width, capa.recorte.y * im.height, sw, sh, -w / 2, -h / 2, w, h); }
    else hueco(ctx, w, h, 'tu foto');
  }
  ctx.restore();
}

/** Tamaño en px de una capa sin transformar (escala 1, sin rotar). Lo usan el hit del lienzo y el Transformer. */
export function medirCapa(ctx: Pick<Ctx2D, 'font' | 'measureText'>, capa: Capa, r: Recursos, pxPorCm: number): { w: number; h: number } {
  if (capa.tipo === 'texto') {
    const px = capa.tamano_pt * PT_A_CM * pxPorCm;
    ctx.font = `800 ${px}px "${familiaDe(capa.fuente)}", sans-serif`;
    return { w: ctx.measureText(capa.texto).width, h: px };
  }
  const w = capa.ancho_cm * pxPorCm;
  if (capa.tipo === 'sticker') {
    const im = r.stickers.get(capa.stickerId);
    return { w, h: im ? (w * im.height) / im.width : w };
  }
  const im = r.fotos.get(capa.fotoId);
  return { w, h: im ? (w * capa.recorte.h * im.height) / (capa.recorte.w * im.width) : w };
}

export function dibujarMotivo(ctx: Ctx2D, d: Diseno, r: Recursos, pxPorCm: number): void {
  for (const capa of d.motivo.capas) dibujarCapa(ctx, capa, r, pxPorCm);
}

/** Dibuja el pliego completo y devuelve su tamaño en px (pide primero el tamaño con un contexto cualquiera si hace falta). */
export function dibujarHoja(ctx: Ctx2D, d: Diseno, r: Recursos, opts: { dpi: number; conSangrado: boolean }): { w: number; h: number } {
  const { w, h } = pxPliego(d.formato, opts.dpi, opts.conSangrado);
  const pxPorCm = opts.dpi / 2.54;
  const area = { ancho_cm: ROLLO_CM, alto_cm: d.formato + (opts.conSangrado ? 2 * SANGRADO_CM : 0) };
  dibujarFondo(ctx, d.fondo, w, h, pxPorCm);
  for (const c of colocaciones(d, area)) {
    ctx.save();
    ctx.translate(c.x_cm * pxPorCm, c.y_cm * pxPorCm);
    ctx.rotate(rad(c.rot));
    ctx.scale(c.escala, c.escala);
    dibujarMotivo(ctx, d, r, pxPorCm);
    ctx.restore();
  }
  return { w, h };
}
