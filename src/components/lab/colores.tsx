// Tintas del laboratorio: 8 colores de texto/sticker y fondos (vivos y pastel). Pastel = luminancia ≥ 0,75 (tramo.ts).
export const TINTAS = ['#0E0A07', '#FFFFFF', '#C3006A', '#E6007E', '#006496', '#00A0E3', '#1F7A3A', '#FFE100'] as const;
export const FONDOS_VIVOS = ['#C3006A', '#006496', '#1F7A3A', '#0E0A07', '#E8442E', '#FFE100'] as const;
export const FONDOS_PASTEL = ['#FFE4E1', '#E3F2FD', '#E8F5E9', '#FFF8D6', '#F3E5F5', '#FFFCF9'] as const;
export const nombreColor: Record<string, string> = {
  '#0E0A07': 'negro', '#FFFFFF': 'blanco', '#C3006A': 'magenta', '#E6007E': 'fucsia', '#006496': 'azul', '#00A0E3': 'cian',
  '#1F7A3A': 'verde', '#FFE100': 'amarillo', '#E8442E': 'rojo', '#FFE4E1': 'rosado pastel', '#E3F2FD': 'celeste pastel',
  '#E8F5E9': 'verde pastel', '#FFF8D6': 'crema', '#F3E5F5': 'lila pastel', '#FFFCF9': 'marfil',
};

export function Muestras({ colores, valor, onElegir, etiqueta }: { colores: readonly string[]; valor: string; onElegir: (c: string) => void; etiqueta: string }) {
  return (
    <div class="muestras" role="group" aria-label={etiqueta}>
      {colores.map((c) => (
        <button key={c} type="button" class="muestra" style={{ background: c }} aria-pressed={valor.toUpperCase() === c} aria-label={nombreColor[c] ?? c} onClick={() => onElegir(c)} />
      ))}
    </div>
  );
}
