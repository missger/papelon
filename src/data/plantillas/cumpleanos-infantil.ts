// Cumpleaños infantil: 6 diseños base (piloto Donpliego). Colores de la paleta del Taller.
import { diseno, foto, sticker, texto, type Plantilla } from './ayudas.ts';

const TINTA = '#1d1230', BLANCO = '#FFFFFF', AMARILLO = '#FFE14D', ROSADO = '#FF3D7F', MORADO = '#7A3FD1', NARANJA = '#FF7A1A', CELESTE = '#3EC6E0';
const o = 'cumpleanos-infantil' as const;

export const CUMPLEANOS_INFANTIL: Plantilla[] = [
  { id: 'cumple-nombre-gigante', ocasion: o, nombre: 'Nombre gigante',
    diseno: diseno({ ocasion: o,
      fondo: { tipo: 'trama', trama: 'lunares', color: CELESTE, color2: '#A8E8F3', escala_cm: 2.5 },
      motivo: { ancho_cm: 17, alto_cm: 10, capas: [
        texto('¡Feliz cumple,', { y: -2.4, fuente: 'fredoka', pt: 28, color: BLANCO, contorno: TINTA }),
        texto('Martina!', { y: 1.4, rot: -3, fuente: 'bungee', pt: 52, color: AMARILLO, contorno: TINTA, campo: 'Nombre' }),
        sticker('globo', { x: -7.4, y: 2.2, rot: -12, ancho: 2.8, editable: false }),
        sticker('globo', { x: 7.6, y: -2.6, rot: 10, ancho: 2.4, editable: false }),
      ] },
      patron: { modo: 'diagonal', espaciado_cm: 2, escala: 1, rotacion: 0, rotacionAleatoria: 0, semilla: 4 },
    }) },
  { id: 'cumple-foto-globos', ocasion: o, nombre: 'Foto entre globos',
    diseno: diseno({ ocasion: o,
      fondo: { tipo: 'color', color: '#FFF4D6' },
      motivo: { ancho_cm: 14, alto_cm: 14, capas: [
        foto({ y: -0.8, ancho: 7.5, mascara: 'circulo' }),
        sticker('globo', { x: -5, y: -4.2, rot: -14, ancho: 3.2, editable: false }),
        sticker('globo', { x: 5.2, y: -3.6, rot: 12, ancho: 3, editable: false }),
        sticker('gorro-fiesta', { x: 0.4, y: -5.4, rot: 8, ancho: 3, editable: false }),
        texto('¡Feliz cumple!', { y: 4.8, fuente: 'fredoka', pt: 30, color: ROSADO, contorno: TINTA }),
      ] },
      patron: { modo: 'diagonal', espaciado_cm: 2.5, escala: 1, rotacion: 0, rotacionAleatoria: 0, semilla: 7 },
    }) },
  { id: 'cumple-dinos', ocasion: o, nombre: 'Dinos y estrellas',
    diseno: diseno({ ocasion: o,
      fondo: { tipo: 'color', color: '#C9F26B' },
      motivo: { ancho_cm: 10, alto_cm: 9, capas: [
        sticker('dinosaurio-bebe', { x: -1.6, y: 0.6, ancho: 5.6 }),
        sticker('numero-estrella', { x: 3.2, y: -2.6, rot: 14, ancho: 2.6 }),
        sticker('pelota', { x: 3.4, y: 2.8, rot: -10, ancho: 2.2 }),
      ] },
      patron: { modo: 'diagonal', espaciado_cm: 1, escala: 1, rotacion: 0, rotacionAleatoria: 0, semilla: 9 },
    }) },
  { id: 'cumple-espacial', ocasion: o, nombre: 'Viaje espacial',
    diseno: diseno({ ocasion: o,
      fondo: { tipo: 'trama', trama: 'lunares', color: '#1F1A5C', color2: '#2E2880', escala_cm: 1.5 },
      motivo: { ancho_cm: 16, alto_cm: 10, capas: [
        sticker('cohete', { x: -5, y: -0.4, rot: 0, ancho: 5.4 }),
        sticker('numero-estrella', { x: 6.2, y: -3, rot: -8, ancho: 2.4, editable: false }),
        texto('¡Hoy se celebra', { x: 2.4, y: -0.6, fuente: 'fredoka', pt: 24, color: BLANCO }),
        texto('en grande!', { x: 2.4, y: 2.2, fuente: 'bungee', pt: 28, color: AMARILLO, contorno: TINTA }),
      ] },
      patron: { modo: 'diagonal', espaciado_cm: 2, escala: 1, rotacion: 0, rotacionAleatoria: 0, semilla: 13 },
    }) },
  { id: 'cumple-unicornio', ocasion: o, nombre: 'Unicornio y serpentinas',
    diseno: diseno({ ocasion: o,
      fondo: { tipo: 'color', color: '#FFD3E2' },
      motivo: { ancho_cm: 10, alto_cm: 10, capas: [
        sticker('unicornio', { x: -1.4, y: -0.6, ancho: 5.4 }),
        sticker('serpentina', { x: 3, y: 3, rot: -12, ancho: 3.2 }),
        sticker('numero-estrella', { x: 3.4, y: -3, rot: 10, ancho: 2 }),
      ] },
      patron: { modo: 'diagonal', espaciado_cm: 1, escala: 1, rotacion: 0, rotacionAleatoria: 0, semilla: 17 },
    }) },
  { id: 'cumple-blanco-confeti', ocasion: o, nombre: 'Fondo blanco con confeti',
    diseno: diseno({ ocasion: o,
      fondo: { tipo: 'ninguno' },
      motivo: { ancho_cm: 9, alto_cm: 9, capas: [
        sticker('torta', { x: -1.6, y: 0.8, ancho: 4.2 }),
        sticker('globo', { x: 2.6, y: -1.8, rot: 12, ancho: 2.8 }),
        sticker('serpentina', { x: 2.4, y: 2.8, rot: 20, ancho: 2.4 }),
      ] },
      patron: { modo: 'disperso', espaciado_cm: 1.5, escala: 1, rotacion: 0, rotacionAleatoria: 18, semilla: 23 },
    }) },
];
