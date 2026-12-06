// Respaldo de reveals para navegadores sin scroll-driven animations (Safari ≤18, Firefox).
// Solo este script oculta contenido (clase .reveal-on): si no carga, todo queda visible.
let io: IntersectionObserver | undefined;

function activar() {
  io?.disconnect();
  const soporta = CSS.supports('animation-timeline: view()');
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (soporta || reducido || !('IntersectionObserver' in window)) return;

  io = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io?.unobserve(e.target);
        }
      }
    },
    { rootMargin: '0px 0px -10% 0px' },
  );
  document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-visible)').forEach((el) => io!.observe(el));
  document.documentElement.classList.add('reveal-on');
}

document.addEventListener('astro:page-load', activar);
document.addEventListener('astro:before-swap', () => io?.disconnect());
