// Fotos del cliente: se achican y re-codifican en el teléfono (eso borra EXIF/GPS) y viven en IndexedDB.
// En esta versión no salen del dispositivo: van por WhatsApp junto con el pedido.

export const LADO_MAX = 2400;
export const DPI_MINIMO = 120;

export class ErrorFoto extends Error {}

export const MAX_BYTES = 25 * 1024 * 1024;
/** Antes de decodificar: una foto de 48 MP ocupa ~200 MB en memoria y puede cerrar la pestaña sin error. */
export function revisarArchivo(f: { size: number }): void {
  if (f.size > MAX_BYTES) throw new ErrorFoto('Esa foto es demasiado pesada (más de 25 MB). Prueba con otra o con una captura de pantalla.');
}

export function calcularReduccion(w: number, h: number, max = LADO_MAX): { w: number; h: number } {
  const f = Math.min(1, max / Math.max(w, h));
  return { w: Math.round(w * f), h: Math.round(h * f) };
}

export const nivelDpi = (dpi: number): 'ok' | 'advertencia' => (dpi < DPI_MINIMO ? 'advertencia' : 'ok');

export async function prepararFoto(file: File): Promise<{ blob: Blob; w: number; h: number }> {
  revisarArchivo(file);
  let bmp: ImageBitmap;
  try {
    bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new ErrorFoto('No pudimos leer esa foto, prueba con otra (JPG o PNG).');
  }
  const { w, h } = calcularReduccion(bmp.width, bmp.height);
  const lienzo = document.createElement('canvas');
  lienzo.width = w; lienzo.height = h;
  const ctx = lienzo.getContext('2d');
  if (!ctx) throw new ErrorFoto('Tu navegador no pudo procesar la foto.');
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  const blob = await new Promise<Blob | null>((ok) => lienzo.toBlob(ok, 'image/jpeg', 0.9));
  if (!blob) throw new ErrorFoto('No pudimos guardar esa foto, prueba con otra.');
  return { blob, w, h };
}

// IndexedDB "papelon-fotos": blobs por fotoId. Si falla (modo privado), la foto queda solo en memoria.
const abrir = () => new Promise<IDBDatabase>((ok, mal) => {
  const r = indexedDB.open('papelon-fotos', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('fotos');
  r.onsuccess = () => ok(r.result);
  r.onerror = () => mal(r.error);
});

export async function guardarFoto(id: string, blob: Blob): Promise<boolean> {
  try {
    const db = await abrir();
    await new Promise((ok, mal) => { const t = db.transaction('fotos', 'readwrite'); t.objectStore('fotos').put(blob, id); t.oncomplete = ok; t.onerror = () => mal(t.error); });
    return true;
  } catch { return false; }
}

export async function leerFoto(id: string): Promise<Blob | null> {
  try {
    const db = await abrir();
    return await new Promise((ok) => { const r = db.transaction('fotos').objectStore('fotos').get(id); r.onsuccess = () => ok((r.result as Blob) ?? null); r.onerror = () => ok(null); });
  } catch { return null; }
}
