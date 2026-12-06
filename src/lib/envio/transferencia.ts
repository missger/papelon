// Pago por transferencia (piloto Donpliego: sin pasarela). [PENDIENTE] datos bancarios reales del dueño.
import { formatoPrecio } from '../precio.ts';

export const DATOS_TRANSFERENCIA = {
  banco: '[PENDIENTE]', tipo: '[PENDIENTE]', numero: '[PENDIENTE]', rut: '[PENDIENTE]', nombre: '[PENDIENTE]', correo: '[PENDIENTE]',
};
const ETIQUETAS: Record<keyof typeof DATOS_TRANSFERENCIA, string> = {
  banco: 'Banco', tipo: 'Tipo de cuenta', numero: 'N° de cuenta', rut: 'RUT', nombre: 'Nombre', correo: 'Correo',
};

export const pendiente = (): boolean => Object.values(DATOS_TRANSFERENCIA).some((v) => v === '[PENDIENTE]');

export const filasDatos = () => (Object.keys(ETIQUETAS) as (keyof typeof ETIQUETAS)[]).map((k) => [ETIQUETAS[k], DATOS_TRANSFERENCIA[k]] as const);

/** Bloque para copiar y pegar en la app del banco. */
export const textoDatos = (total: number): string =>
  [...filasDatos().map(([k, v]) => `${k}: ${v}`), `Monto: ${formatoPrecio(total)}`].join('\n');
