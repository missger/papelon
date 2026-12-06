import { agregarCapa, capaSeleccionada, lleno, quitarCapa } from './capas.ts';
import { stickersDe } from '../../data/stickers.ts';
import { diseno } from './estado.ts';
import { ruta } from '../../lib/ruta.ts';
import type { CapaSticker } from '../../lib/diseno/esquema.ts';

export default function PanelSticker({ rubro }: { rubro?: string } = {}) {
  const sel = capaSeleccionada();
  // Solo los stickers de la ocasión del diseño: nunca se cruzan audiencias (tests/ocasiones.test.ts)
  const lista = stickersDe(diseno.value.ocasion, rubro);
  return (
    <div class="panel-sticker">
      {lleno() && <p class="lab-ayuda">Llegaste a 12 elementos: quita uno para agregar otro.</p>}
      <ul class="grilla-stickers" role="list">
        {lista.map((s) => (
          <li key={s.id}>
            <button type="button" class="sticker" disabled={lleno()} aria-label={`Agregar ${s.nombre}`}
              onClick={() => agregarCapa({ tipo: 'sticker', stickerId: s.id, ancho_cm: 4 } as CapaSticker)}>
              <img src={ruta('/' + s.archivo)} alt="" width="56" height="56" loading="lazy" decoding="async" />
            </button>
          </li>
        ))}
      </ul>
      {sel?.tipo === 'sticker' && <button type="button" class="lab-boton lab-boton--peligro" onClick={() => quitarCapa(sel.id)}>Quitar sticker seleccionado</button>}
    </div>
  );
}
