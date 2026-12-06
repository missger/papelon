// Paso 3: edición guiada en 6 sub-pasos. Arriba el lienzo (o el pliego, o el regalo envuelto), abajo el panel del sub-paso.
import Lienzo from '../lab/Lienzo.tsx';
import VistaHoja from '../lab/VistaHoja.tsx';
import Mockup from '../lab/Mockup.tsx';
import PrecioVivo from '../lab/PrecioVivo.tsx';
import PanelFondo from '../lab/PanelFondo.tsx';
import PanelTexto from '../lab/PanelTexto.tsx';
import PanelSticker from '../lab/PanelSticker.tsx';
import PanelFoto from '../lab/PanelFoto.tsx';
import PanelPatron from '../lab/PanelPatron.tsx';
import PanelTamano from '../lab/ChipTamano.tsx';
import Ayuda from './Ayuda.tsx';
import { NOMBRE_SUB } from './OrdenTaller.tsx';
import { SUBPASOS, type EstadoTaller } from './flujo.ts';
import { diseno } from '../lab/estado.ts';

export default function Paso3Edicion({ e, onOrden, onPedir, onAyudaVista, onGuia }:
  { e: EstadoTaller; onOrden: () => void; onPedir: () => void; onAyudaVista: () => void; onGuia: () => void }) {
  const s = e.sub;
  const ayuda = !e.ayudaVista && (s === 'frase' || s === 'stickers') && diseno.value.motivo.capas.length > 0;
  return (
    <div class="t-paso3" data-sub={s}>
      <div class="t-lienzo">
        {s === 'envuelto' ? <Mockup /> : s === 'patron' ? <VistaHoja /> : <Lienzo />}
        {ayuda && <Ayuda onCerrar={onAyudaVista} />}
      </div>
      <PrecioVivo onPedir={onPedir} />
      <button type="button" class="t-progreso" onClick={onOrden} aria-haspopup="dialog">
        <span>Paso {SUBPASOS.indexOf(s) + 1} de 6 · <b>{NOMBRE_SUB[s]}</b></span>
        <span class="t-progreso-barra" aria-hidden="true"><i style={{ width: `${((SUBPASOS.indexOf(s) + 1) / 6) * 100}%` }} /></span>
      </button>
      {s !== 'envuelto' && (
        <section class="t-panel" aria-label={NOMBRE_SUB[s]}>
          {s === 'fondo' && <PanelFondo />}
          {s === 'frase' && <PanelTexto rubro={e.rubro} />}
          {s === 'stickers' && <PanelSticker rubro={e.rubro} />}
          {s === 'foto' && <PanelFoto />}
          {s === 'patron' && <><PanelPatron /><PanelTamano onGuia={onGuia} /></>}
        </section>
      )}
    </div>
  );
}
