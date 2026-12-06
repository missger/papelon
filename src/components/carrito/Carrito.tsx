// Carrito (isla client:load). Precios siempre desde precio() + tarifaDespacho(); pago por transferencia y comprobante por WhatsApp.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { agregar, cambiarProducto, claveLinea, disenoDeLinea, guardarCarrito, leerCarrito, quitar, subtotal, tieneFisicos, total, type Linea } from '../../lib/carrito.ts';
import { NOMBRE_TRAMO as TRAMO } from '../../lib/diseno/tramo.ts';
import { PRODUCTOS, precio, type ProductoId } from '../../data/precios.ts';
import { COMUNAS_RM, REGIONES, tarifaDespacho } from '../../data/despacho.ts';
import { leerDiseno } from '../../lib/diseno/almacen.ts';
import { enlaceDiseno } from '../../lib/diseno/enlace.ts';
import { dibujarHoja } from '../../lib/diseno/render.ts';
import { cargarRecursos } from '../../lib/diseno/recursos-navegador.ts';
import { nombreLargo, pxPliego } from '../../lib/diseno/medidas.ts';
import { mensajePedido, enlaceWhatsApp } from '../../lib/envio/whatsapp.ts';
import { promesa, type Entrega } from '../../lib/entrega.ts';
import { formatoPrecio } from '../../lib/precio.ts';
import { ruta } from '../../lib/ruta.ts';
import { WHATSAPP } from '../../data/negocio.ts';
import { almacenSeguro } from '../../lib/almacen-seguro.ts';
import PagoTransferencia from './PagoTransferencia.tsx';
import DonPliego from '../taller/DonPliego.tsx';

const COMUNAS = Object.keys(COMUNAS_RM).sort((a, b) => a.localeCompare(b, 'es'));
const OPCIONES: { p: ProductoId; largo?: number; nombre: string }[] = [
  { p: 'pliego', largo: 70, nombre: 'Pliego 61×70' }, { p: 'pliego_xl', largo: 100, nombre: 'Pliego XL 61×100' },
  { p: 'kit', largo: 70, nombre: 'Kit (2 pliegos)' }, { p: 'a_medida', nombre: 'A medida' }, { p: 'digital', nombre: 'Descarga digital' },
];
const nombreProducto = (l: Linea) => (l.producto === 'a_medida' ? `A medida ${nombreLargo(l.largo_cm)}` : PRODUCTOS[l.producto].nombre);

const almacen = almacenSeguro;

function Miniatura({ l }: { l: Linea }) {
  const id = l.disenoId;
  const c = useRef<HTMLCanvasElement>(null);
  const [falta, setFalta] = useState(false);
  useEffect(() => {
    const guardado = leerDiseno(almacen(), id);
    if (!guardado || !c.current) { setFalta(true); return; }
    const d = disenoDeLinea(guardado, l);
    cargarRecursos(d).then((r) => {
      const el = c.current; if (!el) return;
      const { w, h } = pxPliego(d.formato, 8, false);
      el.width = w; el.height = h;
      const ctx = el.getContext('2d'); if (ctx) dibujarHoja(ctx, d, r, { dpi: 8, conSangrado: false });
    });
  }, [id, l.producto, l.largo_cm]);
  return falta ? <div class="mini mini--falta" aria-label="Diseño no encontrado en este navegador" /> : <canvas ref={c} class="mini" aria-hidden="true" />;
}

