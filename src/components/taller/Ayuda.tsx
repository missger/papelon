// Ayuda de gestos sobre el lienzo: aparece una vez (ayudaVista) y se va al tocarla o a los 5 s.
import { useEffect } from 'preact/hooks';

export default function Ayuda({ onCerrar }: { onCerrar: () => void }) {
  useEffect(() => { const t = setTimeout(onCerrar, 5000); return () => clearTimeout(t); }, []);
  return (
    <button type="button" class="t-ayuda" onClick={onCerrar}>
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V11m0-.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-.5a6 6 0 0 1-4.6-2.2L4.5 15.5a1.5 1.5 0 0 1 2.3-1.9L9 16" />
      </svg>
      Arrastra para mover · pellizca para agrandar
    </button>
  );
}
