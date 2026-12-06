// Paso 1: ¿para qué ocasión es? (y rubro, si aplica) → ¿qué vas a envolver? → recomendación de tamaño.
import { useState } from 'preact/hooks';
import { GRUPOS, OCASIONES, ocasionPorSlug, type Grupo } from '../../data/ocasiones.ts';
import { OBJETOS, papelNecesario, recomendarLargo, type Caja, type Recomendacion } from '../../lib/diseno/tamanos.ts';
import { PRESETS, ROLLO_CM, nombreLargo } from '../../lib/diseno/medidas.ts';
import { aplicar, objeto as objetoLab } from '../lab/estado.ts';
import type { EstadoTaller } from './flujo.ts';

const RUBRO: Record<string, string> = { enfermeria: 'Enfermería', medicina: 'Medicina', ingenieria: 'Ingeniería', construccion: 'Construcción', secretaria: 'Secretariado' };
const largoDe = (r: Recomendacion) => (r.producto === 'kit' ? 70 : r.largo_cm);
export const nombreRec = (r: Recomendacion) =>
  r.producto === 'kit' ? 'kit de 2 pliegos' : r.largo_cm in PRESETS ? (PRESETS as Record<number, string>)[r.largo_cm].replace('Pliego', 'pliego') : `pliego a medida ${nombreLargo(r.largo_cm)}`;

export function textoPaso1(e: EstadoTaller, caja: Caja | null): string {
  if (!e.ocasion) return '¡Bienvenido al Taller, mijo! Primero lo primero: ¿para qué ocasión es?';
  if (!caja) return '¿Y qué vas a envolver?';
  return `Te recomiendo el ${nombreRec(recomendarLargo(caja))}: alcanza con holgura.`;
}

function Pliego({ caja, largo }: { caja: Caja; largo: number }) {
  const p = papelNecesario(caja);
  const ancho = Math.min(p.a, p.b), alto = Math.max(p.a, p.b);
  const f = 120 / Math.max(largo, ROLLO_CM);
  return (
    <svg viewBox={`0 0 ${ROLLO_CM * f + 8} ${largo * f + 8}`} width={ROLLO_CM * f + 8} height={largo * f + 8} role="img"
      aria-label={`El papel que necesitas (${Math.ceil(ancho)}×${Math.ceil(alto)} cm) sobre el pliego 61×${largo}`}>
      <rect x="4" y="4" width={ROLLO_CM * f} height={largo * f} rx="4" fill="#FFFFFF" stroke="#1d1230" stroke-width="3" />
      <rect x="4" y="4" width={Math.min(ancho, ROLLO_CM) * f} height={Math.min(alto, largo) * f} rx="4" fill="#FFE14D" stroke="#1d1230" stroke-width="2" stroke-dasharray="5 4" />
    </svg>
  );
}

export default function Paso1Ocasion({ e, caja, onCambio, onCaja, onDespues }:
  { e: EstadoTaller; caja: Caja | null; onCambio: (e: EstadoTaller) => void; onCaja: (c: Caja | null) => void; onDespues: () => void }) {
  const o = e.ocasion ? ocasionPorSlug(e.ocasion) : undefined;
  const [grupo, setGrupo] = useState<Grupo>(o?.grupo ?? 'hitos');
  const [medidas, setMedidas] = useState(false);
  const [m, setM] = useState({ largo: '', ancho: '', alto: '' });

  const elegirCaja = (id: string, c: Caja) => {
    onCaja(c);
    const r = recomendarLargo(c);
    aplicar((d) => ({ ...d, formato: largoDe(r) }));
    objetoLab.value = id === 'medidas' ? null : id;
    onCambio({ ...e, objeto: id });
  };

  return (
    <div class="t-paso1">
      <h2 class="t-titulo">¿Para qué ocasión es?</h2>
      <div class="t-pestanas" role="tablist" aria-label="Grupos de ocasiones">
        {GRUPOS.map((g) => (
          <button key={g.id} type="button" role="tab" class="chip" aria-selected={grupo === g.id} aria-pressed={grupo === g.id} onClick={() => setGrupo(g.id)}>{g.nombre}</button>
        ))}
      </div>
      <div class="chips" role="group" aria-label="Ocasiones">
        {OCASIONES.filter((x) => x.grupo === grupo).map((x) => (
          <button key={x.slug} type="button" class="chip" disabled={x.estado !== 'lista'} aria-pressed={e.ocasion === x.slug}
            onClick={() => onCambio({ ...e, ocasion: x.slug, rubro: undefined })}>
            {x.nombre}{x.estado !== 'lista' && <small class="t-pronto">Pronto</small>}
          </button>
        ))}
      </div>
      {o?.rubros && (
        <>
          <h3 class="t-subtitulo">¿Qué rubro?</h3>
          <div class="chips" role="group" aria-label="Rubro">
            {o.rubros.map((r) => <button key={r} type="button" class="chip" aria-pressed={e.rubro === r} onClick={() => onCambio({ ...e, rubro: r })}>{RUBRO[r] ?? r}</button>)}
          </div>
        </>
      )}
      {o && (
        <section class="t-objetos" aria-labelledby="t-objetos-titulo">
          <h2 id="t-objetos-titulo" class="t-titulo">¿Qué vas a envolver?</h2>
          {medidas ? (
            <form class="t-medidas" onSubmit={(ev) => { ev.preventDefault(); const n = (k: keyof typeof m) => Math.max(0, Number(m[k]) || 0); elegirCaja('medidas', { largo: n('largo'), ancho: n('ancho'), alto: n('alto') }); setMedidas(false); }}>
              {(['largo', 'ancho', 'alto'] as const).map((k) => (
                <label key={k}>{k[0].toUpperCase() + k.slice(1)} (cm)
                  <input type="number" inputMode="decimal" min="1" max="300" required value={m[k]} onInput={(ev) => setM({ ...m, [k]: (ev.target as HTMLInputElement).value })} />
                </label>
              ))}
              <button type="submit" class="boton boton--primario">Calcular</button>
              <button type="button" class="boton boton--secundario" onClick={() => setMedidas(false)}>Volver</button>
            </form>
          ) : (
            <>
              <ul class="t-grilla-objetos" role="list">
                {OBJETOS.map((x) => (
                  <li key={x.id}><button type="button" class="chip t-objeto" aria-pressed={e.objeto === x.id} onClick={() => elegirCaja(x.id, x.caja)}>{x.nombre}</button></li>
                ))}
              </ul>
              <div class="t-fila">
                <button type="button" class="boton boton--secundario t-chico" onClick={() => setMedidas(true)}>Tengo las medidas</button>
                <button type="button" class="t-enlace" onClick={() => { aplicar((d) => ({ ...d, formato: 70 })); objetoLab.value = null; onCaja(null); onDespues(); }}>Elegir después (61×70)</button>
              </div>
            </>
          )}
          {caja && e.objeto && (
            <div class="t-recomendacion">
              <Pliego caja={caja} largo={largoDe(recomendarLargo(caja))} />
              <p>{recomendarLargo(caja).producto === 'kit' ? 'Es grande: van 2 pliegos (kit). Lo diseñas una vez y se repite en los dos.' : `Usaremos el ${nombreRec(recomendarLargo(caja))}. Lo puedes cambiar después, en "Patrón y tamaño".`}</p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
