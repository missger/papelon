// Vista del pliego completo dibujada con render.ts (la misma función del PDF), a resolución de pantalla.
import { useEffect, useRef } from 'preact/hooks';
import { diseno } from './estado.ts';
import { recursos, versionRecursos, asegurarRecursos } from './recursos.ts';
import { dibujarHoja } from '../../lib/diseno/render.ts';
import { ROLLO_CM, nombreLargo, pxPliego } from '../../lib/diseno/medidas.ts';

// Se redibuja en el primer momento ocioso: esperar más (antes 150 ms) atrasaba el cuadro del toque hasta el redibujo
// y el INP con CPU 4× subía a ~330 ms; así queda en ~110 ms (qa/inp-taller.mjs). Un cambio nuevo cancela el pendiente.
const enReposo = (f: () => void): (() => void) => {
  if ('requestIdleCallback' in window) { const id = requestIdleCallback(f, { timeout: 200 }); return () => cancelIdleCallback(id); }
  const id = setTimeout(f, 1); return () => clearTimeout(id);
};

export default function VistaHoja() {
  const caja = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const d = diseno.value, ver = versionRecursos.value;

  useEffect(() => {
    const c = lienzo.current, k = caja.current;
    if (!c || !k) return;
    asegurarRecursos(d);
    let cancelar = () => {};
    const dibujar = () => {
      const anchoCss = Math.min(k.clientWidth - 24, ((k.clientHeight - 24) * ROLLO_CM) / d.formato);
      if (anchoCss <= 0) return;
      c.style.width = `${anchoCss}px`; c.style.height = `${(anchoCss * d.formato) / ROLLO_CM}px`;
      // dpi = ancho en px físicos / 24 in, con tope de 2048 px de ancho
      const dpi = Math.min(2048, anchoCss * devicePixelRatio) / (ROLLO_CM / 2.54);
      const { w, h } = pxPliego(d.formato, dpi, false);
      // Reasignar width/height recrea el búfer del canvas (caro en GPU): solo si cambió el tamaño
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      const ctx = c.getContext('2d');
      if (ctx) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h); dibujarHoja(ctx, d, recursos, { dpi, conSangrado: false }); }
    };
    const programar = () => { cancelar(); cancelar = enReposo(dibujar); };
    programar();
    const ro = new ResizeObserver(programar); ro.observe(k);
    return () => { cancelar(); ro.disconnect(); };
  }, [d, ver]);

  return (
    <div class="vista" ref={caja}>
      <div class="marcas-corte vista-marco">
        <canvas ref={lienzo} class="vista-hoja" role="img" aria-label={`Vista previa del pliego ${nombreLargo(d.formato)} cm`} />
      </div>
    </div>
  );
}
