// El regalo envuelto: caja CSS 3D con las proporciones de lo que vas a envolver y el pliego como textura.
// Solo transform. Arrastrar en horizontal la gira; con reduced-motion no hay giro automático.
import { useEffect, useRef, useState } from 'preact/hooks';
import { diseno, objeto } from './estado.ts';
import { recursos, versionRecursos, asegurarRecursos } from './recursos.ts';
import { dibujarHoja } from '../../lib/diseno/render.ts';
import { pxPliego } from '../../lib/diseno/medidas.ts';
import { OBJETOS } from '../../lib/diseno/tamanos.ts';

const GENERICA = { largo: 30, ancho: 22, alto: 12 };

export default function Mockup() {
  const d = diseno.value, ver = versionRecursos.value;
  const [tex, setTex] = useState('');
  const [giro, setGiro] = useState(-32);
  const arrastre = useRef<{ x: number; g: number } | null>(null);

  useEffect(() => {
    asegurarRecursos(d);
    let url = '', vivo = true;
    const t = setTimeout(() => {
      const c = document.createElement('canvas');
      const { w, h } = pxPliego(d.formato, 20, false);
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      dibujarHoja(ctx, d, recursos, { dpi: 20, conSangrado: false });
      c.toBlob((b) => { if (!b || !vivo) return; url = URL.createObjectURL(b); setTex((ant) => { if (ant) URL.revokeObjectURL(ant); return url; }); }, 'image/webp', 0.85);
    }, 200);
    return () => { vivo = false; clearTimeout(t); };
  }, [d, ver]);
  useEffect(() => () => { if (tex) URL.revokeObjectURL(tex); }, []);

  const caja = OBJETOS.find((o) => o.id === objeto.value)?.caja ?? GENERICA;
  const f = 190 / Math.max(caja.largo, caja.ancho, caja.alto * 1.5);
  const W = caja.largo * f, D = caja.ancho * f, H = Math.max(caja.alto * f, 18);
  const ppc = f; // la textura va a la escala de la caja: 1 cm del papel = 1 cm de caja
  const fondo = tex ? { backgroundImage: `url(${tex})`, backgroundSize: `${60.96 * ppc}px ${d.formato * ppc}px` } : {};

  return (
    <div class="mockup" role="img" aria-label="Así se vería tu regalo envuelto con este papel. Arrastra para girarlo."
      onPointerDown={(e) => { arrastre.current = { x: e.clientX, g: giro }; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }}
      onPointerMove={(e) => { if (arrastre.current) setGiro(arrastre.current.g + (e.clientX - arrastre.current.x) * 0.6); }}
      onPointerUp={() => { arrastre.current = null; }} onPointerCancel={() => { arrastre.current = null; }}>
      <div class="mockup-caja" style={{ '--w': `${W}px`, '--d': `${D}px`, '--h': `${H}px`, transform: `rotateX(-24deg) rotateY(${giro}deg)` }}>
        <div class="cara frente" style={fondo} />
        <div class="cara atras" style={{ ...fondo, backgroundPosition: `-${W}px 0` }} />
        <div class="cara der" style={{ ...fondo, backgroundPosition: `-${W * 0.5}px -${H}px` }} />
        <div class="cara izq" style={{ ...fondo, backgroundPosition: `-${D}px -${H * 2}px` }} />
        <div class="cara tapa" style={{ ...fondo, backgroundPosition: `0 -${H * 1.5}px` }}><span class="cinta" /></div>
        <div class="cara base" style={fondo} />
      </div>
      <p class="mockup-ayuda">{objeto.value ? OBJETOS.find((o) => o.id === objeto.value)?.nombre : 'Caja de ejemplo'} · arrastra para girar</p>
    </div>
  );
}
