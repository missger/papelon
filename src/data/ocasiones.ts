// Las 26 ocasiones de Donpliego (spec iteración 2). Solo las 'lista' entran al Taller; 'pronto' se muestran sin enlace.
// audiencia: qué contenido puede aparecer (un sticker adultos/empresa nunca en una ocasión de niños; ver tests/ocasiones.test.ts).
export type Grupo = 'fechas' | 'hitos' | 'sociales' | 'empresas';
export type Audiencia = 'ninos' | 'adultos' | 'familia' | 'empresa';
export type Rubro = { id: string; nombre: string };

const o = <S extends string>(slug: S, nombre: string, grupo: Grupo, audiencia: Audiencia, bajada: string, rubros?: Rubro[]) =>
  ({ slug, nombre, grupo, audiencia, estado: 'pronto' as 'lista' | 'pronto', bajada, ...(rubros ? { rubros } : {}) });

const LISTA = [
  o('san-valentin', 'San Valentín', 'fechas', 'adultos', 'Corazones, chistes de pareja y su nombre en todas partes.'),
  o('dia-de-la-madre', 'Día de la Madre', 'fechas', 'familia', 'Para la mamá, la abuela o la que hizo de mamá.'),
  o('dia-del-padre', 'Día del Padre', 'fechas', 'familia', 'Asados, herramientas y el chiste fome de siempre.'),
  o('dia-del-nino', 'Día del Niño', 'fechas', 'ninos', 'Juguetes envueltos para que se note desde lejos.'),
  o('fiestas-patrias', 'Fiestas Patrias', 'fechas', 'familia', 'Empanadas, volantines y aguinaldos con sabor a fonda.'),
  o('dia-del-profesor', 'Día del Profesor', 'fechas', 'familia', 'El regalo del curso, con las firmas de todos.'),
  o('amigo-secreto', 'Amigo Secreto', 'fechas', 'familia', 'Para la oficina, el colegio o la familia: nadie sabrá quién fue.'),
  o('navidad', 'Navidad', 'fechas', 'familia', 'La temporada grande: familia, la pega y los cabros chicos.'),
  o('cumpleanos-infantil', 'Cumpleaños infantil', 'hitos', 'ninos', 'Su nombre bien grande, globos, dinosaurios y cohetes.'),
  o('cumpleanos-adulto', 'Cumpleaños adulto', 'hitos', 'adultos', 'Los 18, los 30, los 40 o los 50: con humor o con elegancia.'),
  o('aniversario', 'Aniversario de pareja', 'hitos', 'adultos', 'Pololeo, matrimonio o bodas de plata y oro.'),
  o('matrimonio', 'Matrimonio', 'hitos', 'adultos', 'Para el regalo de los novios, con sus nombres y la fecha.'),
  o('despedida-soltera', 'Despedida de soltera', 'hitos', 'adultos', 'Para la amiga que se casa: picante, pero con cariño.'),
  o('despedida-soltero', 'Despedida de soltero', 'hitos', 'adultos', 'Para el amigo que se casa: el último carrete con estilo.'),
  o('baby-shower', 'Baby shower y nacimiento', 'hitos', 'familia', 'Para el que viene en camino o acaba de llegar.'),
  o('bautizo-primera-comunion', 'Bautizo y primera comunión', 'hitos', 'familia', 'Detalles blancos y suaves para un día importante.'),
  o('graduacion', 'Graduación', 'hitos', 'familia', 'Del jardín a la universidad: birretes y diplomas.'),
  o('jubilacion', 'Jubilación', 'hitos', 'adultos', 'Por fin vacaciones eternas: hamaca, viajes y cero alarmas.'),
  o('gracias', 'Gracias', 'sociales', 'familia', 'Para el doctor, la profe, el vecino o ese favor enorme.'),
  o('bienvenida', 'Bienvenida', 'sociales', 'familia', 'Al equipo, al barrio o a la familia.'),
  o('logros', 'Logros', 'sociales', 'familia', 'Ascenso, examen aprobado, licencia o primer auto.'),
  o('mejorate', 'Mejórate pronto', 'sociales', 'familia', 'Para subir el ánimo de alguien que está en cama.'),
  o('fin-de-ano-empresa', 'Fin de año a clientes y proveedores', 'empresas', 'empresa', 'Con tu logo y un saludo que se recuerde.'),
  o('kit-bienvenida-empresa', 'Kit de bienvenida para nuevos empleados', 'empresas', 'empresa', 'El primer día de alguien, envuelto con la marca.'),
  o('aniversario-empresa', 'Aniversario y premios de empresa', 'empresas', 'empresa', 'Metas cumplidas, años de la empresa y premiaciones.'),
  o('dias-por-rubro', 'Días por rubro', 'empresas', 'empresa', 'Día de la enfermera, del médico, del ingeniero y más.', [
    { id: 'enfermeria', nombre: 'Enfermería' }, { id: 'medicina', nombre: 'Medicina' }, { id: 'ingenieria', nombre: 'Ingeniería' },
    { id: 'construccion', nombre: 'Construcción' }, { id: 'secretaria', nombre: 'Secretaria' },
  ]),
] as const;

export type OcasionSlug = (typeof LISTA)[number]['slug'];
export type Ocasion = { slug: OcasionSlug; nombre: string; grupo: Grupo; audiencia: Audiencia; estado: 'lista' | 'pronto'; bajada: string; rubros?: Rubro[] };

/** Ocasiones con contenido completo (stickers, frases y 6 bases). El resto se muestra como "pronto". */
const LISTAS: OcasionSlug[] = ['cumpleanos-infantil'];

export const OCASIONES: Ocasion[] = LISTA.map((x) => ({ ...x, estado: LISTAS.includes(x.slug) ? 'lista' : 'pronto' })) as Ocasion[];
export const OCASION_SLUGS = OCASIONES.map((x) => x.slug) as [OcasionSlug, ...OcasionSlug[]];
export const ocasionPorSlug = (s: string | null | undefined): Ocasion | undefined => OCASIONES.find((x) => x.slug === s);

export const GRUPOS: { id: Grupo; nombre: string }[] = [
  { id: 'fechas', nombre: 'Fechas del año' }, { id: 'hitos', nombre: 'Hitos de vida' },
  { id: 'sociales', nombre: 'Sociales' }, { id: 'empresas', nombre: 'Empresas' },
];

/** Slugs que no puede usar una ocasión (chocan con rutas del sitio o del backend). */
export const RUTAS_RESERVADAS = ['carrito', 'admin', 'api', 'laboratorio', 'taller', 'ocasiones', 'pedido', 'pago', 'checkout', 'preguntas', 'legales'];
