import { panel, type Panel } from './estado.ts';

const HERRAMIENTAS: { id: Exclude<Panel, null>; nombre: string; d: string }[] = [
  { id: 'foto', nombre: 'Foto', d: 'M4 7.5h3l1.5-2h7l1.5 2h3v11H4zM12 16a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z' },
  { id: 'texto', nombre: 'Texto', d: 'M5 6.5V5h14v1.5M12 5v14M9 19h6' },
  { id: 'sticker', nombre: 'Stickers', d: 'M19 12.5V5H5v14h7.5M19 12.5 12.5 19M19 12.5h-4.5a2 2 0 0 0-2 2V19M9 10h.01M15 10h.01M9 14.5c1 .8 2 1 3 1' },
  { id: 'fondo', nombre: 'Fondo', d: 'M4 4h16v16H4zM4 14l5-5 11 11M14 8h.01' },
  { id: 'patron', nombre: 'Patrón', d: 'M5 5h4v4H5zM15 5h4v4h-4zM10 10h4v4h-4zM5 15h4v4H5zM15 15h4v4h-4z' },
  { id: 'hoja', nombre: 'Tamaño', d: 'M6 3.5h12v17H6zM9 7.5h6M9 11h6M9 14.5h4' },
];

export default function BarraHerramientas() {
  return (
    <nav class="lab-herramientas" aria-label="Herramientas">
      {HERRAMIENTAS.map((h) => (
        <button key={h.id} type="button" aria-pressed={panel.value === h.id} onClick={() => (panel.value = panel.value === h.id ? null : h.id)}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={h.d} /></svg>
          <span>{h.nombre}</span>
        </button>
      ))}
    </nav>
  );
}
