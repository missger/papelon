import { aplicar, diseno } from './estado.ts';
import { Muestras, FONDOS_PASTEL, FONDOS_VIVOS } from './colores.tsx';
import type { Fondo } from '../../lib/diseno/esquema.ts';

const TODOS = [...FONDOS_VIVOS, ...FONDOS_PASTEL];
const TRAMAS: { id: Extract<Fondo, { tipo: 'trama' }>['trama']; nombre: string }[] = [
  { id: 'rayas', nombre: 'Rayas' }, { id: 'lunares', nombre: 'Lunares' }, { id: 'cuadrille', nombre: 'Cuadrillé' }, { id: 'nieve', nombre: 'Nieve' }, { id: 'zigzag', nombre: 'Zigzag' },
];
const poner = (fondo: Fondo) => aplicar((d) => ({ ...d, fondo }));

export default function PanelFondo() {
  const f = diseno.value.fondo;
  const c1 = f.tipo === 'color' || f.tipo === 'trama' ? f.color : f.tipo === 'degradado' ? f.de : '#FFE4E1';
  const c2 = f.tipo === 'trama' ? f.color2 : f.tipo === 'degradado' ? f.a : '#FFFCF9';
  return (
    <div class="panel-fondo">
      <div class="chips" role="group" aria-label="Tipo de fondo">
        <button type="button" class="chip" aria-pressed={f.tipo === 'ninguno'} onClick={() => poner({ tipo: 'ninguno' })}>Blanco (más barato)</button>
        <button type="button" class="chip" aria-pressed={f.tipo === 'color'} onClick={() => poner({ tipo: 'color', color: c1 })}>Color</button>
        <button type="button" class="chip" aria-pressed={f.tipo === 'degradado'} onClick={() => poner({ tipo: 'degradado', de: c1, a: c2, angulo: 135 })}>Degradado</button>
        <button type="button" class="chip" aria-pressed={f.tipo === 'trama'} onClick={() => poner({ tipo: 'trama', trama: 'lunares', color: c1, color2: c2, escala_cm: 2 })}>Trama</button>
      </div>
      {f.tipo === 'color' && <Muestras colores={TODOS} valor={f.color} etiqueta="Color de fondo" onElegir={(color) => poner({ tipo: 'color', color })} />}
      {f.tipo === 'degradado' && (
        <>
          <p class="lab-etiqueta">Desde</p><Muestras colores={TODOS} valor={f.de} etiqueta="Color inicial" onElegir={(de) => poner({ ...f, de })} />
          <p class="lab-etiqueta">Hasta</p><Muestras colores={TODOS} valor={f.a} etiqueta="Color final" onElegir={(a) => poner({ ...f, a })} />
        </>
      )}
      {f.tipo === 'trama' && (
        <>
          <div class="chips" role="group" aria-label="Trama">
            {TRAMAS.map((t) => <button key={t.id} type="button" class="chip" aria-pressed={f.trama === t.id} onClick={() => poner({ ...f, trama: t.id })}>{t.nombre}</button>)}
          </div>
          <p class="lab-etiqueta">Fondo</p><Muestras colores={TODOS} valor={f.color} etiqueta="Color de fondo" onElegir={(color) => poner({ ...f, color })} />
          <p class="lab-etiqueta">Dibujo</p><Muestras colores={TODOS} valor={f.color2} etiqueta="Color del dibujo" onElegir={(color2) => poner({ ...f, color2 })} />
          <label class="lab-deslizador">Tamaño de la trama
            <input type="range" min="0.5" max="10" step="0.5" value={f.escala_cm} onInput={(e) => poner({ ...f, escala_cm: +(e.target as HTMLInputElement).value })} />
          </label>
        </>
      )}
      {f.tipo !== 'ninguno' && <p class="lab-ayuda">El fondo con color usa más tinta, por eso cuesta más.</p>}
    </div>
  );
}
