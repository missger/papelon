// Guía "¿Qué vas a envolver?": qué pliego alcanza para una caja (cm).
import { LARGO_MAX, ROLLO_CM } from './medidas.ts';

export type Caja = { largo: number; ancho: number; alto: number };

export const OBJETOS: { id: string; nombre: string; icono: string; caja: Caja }[] = [
  { id: 'joya', nombre: 'Joya o anillo', icono: 'joya', caja: { largo: 9, ancho: 9, alto: 5 } },
  { id: 'taza', nombre: 'Taza', icono: 'taza', caja: { largo: 12, ancho: 12, alto: 12 } },
  { id: 'libro', nombre: 'Libro', icono: 'libro', caja: { largo: 24, ancho: 17, alto: 3 } },
  { id: 'botella', nombre: 'Botella', icono: 'botella', caja: { largo: 33, ancho: 9, alto: 9 } },
  { id: 'polera', nombre: 'Polera', icono: 'polera', caja: { largo: 30, ancho: 25, alto: 5 } },
  { id: 'zapatos', nombre: 'Zapatos', icono: 'zapatos', caja: { largo: 36, ancho: 24, alto: 13 } },
  { id: 'juguete', nombre: 'Juguete', icono: 'juguete', caja: { largo: 40, ancho: 30, alto: 10 } },
  { id: 'caja-grande', nombre: 'Caja grande', icono: 'caja', caja: { largo: 50, ancho: 40, alto: 15 } },
];

const TRASLAPE = 5;
const DOBLEZ = 2;

/** Las dos maneras de envolver: rodeando (ancho, alto) o rodeando (largo, alto). */
function opciones(c: Caja): { a: number; b: number }[] {
  const l = Math.max(0, c.largo), w = Math.max(0, c.ancho), h = Math.max(0, c.alto);
  return [
    { a: 2 * (w + h) + TRASLAPE, b: l + h + DOBLEZ },
    { a: 2 * (l + h) + TRASLAPE, b: w + h + DOBLEZ },
  ];
}

const ladoMayor = (p: { a: number; b: number }) => Math.max(p.a, p.b);

/** Papel mínimo (a = vuelta, b = ancho que cubre los extremos), en la orientación de menor lado mayor. */
export function papelNecesario(c: Caja): { a: number; b: number } {
  return opciones(c).sort((x, y) => ladoMayor(x) - ladoMayor(y) || Math.min(x.a, x.b) - Math.min(y.a, y.b))[0];
}

const cabe = (p: { a: number; b: number }, largo: number) =>
  Math.max(p.a, p.b) <= Math.max(ROLLO_CM, largo) && Math.min(p.a, p.b) <= Math.min(ROLLO_CM, largo);

export type Recomendacion = { producto: 'pliego' | 'pliego_xl' | 'a_medida'; largo_cm: number } | { producto: 'kit' };

/** 61×70 si cabe; si no XL 61×100; si no el menor a medida (múltiplo de 5, 105–150); si no, kit de 2 pliegos. */
export function recomendarLargo(c: Caja): Recomendacion {
  const ops = opciones(c);
  const entra = (l: number) => ops.some((p) => cabe(p, l));
  if (entra(70)) return { producto: 'pliego', largo_cm: 70 };
  if (entra(100)) return { producto: 'pliego_xl', largo_cm: 100 };
  for (let l = 105; l <= LARGO_MAX; l += 5) if (entra(l)) return { producto: 'a_medida', largo_cm: l };
  return { producto: 'kit' };
}
