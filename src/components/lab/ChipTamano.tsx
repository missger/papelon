import { aplicar, diseno } from './estado.ts';
import { PRESETS, nombreLargo } from '../../lib/diseno/medidas.ts';

/** Chip fijo arriba: muestra el tamaño y abre la guía. */
export function ChipTamano({ onAbrir }: { onAbrir: () => void }) {
  const t = nombreLargo(diseno.value.formato);
  return <button type="button" class="lab-chip" onClick={onAbrir} aria-label={`Tamaño: ${t} cm. Cambiar`}>{t}</button>;
}

/** Panel "Tamaño": los dos pliegos estándar o a medida (105–150 cm). */
export default function PanelTamano({ onGuia }: { onGuia: () => void }) {
  const f = diseno.value.formato;
  const aMedida = f !== 70 && f !== 100;
  const poner = (formato: number) => aplicar((d) => ({ ...d, formato }));
  return (
    <div class="panel-tamano">
      <div class="chips" role="group" aria-label="Tamaño del pliego">
        {[70, 100].map((l) => <button key={l} type="button" class="chip" aria-pressed={f === l} onClick={() => poner(l)}>{(PRESETS as Record<number, string>)[l]}</button>)}
        <button type="button" class="chip" aria-pressed={aMedida} onClick={() => poner(aMedida ? f : 120)}>A medida</button>
      </div>
      {aMedida && (
        <label class="lab-deslizador">Largo: 61×{f} cm
          <input type="range" min="105" max="150" step="5" value={Math.max(105, f)} onInput={(e) => poner(+(e.target as HTMLInputElement).value)} />
        </label>
      )}
      <button type="button" class="lab-boton" onClick={onGuia}>¿Qué vas a envolver? Te ayudamos</button>
    </div>
  );
}
