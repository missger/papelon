import { useEffect } from 'preact/hooks';
import { diseno } from './estado.ts';
import { agregarCapa, cambiarCapa, capaSeleccionada, lleno, quitarCapa } from './capas.ts';
import { asegurarRecursos } from './recursos.ts';
import { Muestras, TINTAS } from './colores.tsx';
import { FUENTES } from '../../lib/diseno/fuentes.ts';
import { frasesDe } from '../../data/frases.ts';
import type { CapaTexto } from '../../lib/diseno/esquema.ts';

const EMOJI = /\p{Extended_Pictographic}/u;

export default function PanelTexto({ rubro }: { rubro?: string } = {}) {
  const sel = capaSeleccionada();
  // Sin selección: el primer texto editable de la plantilla (p. ej. "Nombre del festejado")
  const capa = sel?.tipo === 'texto' ? sel : (diseno.value.motivo.capas.find((c) => c.tipo === 'texto' && c.editable && c.etiquetaCampo) as CapaTexto | undefined);
  // Carga las 6 fuentes para que los chips se vean con su propia letra
  useEffect(() => { asegurarRecursos({ ...diseno.value, motivo: { ...diseno.value.motivo, capas: FUENTES.map((f, i) => ({ tipo: 'texto', id: 'f' + i, x: 0, y: 0, rot: 0, escala: 1, editable: false, texto: 'a', fuente: f.id, tamano_pt: 10, color: '#000000' })) } }); }, []);

  const nuevo = (texto = 'Tu texto', campo?: string) => agregarCapa({ tipo: 'texto', texto, fuente: 'fredoka', tamano_pt: 48, color: '#1d1230', contorno: { color: '#FFFFFF', ancho_pt: 3 }, ...(campo ? { etiquetaCampo: campo } : {}) } as CapaTexto);
  const cambiar = (f: (c: CapaTexto) => CapaTexto) => capa && cambiarCapa<CapaTexto>(capa.id, f);

  if (!capa) return (
    <div class="panel-texto">
      <button type="button" class="lab-boton lab-boton--primario" onClick={() => nuevo()} disabled={lleno()}>Agregar texto</button>
      {lleno() && <p class="lab-ayuda">Llegaste a 12 elementos: quita uno para agregar otro.</p>}
      <p class="lab-etiqueta">O parte con una frase</p>
      <div class="chips">{frasesDe(diseno.value.ocasion, rubro).map((f) => <button key={f.texto} type="button" class="chip" onClick={() => nuevo(f.texto, f.campo)} disabled={lleno()}>{f.texto}</button>)}</div>
    </div>
  );

  return (
    <div class="panel-texto">
      <label class="lab-campo">
        <span>{capa.etiquetaCampo ?? 'Texto'} <span class="contador">{[...capa.texto].length}/40</span></span>
        <input type="text" maxLength={40} value={capa.texto} enterKeyHint="done"
          onInput={(e) => { const v = (e.target as HTMLInputElement).value; if (v.trim()) cambiar((c) => ({ ...c, texto: v })); }} />
      </label>
      {EMOJI.test(capa.texto) && <p class="lab-ayuda lab-ayuda--aviso">Los emoji pueden imprimirse distinto a como los ves en tu teléfono.</p>}
      <p class="lab-etiqueta">Letra</p>
      <div class="chips">
        {FUENTES.map((f) => (
          <button key={f.id} type="button" class="chip" style={{ fontFamily: `"${f.familia}"` }} aria-pressed={capa.fuente === f.id} onClick={() => cambiar((c) => ({ ...c, fuente: f.id }))}>{f.nombre}</button>
        ))}
      </div>
      <p class="lab-etiqueta">Color</p>
      <Muestras colores={TINTAS} valor={capa.color} etiqueta="Color del texto" onElegir={(color) => cambiar((c) => ({ ...c, color }))} />
      <label class="lab-interruptor">
        <input type="checkbox" checked={!!capa.contorno && capa.contorno.ancho_pt > 0}
          onChange={(e) => cambiar((c) => ({ ...c, contorno: (e.target as HTMLInputElement).checked ? { color: c.color === '#FFFFFF' ? '#1d1230' : '#FFFFFF', ancho_pt: 3 } : undefined }))} />
        Borde para que resalte
      </label>
      <label class="lab-deslizador">Tamaño
        <input type="range" min="12" max="160" step="2" value={capa.tamano_pt} onInput={(e) => cambiar((c) => ({ ...c, tamano_pt: +(e.target as HTMLInputElement).value }))} />
      </label>
      <button type="button" class="lab-boton lab-boton--peligro" onClick={() => quitarCapa(capa.id)}>Quitar este texto</button>
      <button type="button" class="lab-boton" onClick={() => nuevo()} disabled={lleno()}>Agregar otro texto</button>
    </div>
  );
}
