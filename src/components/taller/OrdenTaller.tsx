// "El orden del Taller": hoja inferior con los 6 sub-pasos (hecho / ahora / pendiente). Tocar uno salta ahí.
import { useEffect, useRef } from 'preact/hooks';
import { SUBPASOS, type SubPaso } from './flujo.ts';

export const NOMBRE_SUB: Record<SubPaso, string> = {
  fondo: 'Fondo', frase: 'Frase', stickers: 'Stickers', foto: 'Foto (opcional)', patron: 'Patrón y tamaño', envuelto: '¡Míralo envuelto!',
};

export default function OrdenTaller({ actual, onIr, onCerrar }: { actual: SubPaso; onIr: (s: SubPaso) => void; onCerrar: () => void }) {
  const titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    titulo.current?.focus();
    const fondo = document.querySelector<HTMLElement>('.t-cuerpo');
    fondo?.setAttribute('inert', '');
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') onCerrar(); };
    addEventListener('keydown', tecla);
    return () => { fondo?.removeAttribute('inert'); removeEventListener('keydown', tecla); };
  }, []);
  const i = SUBPASOS.indexOf(actual);
  return (
    <>
      <div class="t-velo" onClick={onCerrar} />
      <div class="t-hoja" role="dialog" aria-modal="true" aria-labelledby="orden-titulo">
        <div class="t-hoja-cabeza">
          <h2 id="orden-titulo" ref={titulo} tabIndex={-1}>El orden del Taller</h2>
          <button type="button" class="boton boton--secundario t-chico" onClick={onCerrar}>Cerrar</button>
        </div>
        <ol class="t-orden" role="list">
          {SUBPASOS.map((s, n) => {
            const estado = n < i ? 'hecho' : n === i ? 'ahora' : 'pendiente';
            return (
              <li key={s}>
                <button type="button" class={`t-orden-item t-orden-item--${estado}`} aria-current={estado === 'ahora' ? 'step' : undefined} onClick={() => onIr(s)}>
                  <span class="t-orden-num">{estado === 'hecho' ? '✓' : n + 1}</span>
                  <span>{NOMBRE_SUB[s]}</span>
                  <small>{estado === 'hecho' ? 'Hecho' : estado === 'ahora' ? 'Ahora' : 'Pendiente'}</small>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </>
  );
}
