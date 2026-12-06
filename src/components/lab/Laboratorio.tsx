// Isla del laboratorio (client:only). Solo esta ruta carga Preact + signals + Konva.
import { useEffect, useState } from 'preact/hooks';
import { cargarInicial, deshacer, rehacer, puedeDeshacer, puedeRehacer, panel, avisoGuardado, diseno } from './estado.ts';
import VistaHoja from './VistaHoja.tsx';
import Mockup from './Mockup.tsx';
import AgregarCarrito from './AgregarCarrito.tsx';
import Lienzo from './Lienzo.tsx';
import PanelTexto from './PanelTexto.tsx';
import PanelSticker from './PanelSticker.tsx';
import PanelFondo from './PanelFondo.tsx';
import PanelPatron from './PanelPatron.tsx';
import PanelTamano, { ChipTamano } from './ChipTamano.tsx';
import PrecioVivo from './PrecioVivo.tsx';
import GuiaTamano from './GuiaTamano.tsx';
import BarraHerramientas from './BarraHerramientas.tsx';
import PanelFoto from './PanelFoto.tsx';
import { colocaciones } from '../../lib/diseno/patron.ts';
import { validarDiseno } from '../../lib/diseno/esquema.ts';
import { almacenSeguro, enMemoria } from '../../lib/almacen-seguro.ts';
import './lab.css';

const TITULOS = { foto: 'Foto', texto: 'Texto', sticker: 'Stickers', fondo: 'Fondo', patron: 'Patrón', hoja: 'Tamaño' } as const;


export default function Laboratorio() {
  const [listo, setListo] = useState(false);
  const [guia, setGuia] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [vista, setVista] = useState<'motivo' | 'pliego' | 'envuelto'>('motivo');
  const [pedir, setPedir] = useState(false);

  useEffect(() => {
    const s = almacenSeguro();
    if (s === enMemoria) avisoGuardado.value = true;
    cargarInicial(new URL(location.href), s).then((r) => {
      // Lo abierto por ?plantilla= o #d= ya es el borrador: se limpia la URL para que recargar o volver atrás no lo pise
      const u = new URL(location.href);
      if (u.searchParams.has('plantilla') || u.hash) {
        u.searchParams.delete('plantilla'); u.hash = '';
        history.replaceState(history.state, '', u.pathname + u.search);
      }
      setError(r.error);
      if (r.origen === 'nuevo') setGuia(true);
      setListo(true);
    });
    import('konva/lib/Core').catch(() => {}); // precarga para el lienzo editable
    // QA (qa/patron-navegador.mjs): el mismo patron.ts en el navegador debe dar las colocaciones de referencia
    if (new URLSearchParams(location.search).has('debug')) (window as any).__papelonDebug = { colocaciones, validarDiseno, diseno: () => diseno.value };
  }, []);

  if (!listo) return <div class="lab lab-cargando" aria-busy="true" />;
  const p = panel.value;

  return (
    <div class="lab">
      <div class="lab-barra-superior">
        <button type="button" class="lab-icono" onClick={deshacer} disabled={!puedeDeshacer.value} aria-label="Deshacer">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M9 7 4.5 11.5 9 16M5 11.5h9.5a5 5 0 0 1 0 10H12" /></svg>
        </button>
        <button type="button" class="lab-icono" onClick={rehacer} disabled={!puedeRehacer.value} aria-label="Rehacer">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M15 7l4.5 4.5L15 16M19 11.5H9.5a5 5 0 0 0 0 10H12" /></svg>
        </button>
        <div class="lab-vistas" role="group" aria-label="Qué ver">
          {(['motivo', 'pliego', 'envuelto'] as const).map((v) => (
            <button key={v} type="button" aria-pressed={vista === v} onClick={() => setVista(v)}>{v[0].toUpperCase() + v.slice(1)}</button>
          ))}
        </div>
        <ChipTamano onAbrir={() => setGuia(true)} />
      </div>
      <div class="lab-info">
        {error && <p class="lab-aviso" role="alert">{error} <button type="button" class="lab-texto-boton" onClick={() => setError(undefined)}>Cerrar</button></p>}
        {avisoGuardado.value && <p class="lab-aviso" role="status">Tu navegador no deja guardar: no cierres la pestaña hasta pedir.</p>}
        <PrecioVivo onPedir={() => setPedir(true)} />
      </div>
      {vista === 'motivo' ? <Lienzo /> : vista === 'pliego' ? <VistaHoja /> : <Mockup />}
      {p && (
        <section class="lab-panel" aria-labelledby="panel-titulo">
          <div class="lab-hoja-cabeza">
            <h2 id="panel-titulo">{TITULOS[p]}</h2>
            <button type="button" class="lab-texto-boton" onClick={() => (panel.value = null)}>Listo</button>
          </div>
          {p === 'foto' && <PanelFoto />}
          {p === 'texto' && <PanelTexto />}
          {p === 'sticker' && <PanelSticker />}
          {p === 'fondo' && <PanelFondo />}
          {p === 'patron' && <PanelPatron />}
          {p === 'hoja' && <PanelTamano onGuia={() => setGuia(true)} />}
        </section>
      )}
      <BarraHerramientas />
      {guia && <GuiaTamano onCerrar={() => setGuia(false)} />}
      {pedir && (
        <div class="lab-hoja-inferior" role="dialog" aria-modal="true" aria-labelledby="pedir-titulo">
          <div class="lab-hoja-cabeza">
            <h2 id="pedir-titulo">Agregar al carrito</h2>
            <button type="button" class="lab-texto-boton" onClick={() => setPedir(false)}>Cerrar</button>
          </div>
          <AgregarCarrito onCerrar={() => setPedir(false)} />
        </div>
      )}
    </div>
  );
}
