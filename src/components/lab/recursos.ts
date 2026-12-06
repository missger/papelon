// Recursos del laboratorio: los mismos de recursos-navegador.ts, con una señal que redibuja al llegar cada uno.
import { signal } from '@preact/signals';
import type { Diseno } from '../../lib/diseno/esquema.ts';
import { cargarCapa, claveCapa, recursosVacios } from '../../lib/diseno/recursos-navegador.ts';

export const recursos = recursosVacios();
/** Sube cada vez que llega un recurso nuevo: el lienzo se vuelve a dibujar. */
export const versionRecursos = signal(0);
const pedidos = new Set<string>();

/** Registra una foto recién subida (ya en memoria) sin pasar por IndexedDB. */
export function agregarFoto(id: string, bmp: ImageBitmap) {
  recursos.fotos.set(id, bmp); pedidos.add('f:' + id); versionRecursos.value++;
}

export function asegurarRecursos(d: Diseno): void {
  for (const c of d.motivo.capas) {
    const k = claveCapa(c);
    if (pedidos.has(k)) continue;
    pedidos.add(k);
    cargarCapa(c, recursos).then(() => { versionRecursos.value++; }, () => pedidos.delete(k));
  }
}
