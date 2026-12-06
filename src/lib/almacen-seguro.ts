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

export function elegirAlmacen(obtener: () => Almacen): Almacen {
  try {
    const s = obtener();
    s.setItem('papelon:prueba', '1');
    s.removeItem('papelon:prueba');
    return s;
  } catch {
    return enMemoria;
  }
}

export const almacenSeguro = () => elegirAlmacen(() => localStorage);
