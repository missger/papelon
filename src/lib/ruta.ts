/** Antepone la ruta base del sitio (p. ej. /toulouse-cafe-bistro en GitHub Pages). `p` empieza con "/". */
export const ruta = (p: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + p;
