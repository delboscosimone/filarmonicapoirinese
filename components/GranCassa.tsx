import { useId } from 'react';

// La gran cassa vista di fronte: cerchio rosso, pelle scura, dieci tiranti in ottone, stemma al centro.
// Solo decorativa (aria-hidden): il nome vero resta nell'h1. Usa solo le variabili del tema, quindi segue l'editor.
// Larghezza decisa dal genitore con la classe (es. w-[112px] md:w-[200px]).
export function GranCassa({ className, scritte = true, animata = false }: {
  className?: string;
  scritte?: boolean;
  animata?: boolean;
}) {
  const id = useId().replace(/:/g, '');
  const pelle = `pelle-${id}`, arcoSu = `arco-su-${id}`, arcoGiu = `arco-giu-${id}`;
  const scritta = { fill: 'rgb(var(--c-crema))', fontFamily: 'var(--f-titoli)', fontWeight: 800, fontSize: 26, letterSpacing: '0.06em' };

  return (
    <svg viewBox="0 0 400 400" aria-hidden="true" focusable="false"
      className={`gran-cassa${animata ? ' gran-cassa-animata' : ''}${className ? ` ${className}` : ''}`}>
      <defs>
        <radialGradient id={pelle}>
          <stop offset="0%" style={{ stopColor: 'rgb(var(--c-sfondo))' }} />
          <stop offset="100%" style={{ stopColor: 'rgb(var(--c-superficie))' }} />
        </radialGradient>
        {/* arco sopra in senso orario, arco sotto al contrario: tutte e due le scritte si leggono dritte */}
        {/* raggi diversi: sopra le lettere crescono verso il filetto (132 + ~19), sotto verso il centro (baseline 153):
            tutte e due restano a ~15 dal filetto a 166 */}
        <path id={arcoSu} d="M68 200 A132 132 0 0 1 332 200" />
        <path id={arcoGiu} d="M47 200 A153 153 0 0 0 353 200" />
      </defs>

      <circle cx="200" cy="200" r="196" style={{ fill: 'rgb(var(--c-rosso))', stroke: 'rgb(var(--c-oro))', strokeWidth: 4 }} />
      <circle cx="200" cy="200" r="166" style={{ fill: `url(#${pelle})`, stroke: 'rgb(var(--c-oro))', strokeWidth: 3 }} />

      {Array.from({ length: 10 }, (_, i) => (
        <g key={i} className="gran-cassa-tirante" transform={`rotate(${i * 36} 200 200)`}
          style={{ '--i': i } as React.CSSProperties}>
          <rect x="194" y="5" width="12" height="28" rx="3" style={{ fill: 'rgb(var(--c-oro))' }} />
          <circle cx="200" cy="19" r="2.5" style={{ fill: 'rgb(var(--c-sfondo))' }} />
        </g>
      ))}

      {/* <image> non passa da next/image: si chiede a mano la versione ottimizzata (WebP/AVIF, 384px: nitida anche su retina a 1440) invece del PNG da 187 KB */}
      {/* solo la lira: il logo è 484x528 e sotto y 460 c'è la scritta corsiva, che ripeterebbe l'arco (l'svg interno taglia) */}
      <svg x="132" y="135" width="136" height="129" viewBox="0 0 484 460">
        <image href="/_next/image?url=%2Flogo-filarmonica-trasparente.png&w=384&q=75" width="484" height="528" />
      </svg>

      {scritte && (
        <g className="gran-cassa-scritte" style={scritta} textAnchor="middle">
          <text><textPath href={`#${arcoSu}`} startOffset="50%">FILARMONICA POIRINESE</textPath></text>
          <text><textPath href={`#${arcoGiu}`} startOffset="50%">DAL 1810</textPath></text>
        </g>
      )}
    </svg>
  );
}
