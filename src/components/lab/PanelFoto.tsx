// Subir foto (galería o cámara), máscara, zoom/encuadre y aviso amable si la resolución no alcanza.
import { useState } from 'preact/hooks';
import { aplicar, diseno, seleccion } from './estado.ts';
import { agregarFoto, recursos } from './recursos.ts';
import { prepararFoto, guardarFoto, nivelDpi, ErrorFoto } from '../../lib/foto.ts';
import { dpiEfectivo } from '../../lib/diseno/medidas.ts';
import { nuevoId } from '../../lib/diseno/almacen.ts';
import type { CapaFoto } from '../../lib/diseno/esquema.ts';

const MASCARAS: { id: CapaFoto['mascara']; nombre: string }[] = [
  { id: 'circulo', nombre: 'Círculo' }, { id: 'corazon', nombre: 'Corazón' }, { id: 'estrella', nombre: 'Estrella' },
  { id: 'redondeada', nombre: 'Redondeada' }, { id: 'ninguna', nombre: 'Sin recorte' },
];

/** La foto que se edita: la seleccionada, o la primera "tu foto" de la plantilla. */
function fotoActual(): CapaFoto | undefined {
  const capas = diseno.value.motivo.capas;
  const sel = capas.find((c) => c.id === seleccion.value && c.tipo === 'foto') as CapaFoto | undefined;
  return sel ?? (capas.find((c) => c.tipo === 'foto' && c.fotoId === 'tu-foto') as CapaFoto | undefined) ?? (capas.find((c) => c.tipo === 'foto') as CapaFoto | undefined);
}

const cambiarCapa = (id: string, f: (c: CapaFoto) => CapaFoto) =>
  aplicar((d) => ({ ...d, motivo: { ...d.motivo, capas: d.motivo.capas.map((c) => (c.id === id && c.tipo === 'foto' ? f(c) : c)) } }));

export default function PanelFoto() {
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const capa = fotoActual();

  async function subir(e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    setError(''); setCargando(true);
    try {
      const { blob } = await prepararFoto(file);
      const fotoId = 'f-' + nuevoId();
      agregarFoto(fotoId, await createImageBitmap(blob));
      void guardarFoto(fotoId, blob);
      const recorte = { x: 0, y: 0, w: 1, h: 1 };
      if (capa) cambiarCapa(capa.id, (c) => ({ ...c, fotoId, recorte }));
      else {
        const id = 'c-' + nuevoId();
        aplicar((d) => d.motivo.capas.length >= 12 ? d : ({ ...d, motivo: { ...d.motivo, capas: [...d.motivo.capas,
          { tipo: 'foto', id, x: 0, y: 0, rot: 0, escala: 1, editable: true, fotoId, mascara: 'circulo', recorte, ancho_cm: 6 }] } }));
        seleccion.value = id;
      }
    } catch (err) {
      setError(err instanceof ErrorFoto ? err.message : 'No pudimos leer esa foto, prueba con otra.');
    } finally { setCargando(false); }
  }

  const im = capa ? recursos.fotos.get(capa.fotoId) : undefined;
  const real = capa && im && capa.fotoId !== 'tu-foto';
  const dpi = real ? dpiEfectivo(im.width * capa.recorte.w, capa.ancho_cm * capa.escala * diseno.value.patron.escala) : 0;
  const zoom = capa ? 1 / capa.recorte.w : 1;

  const encuadre = (z: number, px: number, py: number) => {
    if (!capa) return;
    const t = 1 / z;
    cambiarCapa(capa.id, (c) => ({ ...c, recorte: { w: t, h: t, x: +((1 - t) * px).toFixed(4), y: +((1 - t) * py).toFixed(4) } }));
  };
  const panX = capa && capa.recorte.w < 1 ? capa.recorte.x / (1 - capa.recorte.w) : 0.5;
  const panY = capa && capa.recorte.h < 1 ? capa.recorte.y / (1 - capa.recorte.h) : 0.5;

  return (
    <div class="panel-foto">
      <label class="lab-boton lab-boton--primario subir">
        <input type="file" accept="image/*" class="sr-only" onChange={subir} disabled={cargando} />
        {cargando ? 'Preparando foto…' : capa && capa.fotoId !== 'tu-foto' ? 'Cambiar foto' : 'Subir foto'}
      </label>
      <p class="lab-ayuda">Solo fotos tuyas o con permiso. Se achican en tu teléfono y no se suben a ningún lado.</p>
      {error && <p class="lab-error" role="alert">{error}</p>}
      {real && (
        <>
          <p class={`lab-dpi lab-dpi--${nivelDpi(dpi)}`}>
            {nivelDpi(dpi) === 'ok' ? `Se imprime nítida (${Math.round(dpi)} ppp)` : `Puede verse borrosa (${Math.round(dpi)} ppp): achícala o usa una foto más grande`}
          </p>
          <fieldset class="lab-opciones">
            <legend>Forma</legend>
            {MASCARAS.map((m) => (
              <button key={m.id} type="button" aria-pressed={capa.mascara === m.id} onClick={() => cambiarCapa(capa.id, (c) => ({ ...c, mascara: m.id }))}>{m.nombre}</button>
            ))}
          </fieldset>
          <label class="lab-deslizador">Zoom
            <input type="range" min="1" max="3" step="0.05" value={zoom} onInput={(e) => encuadre(+(e.target as HTMLInputElement).value, panX, panY)} />
          </label>
          {zoom > 1.01 && (
            <>
              <label class="lab-deslizador">Mover a los lados
                <input type="range" min="0" max="1" step="0.01" value={panX} onInput={(e) => encuadre(zoom, +(e.target as HTMLInputElement).value, panY)} />
              </label>
              <label class="lab-deslizador">Mover arriba / abajo
                <input type="range" min="0" max="1" step="0.01" value={panY} onInput={(e) => encuadre(zoom, panX, +(e.target as HTMLInputElement).value)} />
              </label>
            </>
          )}
        </>
      )}
    </div>
  );
}
