// Promesa de entrega con corte a las 12:00 de Santiago, sea cual sea la zona horaria del teléfono.
// SUPUESTO: días hábiles lunes a viernes, sin feriados (pendiente de confirmar con el dueño).
export type Entrega = 'despacho' | 'retiro';
const TZ = 'America/Santiago';
const CORTE_HORA = 12;
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

type Dia = { y: number; m: number; d: number };
function enSantiago(t: Date): Dia & { h: number; min: number } {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(t).map((x) => [x.type, Number(x.value)]));
  return { y: p.year, m: p.month, d: p.day, h: p.hour, min: p.minute };
}
const comoUTC = (x: Dia, h = 0) => Date.UTC(x.y, x.m - 1, x.d, h);
const sumarDias = (x: Dia, n: number): Dia => { const t = new Date(comoUTC(x) + n * 864e5); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; };
const diaSemana = (x: Dia) => new Date(comoUTC(x)).getUTCDay();
const habil = (x: Dia) => diaSemana(x) >= 1 && diaSemana(x) <= 5;
const siguienteHabil = (x: Dia) => { let y = sumarDias(x, 1); while (!habil(y)) y = sumarDias(y, 1); return y; };
const mismoDia = (a: Dia, b: Dia) => a.y === b.y && a.m === b.m && a.d === b.d;

function cuando(dia: Dia, hoy: Dia): string {
  if (mismoDia(dia, hoy)) return 'hoy';
  if (mismoDia(dia, sumarDias(hoy, 1))) return 'mañana';
  return `el ${DIAS[diaSemana(dia)]}`;
}

/** Día de producción: hoy si es hábil y antes de las 12:00; si no, el siguiente hábil. Retiro ese día; despacho sale al hábil siguiente. */
export function promesa(ahora: Date, e: Entrega): { texto: string; corte: Date } {
  const l = enSantiago(ahora);
  const hoy: Dia = { y: l.y, m: l.m, d: l.d };
  const produccion = habil(hoy) && l.h < CORTE_HORA ? hoy : siguienteHabil(hoy);
  const offset = comoUTC(hoy, l.h) + l.min * 6e4 - Math.floor(ahora.getTime() / 6e4) * 6e4; // hora local − UTC
  const corte = new Date(comoUTC(produccion, CORTE_HORA) - offset);
  // Sin pasarela: lo que corre el reloj es la transferencia, no el clic en "pedir"
  const dia = cuando(produccion, hoy);
  const si = `si transfieres antes de las 12:00${dia === 'hoy' ? '' : dia === 'mañana' ? ' de mañana' : ' d' + dia}`;
  const texto = e === 'retiro'
    ? `Retíralo ${dia} en la oficina (metro Inés de Suárez) ${si}`
    : `Sale a despacho ${cuando(siguienteHabil(produccion), hoy)} ${si}`;
  return { texto, corte };
}
