// Don Pliego, la mascota de Donpliego (hoja de estilo v4 "clásica", aprobada 2026-12-06).
// Personaje 100 % original: su sello es el gorro de pliego doblado. Trazo parejo #1d1230, color plano dentro del trazo,
// 5 colores de personaje. SVG en texto para que lo pinten igual Astro (inicio, páginas) y Preact (el Taller).
export const POSES = ['saluda', 'pincel', 'lapiz', 'tijeras', 'camara', 'regalo'] as const;
export const EXPRESIONES = ['explica', 'feliz', 'uy'] as const;
export type Pose = (typeof POSES)[number];
export type Expresion = (typeof EXPRESIONES)[number];

const T = '#1d1230', MORADO = '#7A3FD1', NARANJA = '#FF7A1A', AMARILLO = '#FFE14D', PIEL = '#F7B98B', NARIZ = '#F0806A',
  BIGOTE = '#F4F2EA', BLANCO = '#FFFFFF', SOMBRA = '#D98F6E', OSCURO = '#4A2A80', BOLSILLO = '#FFB25C';

let n = 0;
const p = (d: string, fill = 'none', extra = '') => `<path d="${d}" fill="${fill}"${extra}/>`;
const c = (cx: number, cy: number, r: number, fill: string, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${extra}/>`;
const SIN_TRAZO = ' stroke="none"';

/** Patrón de rayas del gorro: id único por instancia (puede haber varios Don Pliego en una página). */
function rayas(id: string) {
  return `<defs><pattern id="${id}" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">`
    + `<rect width="16" height="16" fill="${AMARILLO}" stroke="none"/><rect width="6" height="16" fill="${NARANJA}" stroke="none"/></pattern></defs>`;
}

const CEJA_I = 'M100 128q12-16 34-8q-6 6-16 6q-10 0-18 2z';
const CEJA_D = 'M170 120q22-10 34 8q-8-2-18-2q-10 0-16-6z';
const CEJAS: Record<Expresion, [string, string]> = {
  explica: ['', ' transform="translate(2 -10) rotate(-8 187 120)"'],
  feliz: [' transform="translate(0 -6)"', ' transform="translate(0 -6)"'],
  uy: [' transform="rotate(14 117 124)"', ' transform="rotate(-14 187 122)"'],
};

function ojos(e: Expresion) {
  const lentes = c(124, 152, 17, BLANCO) + c(180, 152, 17, BLANCO) + p('M141 152h22');
  if (e === 'feliz') return lentes + p('M113 157q11-12 22 0M169 157q11-12 22 0', 'none', ' stroke-width="4.5"');
  const r = e === 'uy' ? 3.5 : 5, dy = e === 'uy' ? 4 : 2;
  return lentes + c(e === 'uy' ? 124 : 128, 152 + dy, r, T) + c(e === 'uy' ? 180 : 176, 152 + dy, r, T)
    + (e === 'uy' ? '' : c(130, 151, 1.6, BLANCO, SIN_TRAZO) + c(178, 151, 1.6, BLANCO, SIN_TRAZO));
}

function boca(e: Expresion) {
  if (e === 'feliz') return p('M128 222q24 28 48 0z', OSCURO) + p('M70 186l10 4M234 186l-10 4', 'none', ` stroke="${NARIZ}" stroke-width="6"`);
  if (e === 'uy') return `<ellipse cx="152" cy="231" rx="8" ry="7" fill="${T}"/>` + p('M234 108q9 11 0 18q-9-7 0-18z', BLANCO, ' stroke-width="3"');
  return p('M138 228q14 10 30 0');
}

/** Cabeza completa con gorro (orejas → cabeza → cara → gorro), en el sistema de coordenadas del cuerpo. */
function cabeza(e: Expresion, idRayas: string) {
  const [ti, td] = CEJAS[e];
  return `<ellipse cx="52" cy="160" rx="17" ry="24" fill="${PIEL}"/><ellipse cx="250" cy="160" rx="17" ry="24" fill="${PIEL}"/>`
    + p('M46 152q6 8 4 18M256 152q-6 8-4 18', 'none', ' stroke-width="3"')
    + p('M60 132Q38 84 98 82Q156 64 212 86Q264 110 248 170Q240 224 184 236Q128 248 90 228Q44 200 60 132Z', PIEL)
    + p('M70 180Q74 214 104 228Q80 226 66 200Z', SOMBRA, SIN_TRAZO)
    + p('M98 112q20-6 34 0M172 112q20-6 34 0', 'none', ' stroke-width="3"')
    + `<path d="${CEJA_I}" fill="${BIGOTE}" stroke-width="3.5"${ti}/><path d="${CEJA_D}" fill="${BIGOTE}" stroke-width="3.5"${td}/>`
    + p('M107 150L72 142M197 150L236 142', 'none', ' stroke-width="3"')
    + ojos(e)
    + p('M152 150Q186 152 182 186Q176 206 152 198Q136 190 140 172Q143 158 152 150Z', NARIZ)
    + p('M152 196Q120 178 84 200Q68 212 74 226Q90 214 108 218Q130 222 152 208Q176 222 198 218Q216 214 232 226Q238 212 222 200Q186 178 152 196Z', BIGOTE)
    + p('M108 206q10 4 20-2M176 204q10 6 20 2', 'none', ' stroke-width="2.5"')
    + boca(e)
    + p('M66 98L150 14L236 98Z', `url(#${idRayas})`)
    + p('M58 92Q150 78 244 92L238 116Q150 104 64 116Z', MORADO)
    + p('M150 14L150 92', 'none', ' stroke-width="2.5"');
}

