// Despacho a costo, sin margen. Tarifas PROVISORIAS (spec 2026-12-06); asignación de comunas a zonas: SUPUESTO
// por distancia a la oficina (Inés de Suárez, Providencia). Editar aquí; en el backend vivirá en zonas_despacho.
export const ZONAS = [
  { id: 'retiro', nombre: 'Retiro en oficina (metro Inés de Suárez)', tarifa: 0 },
  { id: 'rm-a', nombre: 'RM zona A', tarifa: 3990 },
  { id: 'rm-b', nombre: 'RM zona B', tarifa: 5490 },
] as const;

const A = ['Providencia', 'Santiago', 'Ñuñoa', 'Las Condes', 'Vitacura', 'La Reina', 'Macul', 'San Miguel', 'Recoleta',
  'Independencia', 'Estación Central', 'Quinta Normal', 'San Joaquín', 'Peñalolén', 'Lo Barnechea', 'La Florida', 'Pedro Aguirre Cerda', 'Conchalí'];
const B = ['Puente Alto', 'Maipú', 'La Pintana', 'San Bernardo', 'Pudahuel', 'Cerro Navia', 'Lo Prado', 'Renca', 'Quilicura', 'Huechuraba',
  'Cerrillos', 'Lo Espejo', 'La Cisterna', 'El Bosque', 'San Ramón', 'La Granja', 'San José de Maipo', 'Pirque', 'Colina', 'Lampa',
  'Tiltil', 'Buin', 'Paine', 'Calera de Tango', 'Padre Hurtado', 'Peñaflor', 'Talagante', 'El Monte', 'Isla de Maipo', 'Melipilla',
  'Curacaví', 'María Pinto', 'Alhué', 'San Pedro'];
export const COMUNAS_RM: Record<string, 'rm-a' | 'rm-b'> = Object.fromEntries([...A.map((c) => [c, 'rm-a']), ...B.map((c) => [c, 'rm-b'])]);

export const REGIONES = [
  { id: 'valparaiso', nombre: 'Valparaíso', tarifa: 4990 },
  { id: 'ohiggins', nombre: "O'Higgins", tarifa: 4990 },
  { id: 'maule', nombre: 'Maule', tarifa: 5490 },
  { id: 'coquimbo', nombre: 'Coquimbo', tarifa: 5990 },
  { id: 'nuble', nombre: 'Ñuble', tarifa: 5990 },
  { id: 'biobio', nombre: 'Biobío', tarifa: 5990 },
  { id: 'araucania', nombre: 'La Araucanía', tarifa: 6490 },
  { id: 'los-rios', nombre: 'Los Ríos', tarifa: 6490 },
  { id: 'los-lagos', nombre: 'Los Lagos', tarifa: 6990 },
  { id: 'atacama', nombre: 'Atacama', tarifa: 6990 },
  { id: 'antofagasta', nombre: 'Antofagasta', tarifa: 7490 },
  { id: 'tarapaca', nombre: 'Tarapacá', tarifa: 7490 },
  { id: 'arica', nombre: 'Arica y Parinacota', tarifa: 7990 },
  { id: 'aysen', nombre: 'Aysén', tarifa: 7990 },
  { id: 'magallanes', nombre: 'Magallanes', tarifa: 7990 },
];

/** Tarifa para una comuna de la RM o un id de región. null = destino desconocido (se confirma por WhatsApp). */
export function tarifaDespacho(entrega: 'retiro' | 'despacho', destino?: string): number | null {
  if (entrega === 'retiro') return 0;
  if (!destino) return null;
  const zona = COMUNAS_RM[destino];
  if (zona) return ZONAS.find((z) => z.id === zona)!.tarifa;
  return REGIONES.find((r) => r.id === destino)?.tarifa ?? null;
}
