export type SubtemaSlug = 'familia' | 'oficina' | 'ninos';
export type Ocasion = { slug: string; nombre: string; bajada: string; subtemas: { slug: SubtemaSlug; nombre: string; descripcion: string }[] };

export const OCASIONES: Ocasion[] = [
  {
    slug: 'navidad',
    nombre: 'Navidad',
    bajada: 'Para el árbol de la casa, el amigo secreto de la pega o los regalos de los cabros chicos.',
    subtemas: [
      { slug: 'familia', nombre: 'Familia', descripcion: 'La cara del tío en 40 lugares a la vez. Nadie se va a olvidar de quién era el regalo.' },
      { slug: 'oficina', nombre: 'Oficina', descripcion: 'Amigo secreto con chiste interno. Planillas, café y horas extra, ahora en papel de regalo.' },
      { slug: 'ninos', nombre: 'Niños', descripcion: 'Renos, duendes y su nombre bien grande, para que encuentren su regalo al tiro.' },
    ],
  },
];

/** Slugs que no puede usar una ocasión (chocan con rutas del sitio o del backend). */
export const RUTAS_RESERVADAS = ['carrito', 'admin', 'api', 'laboratorio', 'pedido', 'pago', 'checkout', 'preguntas', 'legales'];
