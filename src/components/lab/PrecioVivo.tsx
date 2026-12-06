// Precio en vivo según el tramo de tinta (spec precios-modelo.md). El tramo sale de un render a 6 dpi
// con la misma render.ts; el servidor lo recalcula al pedir: esto es solo para mostrar.
import { useEffect, useRef, useState } from 'preact/hooks';
import { aplicar, diseno, tramoActual } from './estado.ts';
import { recursos, versionRecursos } from './recursos.ts';
import { dibujarHoja } from '../../lib/diseno/render.ts';
import { tramoDiseno, ahorroFondoBlanco, tramoFondo, NOMBRE_TRAMO, type Tramo } from '../../lib/diseno/tramo.ts';
import { precio, productoPorLargo, PRODUCTOS } from '../../data/precios.ts';
import { formatoPrecio } from '../../lib/precio.ts';
import { nombreLargo, pxPliego } from '../../lib/diseno/medidas.ts';
import type { Diseno } from '../../lib/diseno/esquema.ts';

const FRASES = [
  'El color sale caro: la tinta no crece en los árboles.',
  'Nuestra impresora acaba de suspirar.',
  'Más color, más tinta. Así de honesta es la cosa.',
  'La impresora te aplaude, el bolsillo no tanto.',
];
const ORDEN: Tramo[] = ['blanco', 'pastel', 'color'];

function pixeles(d: Diseno): Uint8ClampedArray {
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  const { w, h } = pxPliego(d.formato, 6, false);
  c.width = w; c.height = h;
  dibujarHoja(ctx, d, recursos, { dpi: 6, conSangrado: false });
  return ctx.getImageData(0, 0, w, h).data;
}

const enReposo = (f: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 600 }) : setTimeout(f, 1));

export default function PrecioVivo({ onPedir }: { onPedir: () => void }) {
  const d = diseno.value, ver = versionRecursos.value;
  const [tramo, setTramo] = useState<Tramo>(tramoFondo(d.fondo));
  const [ahorro, setAhorro] = useState(0);
  const [rebote, setRebote] = useState(0);
  const [chiste, setChiste] = useState(false);
  const anterior = useRef<Tramo>(tramo);

  useEffect(() => {
    const t = setTimeout(() => enReposo(() => {
      const rgba = pixeles(d);
      const nuevo = tramoDiseno(d, rgba);
      const sinFondo = d.fondo.tipo === 'ninguno' ? rgba : pixeles({ ...d, fondo: { tipo: 'ninguno' } });
      setAhorro(ahorroFondoBlanco(d, rgba, sinFondo, productoPorLargo(d.formato), d.formato));
      if (ORDEN.indexOf(nuevo) > ORDEN.indexOf(anterior.current)) { setRebote((n) => n + 1); setChiste(true); }
      anterior.current = nuevo;
      setTramo(nuevo); tramoActual.value = nuevo;
    }), 300);
    return () => clearTimeout(t);
  }, [d, ver]);

  // La frase aparece al subir de tramo y se va sola: no le quita espacio al lienzo
  useEffect(() => { if (!chiste) return; const t = setTimeout(() => setChiste(false), 4000); return () => clearTimeout(t); }, [chiste, rebote]);

  const p = productoPorLargo(d.formato);
  const valor = precio(p, tramo, d.formato);
  const blanco = precio(p, 'blanco', d.formato);
  const nombre = p === 'a_medida' ? `A medida ${nombreLargo(d.formato)}` : PRODUCTOS[p].nombre;

  return (
    <div class="precio-vivo" aria-live="polite">
      <div class="precio-fila">
        <span class="precio-producto">{nombre} · {NOMBRE_TRAMO[tramo]}</span>
        <b class="precio-valor" key={rebote} data-rebote={rebote > 0 || undefined}>{formatoPrecio(valor)}</b>
        <button type="button" class="lab-boton lab-boton--primario lab-pedir" onClick={onPedir}>Pedir</button>
      </div>
      {tramo !== 'blanco' ? (
        <>
          {ahorro > 0
            ? <p class="precio-comparacion">Con fondo blanco: {formatoPrecio(valor - ahorro)} · Con este fondo: {formatoPrecio(valor)} (+{formatoPrecio(ahorro)})</p>
            : <p class="precio-comparacion">Tu diseño cubre harto papel con tinta: {formatoPrecio(valor)} en vez de {formatoPrecio(blanco)}.</p>}
          {chiste && rebote > 0 && (
            <p class="precio-chiste">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 9V3.5h10V9" /><rect x="3.5" y="9" width="17" height="8" rx="1.5" /><path d="M7 14.5h10V21H7z" /></svg>
              {FRASES[(rebote - 1) % FRASES.length]}
            </p>
          )}
          {ahorro > 0 && (
            <button type="button" class="lab-boton lab-boton--ahorro" onClick={() => aplicar((x) => ({ ...x, fondo: { tipo: 'ninguno' } }))}>
              Pásate a fondo blanco y ahorra {formatoPrecio(ahorro)}
            </button>
          )}
        </>
      ) : (
        <p class="precio-comparacion">Tinta baja: el precio más bajo.</p>
      )}
    </div>
  );
}
