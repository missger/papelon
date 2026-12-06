// Envío del pedido por WhatsApp; el pago es por transferencia y el comprobante llega por este mismo chat.
import { formatoPrecio } from '../precio.ts';
import { PRODUCTOS } from '../../data/precios.ts';
import { REGIONES, tarifaDespacho } from '../../data/despacho.ts';
import { precioUnitario, subtotal, total, tieneFisicos, type Linea } from '../carrito.ts';
import { nombreLargo } from '../diseno/medidas.ts';
import type { Entrega } from '../entrega.ts';
import { NOMBRE_TRAMO as TRAMO } from '../diseno/tramo.ts';


export function mensajePedido(lista: Linea[], datos: { nombre: string; entrega: Entrega; destino?: string; nota?: string }, enlaces: Record<string, string>): string {
  const fisico = tieneFisicos(lista);
  const tarifa = fisico ? tarifaDespacho(datos.entrega, datos.destino) : 0;
  const lineas = lista.flatMap((l) => {
    const nombre = l.producto === 'a_medida' ? `A medida ${nombreLargo(l.largo_cm)}` : PRODUCTOS[l.producto].nombre;
    return [
      `• ${l.cant} × ${nombre} · "${l.nombreDiseno}" · ${TRAMO[l.tramo]} (${formatoPrecio(subtotal(l))}${l.cant > 1 ? `, ${formatoPrecio(precioUnitario(l))} c/u` : ''})`,
      ...(l.tubo ? ['   + tubo personalizado'] : []),
      ...(enlaces[l.disenoId] ? [`   Diseño: ${enlaces[l.disenoId]}`] : []),
    ];
  });
  const destino = REGIONES.find((r) => r.id === datos.destino)?.nombre ?? datos.destino;
  const entrega = !fisico ? 'Entrega: descarga digital (sin despacho)'
    : datos.entrega === 'retiro' ? 'Entrega: retiro en la oficina (metro Inés de Suárez) · $ 0'
    : tarifa === null ? `Entrega: despacho a ${destino || '(sin comuna)'} · por confirmar`
    : `Entrega: despacho a ${destino} · ${formatoPrecio(tarifa)}`;
  const totalTexto = `${formatoPrecio(total(lista, tarifa ?? 0))}${tarifa === null ? ' + despacho' : ''}`;
  return [
    'Hola Don Pliego, quiero pedir:',
    ...lineas,
    entrega,
    `Total referencial: ${totalTexto}`,
    `A nombre de: ${datos.nombre.trim()}`,
    ...(datos.nota?.trim() ? [`Nota: ${datos.nota.trim()}`] : []),
    ...(lista.length ? ['Si usé fotos, te las mando en este mismo chat.'] : []),
    '(Pedido armado en el Taller de Don Pliego · Donpliego)',
    `Pago: transferencia por ${totalTexto}. Te mando el comprobante en este chat.`,
  ].join('\n');
}

/** Celular chileno → "569XXXXXXXX". Fijos y enlaces wa.me/message (sin número) → null. */
export function numeroWhatsApp(entrada?: string | null): string | null {
  if (!entrada || /wa\.me\/message/i.test(entrada)) return null;
  const d = entrada.replace(/\D/g, '');
  const n = d.length === 9 ? '56' + d : d;
  return /^569\d{8}$/.test(n) ? n : null;
}

export const enlaceWhatsApp = (numero: string, texto: string) => `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
