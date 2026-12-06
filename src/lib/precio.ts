/** "$ 12.990" — formato chileno de la carta. */
export function formatoPrecio(n: number): string {
  return '$ ' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
