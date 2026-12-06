// Estallido corto de challa (≈1,4 s) para los momentos de celebración del Taller: solo transform/opacity,
// con la Web Animations API; nada con prefers-reduced-motion. Las piezas se quitan al terminar.
const COLORES = ['--dp-morado', '--dp-turquesa', '--dp-rosado', '--dp-amarillo', '--dp-verde', '--dp-celeste'];

export function estallido(n = 28): void {
  if (typeof window === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const capa = document.createElement('div');
  capa.setAttribute('aria-hidden', 'true');
  capa.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:60;overflow:hidden';
  document.body.append(capa);
  const x0 = innerWidth / 2, y0 = innerHeight * 0.35;
  const fin = Array.from({ length: n }, (_, i) => {
    const p = document.createElement('i');
    const redondo = i % 3 === 0;
    p.style.cssText = `position:absolute;left:${x0}px;top:${y0}px;width:${redondo ? 9 : 8}px;height:${redondo ? 9 : 13}px;`
      + `border-radius:${redondo ? '50%' : '2px'};background:var(${COLORES[i % COLORES.length]})`;
    capa.append(p);
    const ang = (i / n) * Math.PI * 2 + Math.random() * 0.4, v = 90 + Math.random() * 140;
    const dx = Math.cos(ang) * v, dy = Math.sin(ang) * v - 60;
    return p.animate([
      { transform: 'translate3d(0,0,0) rotate(0deg)', opacity: 1 },
      { transform: `translate3d(${dx}px,${dy}px,0) rotate(${200 + Math.random() * 300}deg)`, opacity: 1, offset: 0.45 },
      { transform: `translate3d(${dx * 1.25}px,${dy + 260}px,0) rotate(${500 + Math.random() * 300}deg)`, opacity: 0 },
    ], { duration: 1300 + Math.random() * 300, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }).finished;
  });
  Promise.allSettled(fin).then(() => capa.remove());
}
