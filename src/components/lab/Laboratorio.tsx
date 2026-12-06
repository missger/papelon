// Isla del laboratorio (client:only). Solo esta ruta carga Preact + signals + Konva.
import { useEffect, useState } from 'preact/hooks';
import { cargarInicial, deshacer, rehacer, puedeDeshacer, puedeRehacer, panel, diseno, avisoGuardado } from './estado.ts';
import Vista from './Vista.tsx';
import GuiaTamano from './GuiaTamano.tsx';
import BarraHerramientas from './BarraHerramientas.tsx';
import PanelFoto from './PanelFoto.tsx';
import { nombreLargo } from '../../lib/diseno/medidas.ts';
import './lab.css';

const TITULOS = { foto: 'Foto', texto: 'Texto', sticker: 'Stickers', fondo: 'Fondo', patron: 'Patrón', hoja: 'Tamaño' } as const;

function almacenSeguro(): Pick<Storage, 'getItem' | 'setItem'> {
  try { localStorage.getItem('x'); return localStorage; } catch { const m = new Map<string, string>(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) }; }
}

export default function Laboratorio() {
  const [listo, setListo] = useState(false);
  const [guia, setGuia] = useState(false);
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    cargarInicial(new URL(location.href), almacenSeguro()).then((r) => {
      setError(r.error);
      if (r.origen === 'nuevo') setGuia(true);
      setListo(true);
    });
    import('konva/lib/Core').catch(() => {}); // precarga para el lienzo editable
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
        <button type="button" class="lab-chip" onClick={() => setGuia(true)}>Pliego {nombreLargo(diseno.value.formato)} cm</button>
      </div>
      {error && <p class="lab-error lab-aviso" role="alert">{error} <button type="button" class="lab-texto-boton" onClick={() => setError(undefined)}>Cerrar</button></p>}
      {avisoGuardado.value && <p class="lab-aviso" role="status">Tu navegador no deja guardar: no cierres la pestaña hasta pedir.</p>}
      <Vista />
      {p && (
        <section class="lab-panel" aria-labelledby="panel-titulo">
          <div class="lab-hoja-cabeza">
            <h2 id="panel-titulo">{TITULOS[p]}</h2>
            <button type="button" class="lab-texto-boton" onClick={() => (panel.value = null)}>Listo</button>
          </div>
          {p === 'foto' && <PanelFoto />}
          {p === 'hoja' && <button type="button" class="lab-boton" onClick={() => setGuia(true)}>¿Qué vas a envolver?</button>}
        </section>
      )}
      <BarraHerramientas />
      {guia && <GuiaTamano onCerrar={() => setGuia(false)} />}
    </div>
  );
}
