import type { CSSProperties } from 'react';
import { MaskHappy, Sun, Flag, UsersThree, Snowflake, Church } from '@phosphor-icons/react/dist/ssr';
import Tiranti from '../Tiranti';

export const ICONE_ATTIVITA = { MaskHappy, Sun, Flag, UsersThree, Snowflake, Church } as const;
export type NomeIcona = keyof typeof ICONE_ATTIVITA;

export interface VoceAttivita { icona: NomeIcona; titolo: string; testo: string }
export interface AttivitaProps { titolo: string; voci: VoceAttivita[] }

export const attivitaDefault: AttivitaProps = {
  titolo: 'Il nostro anno',
  voci: [
    { icona: 'MaskHappy', titolo: 'Carnevale di Poirino', testo: 'Accompagniamo il corteo dei carri fino in Piazza Italia, quando Barba Pero e Magna Danda ricevono le chiavi della città.' },
    { icona: 'Flag', titolo: '25 aprile e feste del paese', testo: 'Suoniamo alla Festa della Liberazione e alle feste civili e religiose di Poirino.' },
    { icona: 'Sun', titolo: 'Concerto d’estate', testo: 'D’estate ci trovi in Piazza Europa per il nostro concerto all’aperto.' },
    { icona: 'UsersThree', titolo: 'Raduni bandistici', testo: 'Ai raduni suoniamo insieme ad altre bande, e ogni volta si impara qualcosa.' },
    { icona: 'Snowflake', titolo: 'Santa Cecilia e Natale', testo: 'A fine anno festeggiamo Santa Cecilia, patrona dei musicisti, e suoniamo il concerto di Natale.' },
  ],
};

// Il percorso del corteo (decorativo), da centro a centro dei cerchi: niente coda oltre l'ultima tappa.
// Da 1024px una linea orizzontale sull'ol: finisce al centro dell'ultima colonna (gap 24px, cerchio 48px).
const LINEA = "lg:before:pointer-events-none lg:before:absolute lg:before:content-[''] lg:before:border-dashed lg:before:border-red "
  + 'lg:before:left-6 lg:before:right-[calc((100%_+_24px)/var(--colonne)_-_48px)] lg:before:top-[23px] lg:before:border-t-[3px]';
// Sotto i 1024px un tratto verticale per ogni tappa tranne l'ultima, dal centro del suo cerchio a quello del successivo.
const TRATTO = "before:pointer-events-none before:absolute before:content-[''] before:border-dashed before:border-red "
  + 'before:-left-[41px] before:top-6 before:-bottom-6 before:border-l-[3px] lg:before:hidden';

export default function Attivita({ titolo, voci }: AttivitaProps) {
  // Più di 5 tappe: due righe da 3.
  const colonne = voci.length > 5 ? 3 : Math.max(voci.length, 1);
  return (
    <>
      <Tiranti />
      <section id="attivita" className="manifesto sezione">
        <div className="contenitore">
          <p className="etichetta text-gold">Attività</p>
          <h2 className="titolo-sezione">{titolo}</h2>
          <ol
            className={`relative mt-8 pl-16 lg:grid lg:gap-6 lg:pl-0 lg:[grid-template-columns:repeat(var(--colonne),minmax(0,1fr))] ${LINEA}`}
            style={{ '--colonne': colonne } as CSSProperties}
          >
            {voci.map((v, i) => {
              const Icona = ICONE_ATTIVITA[v.icona] ?? Sun;
              return (
                <li key={i} className={`relative pb-8 last:pb-0 lg:pb-0 ${i < voci.length - 1 ? TRATTO : ''}`}>
                  <span className="absolute -left-16 top-0 flex h-12 w-12 items-center justify-center rounded-full bg-red text-[rgb(var(--t-calce))] lg:static lg:mb-5">
                    <Icona size={24} aria-hidden="true" />
                  </span>
                  <h3 className="titolo-card pt-2.5 lg:pt-0 lg:min-h-[2lh]">{v.titolo}</h3>
                  <p className="mt-2 text-base leading-[1.55] text-cream/85">{v.testo}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>
    </>
  );
}
