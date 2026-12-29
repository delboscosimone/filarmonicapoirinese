import { useId } from 'react';

// Cucitura dei tiranti della gran cassa: corde in tensione che si incrociano a V.
// Solo sul bordo superiore dei pannelli .manifesto a tutta larghezza, in cima al footer e nel Divisore dell'editor.
// Colori dalle variabili del tema (con style), così segue l'editor.
export default function Tiranti() {
  const id = `tiranti-${useId().replace(/:/g, '')}`;
  return (
    <svg aria-hidden="true" focusable="false" width="100%" height="16" className="block"
      style={{ background: 'rgb(var(--c-sfondo))' }}>
      <defs>
        <pattern id={id} width="24" height="16" patternUnits="userSpaceOnUse">
          <path d="M0 13 L12 3 L24 13" fill="none" strokeWidth="2" strokeLinecap="round"
            style={{ stroke: 'rgb(var(--c-oro))' }} />
        </pattern>
      </defs>
      <rect width="100%" height="16" fill={`url(#${id})`} />
    </svg>
  );
}
