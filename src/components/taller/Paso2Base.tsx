// Paso 2: "Lo hago yo desde cero" o uno de los diseños base de la ocasión, con filtros derivados del diseño.
import { useState } from 'preact/hooks';
import { plantillasDe, etiquetas, previewDe, type Plantilla } from '../../data/plantillas/index.ts';
import { ruta } from '../../lib/ruta.ts';
import type { OcasionSlug } from '../../data/ocasiones.ts';

type Filtro = 'conFoto' | 'conNombre' | 'fondoBlanco';
const FILTROS: { id: Filtro; nombre: string }[] = [{ id: 'conFoto', nombre: 'Con foto' }, { id: 'conNombre', nombre: 'Con nombre' }, { id: 'fondoBlanco', nombre: 'Fondo blanco' }];
const PARA = { familia: 'Familia', pega: 'La pega', ninos: 'Niños' } as const;

export default function Paso2Base({ ocasion, onBase, onCero }: { ocasion: OcasionSlug; onBase: (p: Plantilla) => void; onCero: () => void }) {
  const [filtros, setFiltros] = useState<Filtro[]>([]);
  const [para, setPara] = useState<keyof typeof PARA | null>(null);
  const todas = plantillasDe(ocasion);
  const mixtas = [...new Set(todas.map((p) => p.para).filter(Boolean))] as (keyof typeof PARA)[];
  const lista = todas.filter((p) => filtros.every((f) => etiquetas(p)[f]) && (!para || p.para === para));
  const alternar = (f: Filtro) => setFiltros(filtros.includes(f) ? filtros.filter((x) => x !== f) : [...filtros, f]);

  return (
    <div class="t-paso2">
      <button type="button" class="t-cero tarjeta" onClick={onCero}>
        <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true"><rect x="6" y="6" width="36" height="36" rx="6" fill="#FFFFFF" stroke="#1d1230" stroke-width="3" stroke-dasharray="6 5" /><path d="M24 16v16M16 24h16" stroke="#7A3FD1" stroke-width="4" stroke-linecap="round" /></svg>
        <span><b>Lo hago yo desde cero</b><small>Papel en blanco, tú mandas.</small></span>
      </button>
      <div class="chips" role="group" aria-label="Filtrar diseños">
        {FILTROS.map((f) => <button key={f.id} type="button" class="chip" aria-pressed={filtros.includes(f.id)} onClick={() => alternar(f.id)}>{f.nombre}</button>)}
        {mixtas.length > 1 && mixtas.map((x) => <button key={x} type="button" class="chip" aria-pressed={para === x} onClick={() => setPara(para === x ? null : x)}>Para: {PARA[x]}</button>)}
      </div>
      {lista.length === 0 && <p class="t-vacio">Ningún diseño cumple todo eso. Quita un filtro o parte desde cero.</p>}
      <ul class="t-bases" role="list">
        {lista.map((p) => {
          const img = previewDe(p.id);
          return (
            <li key={p.id}>
              <button type="button" class="t-base tarjeta" onClick={() => onBase(p)}>
                <picture>
                  <source srcset={ruta(img.avif)} type="image/avif" />
                  <img src={ruta(img.webp)} width={img.w} height={img.h} alt="" loading="lazy" decoding="async" />
                </picture>
                <b>{p.nombre}</b>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
