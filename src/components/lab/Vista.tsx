// Vista del pliego completo dibujada con render.ts (la misma función del PDF). Baja resolución: solo pantalla.
import { useEffect, useRef } from 'preact/hooks';
import { diseno } from './estado.ts';
import { recursos, versionRecursos, asegurarRecursos } from './recursos.ts';
import { dibujarHoja } from '../../lib/diseno/render.ts';
import { ROLLO_CM, nombreLargo } from '../../lib/diseno/medidas.ts';

export default function Vista() {
  const caja = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const d = diseno.value;
  void versionRecursos.value; // suscribe: redibuja cuando llega una fuente, foto o sticker

  useEffect(() => {
    const c = lienzo.current, k = caja.current;
    if (!c || !k) return;
    asegurarRecursos(d);
    const dibujar = () => {
      const anchoCss = Math.min(k.clientWidth, (k.clientHeight * ROLLO_CM) / d.formato);
      const dpi = Math.min(40, (anchoCss * devicePixelRatio) / (ROLLO_CM / 2.54));
      const ctx = c.getContext('2d');
      if (!ctx || anchoCss <= 0) return;
      const { w, h } = { w: Math.round((ROLLO_CM / 2.54) * dpi), h: Math.round((d.formato / 2.54) * dpi) };
      c.width = w; c.height = h;
      c.style.width = `${anchoCss}px`; c.style.height = `${(anchoCss * d.formato) / ROLLO_CM}px`;
      dibujarHoja(ctx, d, recursos, { dpi, conSangrado: false });
    };
    const id = requestAnimationFrame(dibujar);
    const ro = new ResizeObserver(dibujar); ro.observe(k);
    return () => { cancelAnimationFrame(id); ro.disconnect(); };
  }, [d, versionRecursos.value]);

  return (
    <div class="vista" ref={caja}>
      <canvas ref={lienzo} class="vista-hoja" role="img" aria-label={`Vista previa del pliego ${nombreLargo(d.formato)} cm`} />
    </div>
  );
}
