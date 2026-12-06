// Elegir producto y agregar al carrito. El carrito guarda producto + largo + tramo + id del diseño; nunca el precio.
import { useState } from 'preact/hooks';
import { estallido } from '../../lib/challa.ts';
import { aplicar, diseno, nombreDiseno, tramoActual } from './estado.ts';
import { precio, PRECIO_TUBO, PRODUCTOS, productoPorLargo, type ProductoId } from '../../data/precios.ts';
import { agregar, guardarCarrito, leerCarrito } from '../../lib/carrito.ts';
import { guardarDiseno, nuevoId } from '../../lib/diseno/almacen.ts';
import { formatoPrecio } from '../../lib/precio.ts';
import { nombreLargo } from '../../lib/diseno/medidas.ts';
import { ruta } from '../../lib/ruta.ts';
import { almacenSeguro } from '../../lib/almacen-seguro.ts';

const OPCIONES: ProductoId[] = ['pliego', 'pliego_xl', 'a_medida', 'kit', 'digital'];
const LARGO: Partial<Record<ProductoId, number>> = { pliego: 70, pliego_xl: 100, kit: 70 };

export default function AgregarCarrito({ onCerrar }: { onCerrar: () => void }) {
  const d = diseno.value, tramo = tramoActual.value;
  const [producto, setProducto] = useState<ProductoId>(productoPorLargo(d.formato));
  const [tubo, setTubo] = useState(false);
  const [nombre, setNombre] = useState(nombreDiseno.value);
  const [listo, setListo] = useState<'ok' | 'error' | null>(null);
  const largoAMedida = d.formato !== 70 && d.formato !== 100 ? d.formato : 120;
  const largoDe = (p: ProductoId) => LARGO[p] ?? (p === 'a_medida' ? largoAMedida : d.formato);

  const elegir = (p: ProductoId) => {
    setProducto(p);
    const l = largoDe(p);
    if (p !== 'digital' && l !== d.formato) aplicar((x) => ({ ...x, formato: l })); // la vista muestra lo que se pide
  };

  function agregarAlCarrito() {
    let ok = false;
    try {
      const s = almacenSeguro(), id = nuevoId();
      ok = guardarDiseno(s, id, diseno.value);
      const largo_cm = largoDe(producto);
      const lista = agregar(leerCarrito(s), { producto, largo_cm, tramo, tubo, disenoId: id, nombreDiseno: nombre.trim().slice(0, 60) || 'Mi papel' });
      ok = ok && guardarCarrito(s, lista);
      nombreDiseno.value = nombre;
      dispatchEvent(new Event('papelon:carrito'));
    } catch { ok = false; }
    setListo(ok ? 'ok' : 'error');
    if (ok) estallido();
  }

  if (listo === 'ok') return (
    <div class="agregar" role="status">
      <p class="guia-frase"><b>¡Listo!</b> "{nombre}" está en tu carrito.</p>
      <a class="lab-boton lab-boton--primario" href={ruta('/carrito/')}>Ir a pagar</a>
      <button type="button" class="lab-boton" onClick={onCerrar}>Seguir diseñando</button>
    </div>
  );

  return (
    <div class="agregar">
      <fieldset class="productos">
        <legend class="lab-etiqueta">¿Qué quieres?</legend>
        {OPCIONES.map((p) => {
          const l = largoDe(p);
          const nombreP = p === 'a_medida' ? `A medida ${nombreLargo(l)}` : PRODUCTOS[p].nombre;
          return (
            <label key={p} class="producto">
              <input type="radio" name="producto" checked={producto === p} onChange={() => elegir(p)} />
              <span><b>{nombreP}</b><small>{PRODUCTOS[p].descripcion}</small></span>
              <span class="producto-precio">{formatoPrecio(precio(p, tramo, l))}</span>
            </label>
          );
        })}
      </fieldset>
      {PRODUCTOS[producto].fisico && (
        <label class="lab-interruptor"><input type="checkbox" checked={tubo} onChange={(e) => setTubo((e.target as HTMLInputElement).checked)} /> <span>Tubo personalizado +{formatoPrecio(PRECIO_TUBO)}<small class="lab-ayuda">El papel llega enrollado en un tubo de cartón. Con esto, el tubo también lleva tu diseño.</small></span></label>
      )}
      <label class="lab-campo"><span>Nombre del diseño</span>
        <input type="text" maxLength={60} value={nombre} onInput={(e) => setNombre((e.target as HTMLInputElement).value)} />
      </label>
      {listo === 'error' && <p class="lab-error" role="alert">Tu navegador no deja guardar el carrito (¿modo privado?). Prueba en una ventana normal.</p>}
      <button type="button" class="lab-boton lab-boton--primario" onClick={agregarAlCarrito}>
        Agregar al carrito · {formatoPrecio(precio(producto, tramo, largoDe(producto)) + (tubo && PRODUCTOS[producto].fisico ? PRECIO_TUBO : 0))}
      </button>
    </div>
  );
}
