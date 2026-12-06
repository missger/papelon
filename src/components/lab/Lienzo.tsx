// Lienzo editable del motivo con Konva (cargado bajo demanda). Konva solo mueve, rota y escala:
// cada capa se dibuja con dibujarCapa de render.ts, la misma función del PDF.
import { useEffect, useRef } from 'preact/hooks';
import { diseno, seleccion } from './estado.ts';
import { cambiarCapa } from './capas.ts';
import { recursos, versionRecursos, asegurarRecursos } from './recursos.ts';
import { dibujarCapa, dibujarFondo, medirCapa } from '../../lib/diseno/render.ts';
import type { Capa } from '../../lib/diseno/esquema.ts';

type K = typeof import('konva/lib/Core').default;
const r3 = (n: number) => Math.round(n * 1000) / 1000;
const lim = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
const rotNorm = (g: number) => { const x = ((g % 360) + 540) % 360 - 180; return x === -180 ? 180 : x; };
const neutra = (c: Capa): Capa => ({ ...c, x: 0, y: 0, rot: 0, escala: 1 });

export default function Lienzo() {
  const caja = useRef<HTMLDivElement>(null);
  const k = useRef<{ Konva: K; stage: InstanceType<K['Stage']>; fondo: InstanceType<K['Layer']>; capas: InstanceType<K['Layer']>; tr: any } | null>(null);
  const medidor = useRef<CanvasRenderingContext2D | null>(null);
  const d = diseno.value, sel = seleccion.value, ver = versionRecursos.value;

  // Montaje: Konva bajo demanda
  useEffect(() => {
    let vivo = true;
    (async () => {
      const [{ default: Konva }] = await Promise.all([import('konva/lib/Core'), import('konva/lib/shapes/Transformer')]);
      if (!vivo || !caja.current) return;
      Konva.hitOnDragEnabled = true; // permite pinch mientras se arrastra
      const stage = new Konva.Stage({ container: caja.current, width: caja.current.clientWidth, height: caja.current.clientHeight });
      const fondo = new Konva.Layer({ listening: true }), capas = new Konva.Layer();
      const tr = new (Konva as any).Transformer({
        keepRatio: true, enabledAnchors: ['top-left', 'top-right', 'bottom-left', 'bottom-right'],
        anchorSize: 22, anchorCornerRadius: 11, padding: 10, rotateAnchorOffset: 34, borderStroke: '#C3006A', anchorStroke: '#C3006A',
        anchorFill: '#FFFCF9', borderDash: [6, 4], flipEnabled: false, rotationSnaps: [0, 90, 180, 270], rotationSnapTolerance: 6,
        boundBoxFunc: (viejo: any, nuevo: any) => (Math.abs(nuevo.width) < 24 ? viejo : nuevo),
      });
      capas.add(tr);
      stage.add(fondo, capas);
      fondo.on('pointerdown', () => { seleccion.value = null; });
      k.current = { Konva, stage, fondo, capas, tr };
      medidor.current = document.createElement('canvas').getContext('2d');
      const ro = new ResizeObserver(() => { if (!caja.current) return; stage.size({ width: caja.current.clientWidth, height: caja.current.clientHeight }); versionRecursos.value++; });
      ro.observe(caja.current);
      (stage as any)._ro = ro;
      versionRecursos.value++;
    })();
    return () => { vivo = false; const s = k.current?.stage as any; s?._ro?.disconnect(); s?.destroy(); k.current = null; };
  }, []);

  // Dibujo: se reconstruye en cada cambio del diseño (≤ 12 capas, barato). La selección NO reconstruye:
  // si lo hiciera, el primer toque (que selecciona) destruiría la forma que se está arrastrando.
  useEffect(() => {
    const kk = k.current;
    if (!kk || !medidor.current) return;
    asegurarRecursos(d);
    const { Konva, stage, fondo, capas, tr } = kk;
    const W = stage.width(), H = stage.height();
    const ppc = Math.min(W / d.motivo.ancho_cm, H / d.motivo.alto_cm) * 0.72;
    const cx = W / 2, cy = H / 2;

    fondo.destroyChildren();
    fondo.add(new Konva.Shape({
      x: 0, y: 0, width: W, height: H,
      sceneFunc: (ctx) => dibujarFondo(ctx._context as any, d.fondo, W, H, ppc),
      hitFunc: (ctx, s) => { ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.closePath(); ctx.fillStrokeShape(s); },
    }));
    fondo.add(new Konva.Shape({ // marco del motivo: lo que se repite
      listening: false,
      sceneFunc: (ctx) => {
        const c = ctx._context; c.save(); c.setLineDash([5, 5]); c.lineWidth = 1; c.strokeStyle = 'rgba(14,10,7,.35)';
        c.strokeRect(cx - (d.motivo.ancho_cm * ppc) / 2, cy - (d.motivo.alto_cm * ppc) / 2, d.motivo.ancho_cm * ppc, d.motivo.alto_cm * ppc); c.restore();
      },
    }));
    fondo.draw();

    capas.find('.capa').forEach((n) => n.destroy());
    for (const capa of d.motivo.capas) {
      const { w, h } = medirCapa(medidor.current, capa, recursos, ppc);
      const forma = new Konva.Shape({
        name: 'capa', id: capa.id, x: cx + capa.x * ppc, y: cy + capa.y * ppc, rotation: capa.rot, scaleX: capa.escala, scaleY: capa.escala,
        draggable: capa.editable, listening: capa.editable,
        sceneFunc: (ctx) => dibujarCapa(ctx._context as any, neutra(capa), recursos, ppc),
        hitFunc: (ctx, s) => { ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.closePath(); ctx.fillStrokeShape(s); },
      } as any);
      // el Transformer usa este rect para dibujar su marco (la capa está centrada en su origen)
      (forma as any).getSelfRect = () => ({ x: -w / 2, y: -h / 2, width: w, height: h });
      const guardar = () => cambiarCapa(capa.id, (c) => ({
        ...c, x: r3(lim((forma.x() - cx) / ppc, -50, 50)), y: r3(lim((forma.y() - cy) / ppc, -50, 50)),
        rot: r3(rotNorm(forma.rotation())), escala: r3(lim(forma.scaleX(), 0.1, 5)),
      }));
      forma.on('pointerdown', () => { seleccion.value = capa.id; });
      forma.on('dragend transformend', guardar);
      capas.add(forma);
    }
    marcarSeleccion();
    capas.draw();

    // Pinch con dos dedos sobre el lienzo: escala la capa seleccionada (la página nunca hace zoom: touch-action none)
    let base = 0, escala0 = 1;
    stage.off('touchmove.pinch touchend.pinch');
    let elegido: any = null;
    stage.on('touchmove.pinch', (e: any) => {
      const t = e.evt.touches;
      if (t.length !== 2) return;
      elegido ??= seleccion.value ? capas.findOne('#' + seleccion.value) : null;
      if (!elegido) return;
      e.evt.preventDefault();
      const dist = Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
      if (!base) { base = dist; escala0 = elegido.scaleX(); elegido.stopDrag?.(); return; }
      const s = lim(escala0 * (dist / base), 0.1, 5);
      elegido.scale({ x: s, y: s }); capas.batchDraw();
    });
    stage.on('touchend.pinch', () => { if (base && elegido) elegido.fire('transformend'); base = 0; elegido = null; });
  }, [d, ver]);

  function marcarSeleccion() {
    const kk = k.current;
    if (!kk) return;
    const n = seleccion.value ? kk.capas.findOne('#' + seleccion.value) : null;
    kk.tr.nodes(n ? [n] : []);
    kk.tr.moveToTop();
    kk.capas.batchDraw();
  }
  useEffect(marcarSeleccion, [sel]);

  return <div class="lienzo" ref={caja} aria-label="Lienzo del motivo: toca una capa para moverla, girarla o agrandarla" role="application" />;
}