const BRAZO_TOMA = p('M204 252Q228 246 240 230L254 240Q238 264 206 270Z', MORADO);
const MANO_D = c(250, 236, 11, PIEL);

/** Brazo derecho + herramienta de cada paso del Taller. */
const POSE: Record<Pose, string> = {
  saluda: p('M204 254L232 262L230 276L204 270Z', MORADO)
    + p('M230 262l10-14l10 14l10-14l10 14l10-14l6 8l-6 22l-10-14l-10 14l-10-14l-10 14l-10-14z', AMARILLO)
    + c(294, 246, 20, MORADO) + c(294, 246, 8, BLANCO)
    + p('M312 254Q326 272 316 296Q308 310 318 324', 'none', ` stroke="${NARANJA}" stroke-width="6"`),
  pincel: BRAZO_TOMA + p('M252 232L268 196H298', 'none', ' stroke-width="6"')
    + `<rect x="278" y="172" width="46" height="24" rx="8" fill="${NARANJA}"/>` + p('M286 184h30', 'none', ` stroke="${AMARILLO}" stroke-width="5"`) + MANO_D,
  lapiz: BRAZO_TOMA + p('M242 244L298 164L314 176L258 256Z', AMARILLO) + p('M298 164L318 146L314 176Z', PIEL)
    + p('M312 150l6-4l-1 8z', T) + p('M242 244L258 256L250 266L234 254Z', NARIZ) + MANO_D,
  tijeras: BRAZO_TOMA + p('M252 232L322 186L326 196L258 244Z', BIGOTE) + p('M252 244L324 226L324 238L256 254Z', BIGOTE)
    + c(240, 232, 10, NARANJA) + c(244, 256, 10, NARANJA) + c(258, 242, 4, T) + MANO_D,
  camara: BRAZO_TOMA + `<rect x="256" y="198" width="14" height="10" rx="2" fill="${AMARILLO}"/>`
    + `<rect x="250" y="206" width="64" height="46" rx="8" fill="${OSCURO}"/>` + c(284, 229, 15, BIGOTE) + c(284, 229, 6, T) + MANO_D,
  regalo: BRAZO_TOMA + `<rect x="246" y="204" width="62" height="52" rx="4" fill="${MORADO}"/>`
    + `<rect x="270" y="204" width="14" height="52" fill="${AMARILLO}"/><rect x="246" y="224" width="62" height="12" fill="${AMARILLO}"/>`
    + p('M277 204q-20-22-28-4q8 8 28 4zm0 0q20-22 28-4q-8 8-28 4z', AMARILLO) + MANO_D,
};

const titulo = (t: string) => `<title>${t}</title>`;

/** Don Pliego de cuerpo entero, con la herramienta de la pose. */
export function cuerpo(pose: Pose, expresion: Expresion = 'explica'): string {
  const id = `dp-rayas-${++n}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 330 400" stroke="${T}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">`
    + titulo('Don Pliego') + rayas(id)
    + p('M118 336L114 370M182 336L188 370', 'none', ' stroke-width="12"') + p('M118 336L114 370M182 336L188 370', 'none', ` stroke="${BLANCO}" stroke-width="6"`)
    + p('M113 350h8M112 360h8M183 350h8M184 360h8', 'none', ` stroke="${MORADO}" stroke-width="4"`)
    + p('M86 384Q86 366 110 366Q124 366 124 378L124 388H86Z', OSCURO) + p('M176 378Q176 366 190 366Q214 366 214 384V388H176Z', OSCURO)
    + p('M98 240Q150 224 206 240L224 336Q150 352 78 336Z', MORADO)
    + p('M100 252Q70 262 50 246L38 230Q32 218 44 214Q52 212 56 222L66 234Q82 244 104 236Z', MORADO) + p('M88 246Q72 246 64 236')
    + POSE[pose]
    + p('M116 246H186L190 284Q214 284 218 292L222 338Q150 352 82 338L86 292Q90 284 112 284Z', NARANJA)
    + p('M116 246Q112 236 104 232M186 246Q190 236 198 232')
    + p('M122 294H182L180 326H124Z', BOLSILLO)
    + p('M132 294L140 266M140 294L132 266') + c(130, 262, 5, AMARILLO) + c(142, 262, 5, AMARILLO)
    + `<rect x="150" y="270" width="12" height="26" rx="2" fill="${AMARILLO}"/>` + c(172, 284, 9, MORADO) + c(172, 284, 3, BLANCO)
    + c(122, 256, 4, AMARILLO) + c(180, 256, 4, AMARILLO)
    + cabeza(expresion, id)
    + p('M20 228Q16 206 28 206Q34 206 34 218L36 192Q38 184 44 186Q50 188 48 198L46 228Q44 244 30 244Q20 242 20 228Z', PIEL)
    + '</svg>';
}

/** Solo la cabeza con gorro (ícono, avatar del globo de diálogo). */
export function cara(expresion: Expresion = 'explica'): string {
  const id = `dp-rayas-${++n}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="30 6 240 244" stroke="${T}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">`
    + titulo('Don Pliego') + rayas(id) + cabeza(expresion, id) + '</svg>';
}
