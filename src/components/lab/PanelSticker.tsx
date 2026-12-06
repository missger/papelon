import { useState } from 'preact/hooks';
import { agregarCapa, capaSeleccionada, lleno, quitarCapa } from './capas.ts';
import { STICKERS, type Subtema } from '../../data/stickers.ts';
import { ruta } from '../../lib/ruta.ts';
import type { CapaSticker } from '../../lib/diseno/esquema.ts';

const FILTROS: { id: Subtema | 'todos'; nombre: string }[] = [
  { id: 'todos', nombre: 'Todos' }, { id: 'familia', nombre: 'Familia' }, { id: 'oficina', nombre: 'Oficina' }, { id: 'ninos', nombre: 'Niños' },
];

export default function PanelSticker() {
  const [filtro, setFiltro] = useState<Subtema | 'todos'>('todos');
  const sel = capaSeleccionada();
  const lista = STICKERS.filter((s) => filtro === 'todos' || s.subtemas.includes(filtro));
  return (
    <div class="panel-sticker">
      <div class="chips" role="group" aria-label="Filtrar stickers">
        {FILTROS.map((f) => <button key={f.id} type="button" class="chip" aria-pressed={filtro === f.id} onClick={() => setFiltro(f.id)}>{f.nombre}</button>)}
      </div>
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
