import { MaskHappy, Sun, Flag, UsersThree, Snowflake, Church } from '@phosphor-icons/react/dist/ssr';

export const ICONE_ATTIVITA = { MaskHappy, Sun, Flag, UsersThree, Snowflake, Church } as const;
export type NomeIcona = keyof typeof ICONE_ATTIVITA;

export interface VoceAttivita { icona: NomeIcona; titolo: string; testo: string }
export interface AttivitaProps { titolo: string; voci: VoceAttivita[] }

export const attivitaDefault: AttivitaProps = {
  titolo: 'Dove ci trovate durante l’anno',
  voci: [
    { icona: 'MaskHappy', titolo: 'Carnevale di Poirino', testo: 'Accompagniamo il corteo dei carri fino in Piazza Italia, quando Barba Pero e Magna Danda ricevono le chiavi della città.' },
    { icona: 'Sun', titolo: 'Concerto d’estate', testo: 'In Piazza Europa, il concerto più atteso dell’estate: si va dal pop ai grandi classici.' },
    { icona: 'Flag', titolo: '25 aprile e feste del paese', testo: 'Ci siamo alle cerimonie civili e religiose: Festa della Liberazione, festa patronale e ogni momento importante per Poirino.' },
    { icona: 'UsersThree', titolo: 'Raduni bandistici', testo: 'Organizziamo raduni e ci andiamo volentieri: giornate di musica con bande da tutto il Piemonte.' },
    { icona: 'Snowflake', titolo: 'Concerto di Natale', testo: 'Ogni dicembre un concerto speciale, tra piazze e chiese, per farci gli auguri a suon di musica.' },
  ],
};

export default function Attivita({ titolo, voci }: AttivitaProps) {
  return (
    <section id="attivita" className="py-24 md:py-32 bg-surface scroll-mt-16">
      <div className="max-w-5xl mx-auto px-5">
        <h2 className="titolo-sezione mb-14 max-w-xl">{titolo}</h2>
        <ul className="divide-y divide-border border-y border-border">
          {voci.map(v => {
            const Icona = ICONE_ATTIVITA[v.icona] ?? Sun;
            return (
              <li key={v.titolo} className="grid grid-cols-[auto_1fr] md:grid-cols-[auto_16rem_1fr] gap-x-6 gap-y-2 py-7 items-start">
                <span className="flex items-center justify-center w-14 h-14 rounded-full border border-gold/40 text-gold row-span-2 md:row-span-1">
                  <Icona size={30} weight="light" aria-hidden="true" />
                </span>
                <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.3rem', color: '#F0EBE0', lineHeight: 1.25 }} className="md:pt-3">
                  {v.titolo}
                </h3>
                <p className="text-cream/70 md:pt-3" style={{ fontFamily: 'EB Garamond, serif', fontSize: '1.08rem', lineHeight: 1.6 }}>
                  {v.testo}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
