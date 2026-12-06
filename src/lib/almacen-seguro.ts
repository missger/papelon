// localStorage si se puede escribir; si no (Safari privado, storage lleno o bloqueado), una memoria compartida.
// La memoria vive en el módulo: sobrevive a la navegación del ClientRouter (laboratorio → carrito) sin recargar.
type Almacen = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const datos = new Map<string, string>();
export const enMemoria: Almacen & { memoria: true } = {
  memoria: true,
  getItem: (k) => datos.get(k) ?? null,
  setItem: (k, v) => void datos.set(k, String(v)),
  removeItem: (k) => void datos.delete(k),
};

/** Storage real que, si una escritura falla (cuota llena), guarda esa clave en memoria y la lee de ahí. */
function resiliente(s: Almacen): Almacen {
  return {
    getItem: (k) => (datos.has(k) ? datos.get(k)! : s.getItem(k)),
    setItem: (k, v) => { try { s.setItem(k, v); datos.delete(k); } catch { datos.set(k, String(v)); } },
    removeItem: (k) => { datos.delete(k); try { s.removeItem(k); } catch { /* */ } },
  };
}

const envueltos = new WeakMap<object, Almacen>();

export function elegirAlmacen(obtener: () => Almacen): Almacen {
  try {
    const s = obtener();
    s.setItem('papelon:prueba', '1');
    s.removeItem('papelon:prueba');
    if (!envueltos.has(s)) envueltos.set(s, resiliente(s));
    return envueltos.get(s)!;
  } catch {
    return enMemoria;
  }
}

/** true si alguna escritura no llegó al storage real (para avisar que no se cierre la pestaña). */
export const huboFallas = () => datos.size > 0;

export const almacenSeguro = () => elegirAlmacen(() => localStorage);
