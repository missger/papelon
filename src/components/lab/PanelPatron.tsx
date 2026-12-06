import { aplicar, diseno } from './estado.ts';
import type { Diseno } from '../../lib/diseno/esquema.ts';

type Patron = Diseno['patron'];
const MODOS: { id: Patron['modo']; nombre: string; puntos: [number, number][] }[] = [
  { id: 'grilla', nombre: 'Grilla', puntos: [[8, 8], [20, 8], [32, 8], [8, 20], [20, 20], [32, 20], [8, 32], [20, 32], [32, 32]] },
  { id: 'diagonal', nombre: 'Diagonal', puntos: [[8, 8], [24, 8], [16, 20], [32, 20], [8, 32], [24, 32]] },
  { id: 'disperso', nombre: 'Disperso', puntos: [[7, 9], [27, 6], [17, 17], [33, 22], [9, 28], [24, 33]] },
];
const cambiar = (p: Partial<Patron>) => aplicar((d) => ({ ...d, patron: { ...d.patron, ...p } }));

function Deslizador({ nombre, min, max, paso, valor, k }: { nombre: string; min: number; max: number; paso: number; valor: number; k: keyof Patron }) {
  return (
    <label class="lab-deslizador">{nombre}
      <input type="range" min={min} max={max} step={paso} value={valor} onInput={(e) => cambiar({ [k]: +(e.target as HTMLInputElement).value })} />
    </label>
  );
}

export default function PanelPatron() {
  const p = diseno.value.patron;
  return (
    <div class="panel-patron">
      <div class="modos" role="group" aria-label="Cómo se repite">
        {MODOS.map((m) => (
          <button key={m.id} type="button" class="modo" aria-pressed={p.modo === m.id} onClick={() => cambiar({ modo: m.id })}>
            <svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">{m.puntos.map(([x, y]) => <rect x={x - 3.5} y={y - 3.5} width="7" height="7" rx="2" fill="currentColor" />)}</svg>
            {m.nombre}
          </button>
        ))}
      </div>
      <Deslizador nombre="Separación" min={0} max={20} paso={0.5} valor={p.espaciado_cm} k="espaciado_cm" />
      <Deslizador nombre="Tamaño" min={0.2} max={3} paso={0.05} valor={p.escala} k="escala" />
      <Deslizador nombre="Giro" min={-180} max={180} paso={5} valor={p.rotacion} k="rotacion" />
      <Deslizador nombre="Giro al azar" min={0} max={180} paso={5} valor={p.rotacionAleatoria} k="rotacionAleatoria" />
      <button type="button" class="lab-boton" onClick={() => cambiar({ semilla: crypto.getRandomValues(new Uint32Array(1))[0] })}>Otra mezcla</button>
    </div>
  );
}
