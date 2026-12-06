/* Service worker Donpliego — shell precacheado, HTML network-first, assets stale-while-revalidate. */
const VERSION = 'ppl-v1';
// Ruta base donde vive el sitio ("" en la raíz, "/toulouse-cafe-bistro" en GitHub Pages)
const BASE = new URL(self.registration.scope).pathname.replace(/\/$/, '');
// /laboratorio y /carrito no se precachean: red primero (sin conexión caen a la portada si nunca se visitaron)
const PAGINAS = [BASE + '/', BASE + '/navidad', BASE + '/preguntas'];
const SHELL = [...PAGINAS, ...['/manifest.webmanifest', '/favicon.svg', '/icons/icon-192.png', '/icons/icon-512.png'].map((p) => BASE + p)];

// Las respuestas redirigidas no se pueden usar para navegación: se copian limpias.
const limpia = async (res) =>
  res.redirected ? new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers: res.headers }) : res;

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    const assets = new Set();
    await Promise.all(SHELL.map(async (url) => {
      const res = await fetch(url, { cache: 'reload' });
      if (!res.ok) return;
      if (PAGINAS.includes(url)) {
        // JS y fuentes del shell (nombres con hash): sin ellos el sitio offline no tiene router ni estado
        const html = await res.clone().text();
        for (const m of html.matchAll(/[\w/.-]*\/_astro\/[\w.-]+\.(?:js|woff2)/g)) assets.add(m[0]);
      }
      await cache.put(sinBarra(url), await limpia(res));
    }));
    await cache.addAll([...assets]);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    // Solo cachés propias: varios sitios comparten el mismo dominio (p. ej. *.github.io/demos/*)
    const PREFIJO = VERSION.replace(/-v\d+$/, '-');
    for (const k of await caches.keys()) if (k.startsWith(PREFIJO) && k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});

const sinBarra = (path) => (path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path);

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // HTML (navegación y fetch del ClientRouter, que no envía Accept): red primero, caché si no hay conexión.
  // Se reconoce como página toda ruta sin extensión.
  if (request.mode === 'navigate' || !/\.\w+$/.test(url.pathname)) {
    const clave = sinBarra(url.pathname);
    e.respondWith((async () => {
      const cache = await caches.open(VERSION);
      try {
        const res = await fetch(request);
        if (res.ok) await cache.put(clave, await limpia(res.clone()));
        return res;
      } catch {
        return (await cache.match(clave)) || (await cache.match(sinBarra(BASE + '/'))) || Response.error();
      }
    })());
    return;
  }

  // Assets (/_astro, íconos, fuentes, imágenes): stale-while-revalidate
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const enCache = await cache.match(request);
    const red = fetch(request).then(async (res) => {
      if (res.ok) await cache.put(request, res.clone());
      return res;
    }).catch(() => undefined);
    e.waitUntil(red);
    return enCache || (await red) || Response.error();
  })());
});
