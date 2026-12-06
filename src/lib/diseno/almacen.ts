// Autoguardado en localStorage. Nunca lanza: con storage lleno o bloqueado (modo privado) el editor sigue en memoria.
import { validarDiseno, type Diseno } from './esquema.ts';

const BORRADOR = 'papelon:borrador:v1';
const clave = (id: string) => `papelon:diseno:${id}`;

function escribir(s: Pick<Storage, 'setItem'>, k: string, d: Diseno): boolean {
  try { s.setItem(k, JSON.stringify(d)); return true; } catch { return false; }
}
function leer(s: Pick<Storage, 'getItem'>, k: string): Diseno | null {
  try { const v = s.getItem(k); return v ? validarDiseno(JSON.parse(v)) : null; } catch { return null; }
}

export const guardarBorrador = (s: Pick<Storage, 'setItem'>, d: Diseno) => escribir(s, BORRADOR, d);
export const leerBorrador = (s: Pick<Storage, 'getItem'>) => leer(s, BORRADOR);
export const guardarDiseno = (s: Pick<Storage, 'setItem'>, id: string, d: Diseno) => escribir(s, clave(id), d);
export const leerDiseno = (s: Pick<Storage, 'getItem'>, id: string) => leer(s, clave(id));
export const nuevoId = () => crypto.randomUUID().replace(/-/g, '').slice(0, 8);
