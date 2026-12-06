// Tipografías del laboratorio (todas OFL). Las mismas en el navegador y en el servidor.
export const FUENTES = [
  { id: 'bricolage', nombre: 'Grotesca', familia: 'Bricolage Grotesque Variable', paquete: '@fontsource-variable/bricolage-grotesque' },
  { id: 'pacifico', nombre: 'Pincel', familia: 'Pacifico', paquete: '@fontsource/pacifico' },
  { id: 'bungee', nombre: 'Letrero', familia: 'Bungee', paquete: '@fontsource/bungee' },
  { id: 'caveat', nombre: 'A mano', familia: 'Caveat', paquete: '@fontsource/caveat' },
  { id: 'fredoka', nombre: 'Redonda', familia: 'Fredoka', paquete: '@fontsource/fredoka' },
  { id: 'navidad', nombre: 'Navideña', familia: 'Mountains of Christmas', paquete: '@fontsource/mountains-of-christmas' },
] as const;

export type FuenteId = (typeof FUENTES)[number]['id'];
export const FUENTE_IDS = FUENTES.map((f) => f.id) as [FuenteId, ...FuenteId[]];
export const familiaDe = (id: FuenteId): string => FUENTES.find((f) => f.id === id)?.familia ?? FUENTES[0].familia;
