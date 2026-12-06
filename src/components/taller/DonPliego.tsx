// Don Pliego en las islas Preact (mismo SVG que DonPliego.astro).
import { useMemo } from 'preact/hooks';
import { cuerpo, cara, type Pose, type Expresion } from '../../lib/donpliego/arte.ts';

export default function DonPliego({ pose = 'saluda', expresion = 'explica', tam = 120, soloCara = false, titulo = 'Don Pliego' }:
  { pose?: Pose; expresion?: Expresion; tam?: number; soloCara?: boolean; titulo?: string }) {
  const svg = useMemo(() => (soloCara ? cara(expresion) : cuerpo(pose, expresion)), [pose, expresion, soloCara]);
  return <span class="don-pliego" {...(titulo ? { role: 'img', 'aria-label': titulo } : { 'aria-hidden': 'true' })} style={{ display: 'inline-block', inlineSize: `${tam}px`, lineHeight: 0 }} dangerouslySetInnerHTML={{ __html: svg }} />;
}
