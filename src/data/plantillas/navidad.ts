import { diseno, foto, sticker, texto, type Plantilla } from './ayudas.ts';

const BLANCO = '#FFFCF9', TINTA = '#0E0A07', MAGENTA = '#C3006A', ROJO = '#E4252B', VERDE = '#1F9D55', AMARILLO = '#FFE100', CIAN = '#00A0E3';

export const NAVIDAD: Plantilla[] = [
  // — Familia
  { id: 'familia-tio-famoso', ocasion: 'navidad', subtema: 'familia', nombre: 'El tío famoso',
    diseno: diseno({
      fondo: { tipo: 'trama', trama: 'nieve', color: '#0F5E3A', color2: '#CFEBDD', escala_cm: 3 },
      motivo: { ancho_cm: 14, alto_cm: 13, capas: [
        foto({ y: -1, ancho: 8, mascara: 'circulo' }),
        sticker('gorro', { x: 1.6, y: -5.2, rot: 18, ancho: 6.2, editable: false }),
        texto('¡Tío Pancho!', { y: 4.6, rot: -4, fuente: 'bungee', pt: 30, color: AMARILLO, contorno: TINTA, campo: 'Nombre' }),
      ] },
      patron: { modo: 'diagonal', espaciado_cm: 2.5, escala: 1, rotacion: 0, rotacionAleatoria: 0, semilla: 3 },
    }) },
  { id: 'familia-mejor-regalo', ocasion: 'navidad', subtema: 'familia', nombre: 'Me porté bien',
    diseno: diseno({
      fondo: { tipo: 'trama', trama: 'rayas', color: ROJO, color2: '#F04A4F', escala_cm: 2 },
      motivo: { ancho_cm: 16, alto_cm: 9, capas: [
        texto('Me porté', { y: -1.6, fuente: 'navidad', pt: 40, color: BLANCO, contorno: TINTA }),
        texto('(más o menos) bien', { y: 1.8, fuente: 'caveat', pt: 30, color: AMARILLO }),
        sticker('estrella', { x: 6.4, y: -2.6, rot: 14, ancho: 3, editable: false }),
      ] },
      patron: { modo: 'disperso', espaciado_cm: 2, escala: 1, rotacion: 0, rotacionAleatoria: 12, semilla: 11 },
    }) },
  { id: 'familia-arbolitos', ocasion: 'navidad', subtema: 'familia', nombre: 'Arbolitos y esferas',
    diseno: diseno({
      fondo: { tipo: 'color', color: '#FFF3E6' },
      motivo: { ancho_cm: 10, alto_cm: 10, capas: [
        sticker('arbol', { x: -2.2, y: -1, ancho: 5 }),
        sticker('esfera', { x: 2.6, y: 2.4, rot: -12, ancho: 3.2 }),
        sticker('galleta', { x: 3, y: -2.6, rot: 10, ancho: 2.8 }),
      ] },
      patron: { modo: 'diagonal', espaciado_cm: 1, escala: 1, rotacion: 0, rotacionAleatoria: 0, semilla: 5 },
    }) },
  // — Oficina
  { id: 'oficina-jefe-del-mes', ocasion: 'navidad', subtema: 'oficina', nombre: 'Empleado del mes',
    diseno: diseno({
      fondo: { tipo: 'trama', trama: 'cuadrille', color: '#EAF6FD', color2: '#B1DEFF', escala_cm: 1 },
      motivo: { ancho_cm: 13, alto_cm: 13, capas: [
        foto({ y: -1.2, ancho: 7, mascara: 'estrella' }),
        texto('Empleado del mes', { y: 4.2, fuente: 'bricolage', pt: 24, color: MAGENTA, campo: 'Título' }),
        sticker('ok-jefe', { x: 4.4, y: -4.4, rot: 12, ancho: 3.4, editable: false }),
      ] },
      patron: { modo: 'grilla', espaciado_cm: 2, escala: 1, rotacion: 0, rotacionAleatoria: 0, semilla: 2 },
    }) },
  { id: 'oficina-horas-extra', ocasion: 'navidad', subtema: 'oficina', nombre: 'Ho-ho-horas extra',
    diseno: diseno({
      fondo: { tipo: 'color', color: AMARILLO },
      motivo: { ancho_cm: 17, alto_cm: 8, capas: [
        texto('Ho-ho-horas extra', { y: -1.2, fuente: 'bricolage', pt: 34, color: TINTA }),
        texto('Aprobado por RR.HH.', { y: 2.2, rot: -3, fuente: 'caveat', pt: 24, color: MAGENTA }),
        sticker('reloj-horas-extra', { x: -7.4, y: 1.6, rot: -10, ancho: 2.8, editable: false }),
        sticker('taza-cafe', { x: 7.6, y: 1.8, rot: 8, ancho: 2.6, editable: false }),
      ] },
      patron: { modo: 'disperso', espaciado_cm: 2, escala: 1, rotacion: 0, rotacionAleatoria: 10, semilla: 21 },
    }) },
  { id: 'oficina-post-its', ocasion: 'navidad', subtema: 'oficina', nombre: 'Post-its y café',
    diseno: diseno({
      fondo: { tipo: 'trama', trama: 'lunares', color: '#00406A', color2: '#005B89', escala_cm: 1.6 },
      motivo: { ancho_cm: 11, alto_cm: 10, capas: [
        sticker('post-it', { x: -2.4, y: -1.6, rot: -8, ancho: 4.4 }),
        sticker('taza-cafe', { x: 2.6, y: 1.8, ancho: 3.6 }),
        sticker('planilla', { x: 2.8, y: -3, rot: 10, ancho: 3 }),
        sticker('corchete', { x: -2.4, y: 3.2, rot: 6, ancho: 3.2 }),
      ] },
      patron: { modo: 'disperso', espaciado_cm: 1, escala: 1, rotacion: 0, rotacionAleatoria: 25, semilla: 8 },
    }) },
  // — Niños
  { id: 'ninos-nombre-grande', ocasion: 'navidad', subtema: 'ninos', nombre: 'Su nombre bien grande',
    diseno: diseno({
      fondo: { tipo: 'trama', trama: 'zigzag', color: CIAN, color2: '#77C7FF', escala_cm: 2.4 },
      motivo: { ancho_cm: 15, alto_cm: 9, capas: [
        texto('SOFÍA', { y: 0, fuente: 'bungee', pt: 56, color: BLANCO, contorno: TINTA, campo: 'Nombre' }),
        sticker('reno', { x: -6.2, y: -2.6, rot: -12, ancho: 3.2, editable: false }),
        sticker('dulce', { x: 6.4, y: 2.4, rot: 16, ancho: 2.4, editable: false }),
      ] },
      patron: { modo: 'diagonal', espaciado_cm: 2, escala: 1, rotacion: 0, rotacionAleatoria: 0, semilla: 4 },
    }) },
  { id: 'ninos-duende-ayudante', ocasion: 'navidad', subtema: 'ninos', nombre: 'Duende ayudante',
    diseno: diseno({
      fondo: { tipo: 'trama', trama: 'lunares', color: VERDE, color2: '#2FB56A', escala_cm: 1.4 },
      motivo: { ancho_cm: 12, alto_cm: 13, capas: [
        foto({ y: -1, ancho: 6.5, mascara: 'circulo' }),
        sticker('gorro', { x: 1.2, y: -4.8, rot: 14, ancho: 5.4, editable: false }),
        texto('Duende oficial', { y: 4.4, fuente: 'fredoka', pt: 26, color: AMARILLO, contorno: TINTA, campo: 'Título' }),
      ] },
      patron: { modo: 'grilla', espaciado_cm: 2, escala: 1, rotacion: 0, rotacionAleatoria: 0, semilla: 6 },
    }) },
  { id: 'ninos-trineo', ocasion: 'navidad', subtema: 'ninos', nombre: 'Trineo y amigos',
    diseno: diseno({
      fondo: { tipo: 'degradado', de: '#FFF3E6', a: '#FFE3EB', angulo: 90 },
      motivo: { ancho_cm: 12, alto_cm: 10, capas: [
        sticker('trineo', { x: -2, y: 1.6, ancho: 5 }),
        sticker('oso', { x: -2.2, y: -2, ancho: 3 }),
        sticker('muneco-nieve', { x: 3.4, y: -1.4, rot: 8, ancho: 3.4 }),
        sticker('estrella', { x: 4, y: 3.2, rot: -14, ancho: 2.2 }),
      ] },
      patron: { modo: 'disperso', espaciado_cm: 1.5, escala: 1, rotacion: 0, rotacionAleatoria: 18, semilla: 13 },
    }) },
];
