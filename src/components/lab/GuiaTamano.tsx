// "¿Qué vas a envolver?": un toque y te decimos qué pliego alcanza. Se puede saltar (queda 61×70).
import { useState } from 'preact/hooks';
import { OBJETOS, papelNecesario, recomendarLargo, type Caja, type Recomendacion } from '../../lib/diseno/tamanos.ts';
import { PRESETS, ROLLO_CM, nombreLargo } from '../../lib/diseno/medidas.ts';
import { aplicar, objeto } from './estado.ts';

const nombreRec = (r: Recomendacion) =>
  r.producto === 'kit' ? 'Kit de 2 pliegos' : (PRESETS as Record<number, string>)[r.largo_cm] ?? `A medida ${nombreLargo(r.largo_cm)}`;

function MiniCaja({ c }: { c: Caja }) {
  const m = Math.max(c.largo, c.ancho, c.alto) || 1, f = 26 / m;
  const w = c.largo * f, d = c.ancho * f * 0.5, h = c.alto * f;
  const x = 4, y = 4 + d;
  return (
    <svg viewBox="0 0 44 44" width="44" height="44" aria-hidden="true">
      <path d={`M${x} ${y}h${w}v${h}h-${w}z`} fill="#FFFCF9" stroke="currentColor" stroke-width="1.5" />
      <path d={`M${x} ${y}l${d} -${d}h${w}l-${d} ${d}z`} fill="#FFD7EC" stroke="currentColor" stroke-width="1.5" />
      <path d={`M${x + w} ${y}l${d} -${d}v${h}l-${d} ${d}z`} fill="#F2E3D2" stroke="currentColor" stroke-width="1.5" />
    </svg>
  );
}

function Pliego({ caja, largo }: { caja: Caja; largo: number }) {
  const p = papelNecesario(caja);
  const ancho = Math.min(p.a, p.b), alto = Math.max(p.a, p.b);
  const f = 150 / Math.max(largo, ROLLO_CM);
  return (
    <svg viewBox={`0 0 ${ROLLO_CM * f + 8} ${largo * f + 8}`} width={ROLLO_CM * f + 8} height={largo * f + 8} role="img"
      aria-label={`El papel que necesitas (${Math.ceil(ancho)}×${Math.ceil(alto)} cm) sobre el pliego 61×${largo}`}>
      <rect x="4" y="4" width={ROLLO_CM * f} height={largo * f} fill="#FFFCF9" stroke="#0E0A07" stroke-width="1.5" />
      <rect x="4" y="4" width={Math.min(ancho, ROLLO_CM) * f} height={Math.min(alto, largo) * f} fill="#FFD7EC" stroke="#C3006A" stroke-width="1.5" stroke-dasharray="4 3" />
    </svg>
  );
}

export default function GuiaTamano({ onCerrar }: { onCerrar: () => void }) {
  const [elegido, setElegido] = useState<{ id: string; nombre: string; caja: Caja } | null>(null);
  const [medidas, setMedidas] = useState(false);
  const [m, setM] = useState({ largo: '', ancho: '', alto: '' });

  const usar = (r: Recomendacion) => {
    const largo = r.producto === 'kit' ? 70 : r.largo_cm;
    aplicar((d) => ({ ...d, formato: largo }));
    objeto.value = elegido?.id ?? null;
    onCerrar();
  };

  let cuerpo;
  if (elegido) {
    const r = recomendarLargo(elegido.caja);
    cuerpo = (
      <div class="guia-resultado">
        {r.producto === 'kit'
          ? <p class="guia-frase">Es grande: van <b>2 pliegos (kit)</b>. Igual lo diseñas una vez y se repite en los dos.</p>
          : <p class="guia-frase">Te recomendamos <b>{nombreRec(r)}</b>: alcanza con holgura.</p>}
        {r.producto !== 'kit' && <Pliego caja={elegido.caja} largo={r.largo_cm} />}
        <button type="button" class="lab-boton lab-boton--primario" onClick={() => usar(r)}>Usar {nombreRec(r)}</button>
        <button type="button" class="lab-boton" onClick={() => setElegido(null)}>Elegir otra cosa</button>
      </div>
    );
  } else if (medidas) {
    const n = (k: keyof typeof m) => Math.max(0, Number(m[k]) || 0);
    cuerpo = (
      <form class="guia-medidas" onSubmit={(e) => { e.preventDefault(); setElegido({ id: 'medidas', nombre: 'Tu regalo', caja: { largo: n('largo'), ancho: n('ancho'), alto: n('alto') } }); }}>
        {(['largo', 'ancho', 'alto'] as const).map((k) => (
          <label key={k}>{k[0].toUpperCase() + k.slice(1)} (cm)
            <input type="number" inputMode="decimal" min="0" max="300" required value={m[k]} onInput={(e) => setM({ ...m, [k]: (e.target as HTMLInputElement).value })} />
          </label>
        ))}
        <button type="submit" class="lab-boton lab-boton--primario">Calcular</button>
        <button type="button" class="lab-boton" onClick={() => setMedidas(false)}>Volver</button>
      </form>
    );
  } else {
    cuerpo = (
      <>
        <ul class="guia-objetos" role="list">
          {OBJETOS.map((o) => (
            <li key={o.id}><button type="button" class="guia-objeto" onClick={() => setElegido(o)}>
              <MiniCaja c={o.caja} /><span>{o.nombre}</span>
            </button></li>
          ))}
        </ul>
        <button type="button" class="lab-boton" onClick={() => setMedidas(true)}>Tengo las medidas</button>
      </>
    );
  }

  return (
    <div class="lab-hoja-inferior" role="dialog" aria-modal="true" aria-labelledby="guia-titulo">
      <div class="lab-hoja-cabeza">
        <h2 id="guia-titulo">¿Qué vas a envolver?</h2>
        <button type="button" class="lab-texto-boton" onClick={onCerrar}>Saltar</button>
      </div>
      {cuerpo}
    </div>
  );
}
