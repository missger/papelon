# Papelón — sitio (demo reutilizable por el ecommerce)

Hereda todas las reglas de `C:\cclaptop\disenadorweb\CLAUDE.md` (agencia). Además:

## Reglas propias
- **Presupuesto JS (gzip):** ≤ 100 KB en toda ruta, salvo `/laboratorio/` ≤ 250 KB. Se mide con `node qa/presupuesto.mjs`.
- **Nunca confiar en precios ni diseños del cliente.** El precio sale siempre de `src/data/productos.ts` (`precio()`); el carrito no guarda precios. Todo diseño que entra (localStorage, enlace `#d=`, archivo) pasa por `validarDiseno()`.
- **`src/lib/diseno/render.ts` es la única función de dibujo.** La usan el lienzo (Konva, vía `sceneFunc`), la vista del pliego, el mockup, las previews del build (Node + @napi-rs/canvas) y, después, el PDF del servidor. No usa `document`, `window` ni `Image`: recibe el contexto y los recursos ya cargados.
- **El diseño se guarda como JSON propio** (`esquema.ts`, `v: 1`). Nunca se persiste el JSON de Konva.
- **El carrito (`src/lib/carrito.ts`) no sabe de WhatsApp.** El envío vive en `src/lib/envio/whatsapp.ts`; el backend lo reemplaza por Flow sin tocar el carrito ni el editor.
- Arte: solo propio o con licencia permisiva verificada y registrada en `../licencias.md`. Nada de fotos de personas.

## Dependencias de runtime (gzip, medido 2026-12-06 con esbuild --bundle --minify)
| Paquete | Peso | Dónde | Por qué / alternativa nativa |
|---|---|---|---|
| preact + @astrojs/preact | 4,7 KB | laboratorio, carrito | islas con estado; JS nativo daría más código propio |
| @preact/signals | 8,0 KB (incluye preact hooks) | laboratorio, carrito | estado reactivo del diseño sin re-render global |
| konva (core + Shape + Transformer) | ~41 KB (61 KB completo) | solo `/laboratorio/`, con `import()` | arrastrar/rotar/escalar táctil con Transformer; hacerlo a mano en Canvas2D son cientos de líneas frágiles |
| zod (**`zod/mini`**) | 6,0 KB | laboratorio, carrito | validación del JSON del diseño compartida con el servidor. `zod` completo pesa 93 KB: prohibido en el cliente |
| @fontsource-variable/bricolage-grotesque | woff2 latin ~ 40 KB | todo el sitio | tipografía de marca, `font-display: swap` |

`@napi-rs/canvas` es devDependency (previews del build y test de regresión del render).
