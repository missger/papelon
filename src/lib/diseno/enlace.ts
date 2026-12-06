// El diseño viaja en el enlace (#d=…): JSON → deflate-raw → base64url. Las fotos no viajan (van por el chat).
// Todo lo que vuelve pasa por validarDiseno: un enlace manipulado o truncado da null.
import { validarDiseno, type Diseno } from './esquema.ts';

async function transformar(datos: Uint8Array, flujo: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const stream = new Blob([datos as BlobPart]).stream().pipeThrough(flujo);
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

const aBase64url = (b: Uint8Array) => {
  let s = ''; for (const x of b) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const deBase64url = (s: string) => {
  const b = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(b, (c) => c.charCodeAt(0));
};

export async function codificarDiseno(d: Diseno): Promise<string> {
  return aBase64url(await transformar(new TextEncoder().encode(JSON.stringify(d)), new CompressionStream('deflate-raw')));
}

export async function decodificarDiseno(s: string): Promise<Diseno | null> {
  try {
    if (!/^[A-Za-z0-9_-]{8,8000}$/.test(s)) return null;
    const json = new TextDecoder().decode(await transformar(deBase64url(s), new DecompressionStream('deflate-raw')));
    return validarDiseno(JSON.parse(json));
  } catch {
    return null;
  }
}

export async function enlaceDiseno(base: string, d: Diseno): Promise<string> {
  return `${base.replace(/\/$/, '')}/laboratorio/#d=${await codificarDiseno(d)}`;
}