export default function Carrito() {
  const [lista, setLista] = useState<Linea[]>([]);
  const [cargado, setCargado] = useState(false);
  const [enlaces, setEnlaces] = useState<Record<string, string>>({});
  const [nombre, setNombre] = useState('');
  const [entrega, setEntrega] = useState<Entrega>('retiro');
  const [destino, setDestino] = useState('');
  const [nota, setNota] = useState('');
  const [terminos, setTerminos] = useState(false);
  const [fotos, setFotos] = useState(false);
  const [intento, setIntento] = useState(false);

  useEffect(() => { setLista(leerCarrito(almacen())); setCargado(true); }, []);
  const guardar = (l: Linea[]) => { setLista(l); guardarCarrito(almacen(), l); dispatchEvent(new Event('papelon:carrito')); };

  // Un enlace #d= por diseño: el taller abre exactamente lo que el cliente diseñó
  useEffect(() => {
    const s = almacen();
    const base = location.origin + import.meta.env.BASE_URL.replace(/\/$/, '');
    // El enlace lleva el largo de la línea: si cambió el producto en el carrito, el taller abre lo que se pidió
    Promise.all(lista.map(async (l) => {
      const d = leerDiseno(s, l.disenoId);
      return [l.disenoId, d ? await enlaceDiseno(base, disenoDeLinea(d, l)) : ''] as const;
    })).then((pares) => setEnlaces(Object.fromEntries(pares.filter(([, u]) => u))));
  }, [lista]);

  const fisico = tieneFisicos(lista);
  const tarifa = fisico ? tarifaDespacho(entrega, destino || undefined) : 0;
  const suma = total(lista, tarifa ?? 0);
  const errores = [
    !nombre.trim() && 'Escribe a nombre de quién va el pedido.',
    fisico && entrega === 'despacho' && !destino && 'Elige la comuna o región de despacho.',
    !terminos && 'Acepta los términos.',
    !fotos && 'Confirma que tienes derecho a usar las fotos.',
  ].filter(Boolean) as string[];
  const href = useMemo(() => enlaceWhatsApp(WHATSAPP, mensajePedido(lista, { nombre, entrega: fisico ? entrega : 'retiro', destino: destino || undefined, nota }, enlaces)),
    [lista, nombre, entrega, destino, nota, enlaces, fisico]);

  if (!cargado) return <div class="carrito-cargando" aria-busy="true" />;
  if (!lista.length) return (
    <div class="carrito-vacio">
      <p class="titulo-vacio">Tu carrito está vacío</p>
      <p class="muted">Todavía no armas ningún papel en el Taller.</p>
      <div class="acciones">
        <a class="boton boton--primario" href={ruta('/taller/')}>Entra al Taller</a>
        <a class="boton boton--secundario" href={ruta('/ocasiones/')}>Ver ocasiones</a>
      </div>
    </div>
  );

  return (
    <div class="carrito">
      <ul class="lineas" role="list">
        {lista.map((l) => {
          const k = claveLinea(l);
          return (
            <li key={k} class="linea">
              <Miniatura l={l} />
              <div class="linea-info">
                <b>{l.nombreDiseno}</b>
                <span class="muted">{nombreProducto(l)} · {TRAMO[l.tramo]}{l.tubo ? ' · con tubo' : ''}</span>
                <label class="sr-only" for={`p-${k}`}>Producto</label>
                <select id={`p-${k}`} value={l.producto} onChange={(e) => {
                  const o = OPCIONES.find((x) => x.p === (e.target as HTMLSelectElement).value)!;
                  guardar(cambiarProducto(lista, k, o.p, o.largo ?? (l.largo_cm > 100 ? l.largo_cm : 120)));
                }}>
                  {OPCIONES.map((o) => <option key={o.p} value={o.p}>{o.nombre} · {formatoPrecio(precio(o.p, l.tramo, o.largo ?? (l.largo_cm > 100 ? l.largo_cm : 120)))}</option>)}
                </select>
                <div class="cantidad">
                  <button type="button" aria-label={`Quitar uno de ${l.nombreDiseno}`} onClick={() => guardar(quitar(lista, k))}>−</button>
                  <span aria-live="polite">{l.cant}</span>
                  <button type="button" aria-label={`Agregar uno de ${l.nombreDiseno}`} disabled={l.cant >= 20} onClick={() => guardar(agregar(lista, l))}>+</button>
                  <b class="subtotal">{formatoPrecio(subtotal(l))}</b>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <form class="datos" onSubmit={(e) => e.preventDefault()}>
        <label class="campo"><span>A nombre de</span>
          <input type="text" autocomplete="name" maxLength={60} value={nombre} onInput={(e) => setNombre((e.target as HTMLInputElement).value)} />
        </label>
        {fisico ? (
          <fieldset class="campo entrega">
            <legend>Entrega</legend>
            <label class="opcion"><input type="radio" name="entrega" checked={entrega === 'retiro'} onChange={() => setEntrega('retiro')} />
              <span><b>Retiro en la oficina · $ 0</b><small>{promesa(new Date(), 'retiro').texto}</small></span></label>
            <label class="opcion"><input type="radio" name="entrega" checked={entrega === 'despacho'} onChange={() => setEntrega('despacho')} />
              <span><b>Despacho a domicilio (a costo)</b><small>{promesa(new Date(), 'despacho').texto}</small></span></label>
            {entrega === 'despacho' && (
              <label class="campo"><span>Comuna o región</span>
                <select value={destino} onChange={(e) => setDestino((e.target as HTMLSelectElement).value)}>
                  <option value="">Elige…</option>
                  <optgroup label="Región Metropolitana">{COMUNAS.map((c) => <option key={c} value={c}>{c} · {formatoPrecio(tarifaDespacho('despacho', c)!)}</option>)}</optgroup>
                  <optgroup label="Regiones">{REGIONES.map((r) => <option key={r.id} value={r.id}>{r.nombre} · {formatoPrecio(r.tarifa)}</option>)}</optgroup>
                </select>
              </label>
            )}
          </fieldset>
        ) : <p class="muted">Descarga digital: te mandamos el PDF por WhatsApp, sin despacho.</p>}
        <label class="campo"><span>Nota (opcional)</span>
          <textarea rows={2} maxLength={300} value={nota} onInput={(e) => setNota((e.target as HTMLTextAreaElement).value)} />
        </label>
        <label class="check"><input type="checkbox" checked={terminos} onChange={(e) => setTerminos((e.target as HTMLInputElement).checked)} />
          <span>Acepto los <a href={ruta('/legales/')}>términos</a>: es un producto personalizado.</span></label>
        <label class="check"><input type="checkbox" checked={fotos} onChange={(e) => setFotos((e.target as HTMLInputElement).checked)} />
          <span>Tengo derecho a usar las fotos y textos de mis diseños.</span></label>

        <div class="resumen">
          {fisico && <p><span>Despacho</span><b>{tarifa === null ? 'elige destino' : formatoPrecio(tarifa)}</b></p>}
          <p class="total"><span>Total</span><b>{formatoPrecio(suma)}</b></p>
        </div>
        <PagoTransferencia total={suma} porConfirmar={fisico && tarifa === null} />
        <div class="don-dice">
          <DonPliego soloCara expresion="feliz" tam={56} titulo="" />
          <p class="globo">Apenas veo la transferencia, pongo manos a la obra.</p>
        </div>
        {intento && errores.length > 0 && <ul class="errores" role="alert">{errores.map((x) => <li key={x}>{x}</li>)}</ul>}
        <a class="boton boton--primario enviar" href={href} target="_blank" rel="noopener"
          onClick={(e) => { setIntento(true); if (errores.length) e.preventDefault(); }}>
          Enviar pedido y comprobante por WhatsApp<span class="sr-only"> (se abre WhatsApp)</span>
        </a>
        <p class="muted aviso">Si usaste fotos, envíalas en el mismo chat: en esta versión no salen de tu teléfono.</p>
      </form>
    </div>
  );
}
