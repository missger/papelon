// Don Pliego hablando: su pose según el paso y un globo de diálogo que se anuncia a lectores de pantalla.
import type { ComponentChildren } from 'preact';
import DonPliego from './DonPliego.tsx';
import type { Pose, Expresion } from '../../lib/donpliego/arte.ts';

export default function Globo({ pose, expresion = 'explica', children }: { pose: Pose; expresion?: Expresion; children: ComponentChildren }) {
  return (
    <div class="t-globo">
      <DonPliego pose={pose} expresion={expresion} tam={68} titulo="" />
      <p class="globo t-globo-texto" aria-live="polite">{children}</p>
    </div>
  );
}
