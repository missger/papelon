// "Transfiere y listo": datos bancarios para copiar en la app del banco. El carrito solo le pasa el total.
import { useRef, useState } from 'preact/hooks';
import { filasDatos, pendiente, textoDatos } from '../../lib/envio/transferencia.ts';
import { formatoPrecio } from '../../lib/precio.ts';

export default function PagoTransferencia({ total, porConfirmar = false }: { total: number; porConfirmar?: boolean }) {
  const [estado, setEstado] = useState<'' | 'copiado' | 'manual'>('');
  const bloque = useRef<HTMLPreElement>(null);
  const texto = textoDatos(total);

  async function copiar() {
    try { await navigator.clipboard.writeText(texto); setEstado('copiado'); }
    catch {
      // Sin permiso de portapapeles: se selecciona el bloque para copiarlo a mano
      const r = document.createRange(); r.selectNodeContents(bloque.current!);
      const s = getSelection(); s?.removeAllRanges(); s?.addRange(r);
      setEstado('manual');
    }
  }

  return (
    <section class="pago tarjeta" aria-labelledby="pago-titulo">
      <h2 id="pago-titulo">Transfiere y listo</h2>
      {pendiente() && <p class="pago-pendiente" role="note">Datos bancarios por confirmar (demo)</p>}
      <dl class="pago-datos">
        {filasDatos().map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        <div class="pago-monto"><dt>Monto</dt><dd>{formatoPrecio(total)}{porConfirmar ? ' + despacho' : ''}</dd></div>
      </dl>
      <pre ref={bloque} class="sr-only">{texto}</pre>
      <button type="button" class="boton boton--secundario" onClick={copiar}>Copiar datos</button>
      <p class="pago-estado" role="status">{estado === 'copiado' ? '¡Copiado!' : estado === 'manual' ? 'Seleccioné los datos: cópialos con tu teléfono.' : ''}</p>
    </section>
  );
}
