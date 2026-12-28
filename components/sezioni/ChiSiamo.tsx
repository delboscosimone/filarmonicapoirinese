import { Columns, Scroll, MusicNotesSimple, MapPin } from '@phosphor-icons/react/dist/ssr';
import { Paragrafi } from './Paragrafi';

export interface ChiSiamoProps {
  titolo: string;
  testo: string; // paragrafi separati da una riga vuota; {direttore} viene sostituito
}

export const chiSiamoDefault: ChiSiamoProps = {
  titolo: 'Più di 200 anni di musica',
  testo: `La Filarmonica Poirinese è nata nel 1810 ed è una delle bande più antiche del Piemonte. Da allora non abbiamo mai smesso di suonare per Poirino.

Nel 2010 abbiamo festeggiato i nostri primi duecento anni, insieme a tutte le generazioni di musicisti poirinesi che sono passate di qui.

Oggi ci dirige il Maestro {direttore}. Suoniamo alle feste del paese, alle cerimonie civili e religiose e in concerto, e ci divertiamo ancora come il primo giorno.

Siamo un'associazione di promozione sociale (A.P.S.) con sede a Poirino: chiunque ami la musica, giovane o meno giovane, qui trova posto.`,
};

export default function ChiSiamo({ titolo, testo, direttore }: ChiSiamoProps & { direttore: string }) {
  const dati = [
    { Icona: Columns, valore: '1810', label: 'l’anno in cui è nata la banda' },
    { Icona: Scroll, valore: '200+', label: 'anni di storia' },
    { Icona: MusicNotesSimple, valore: `M° ${direttore}`, label: 'direttore' },
    { Icona: MapPin, valore: 'Poirino', label: 'provincia di Torino' },
  ];
  return (
    <section id="chi-siamo" className="py-24 md:py-32 bg-surface relative overflow-hidden scroll-mt-16">
      <div className="max-w-6xl mx-auto px-5 grid md:grid-cols-[1.2fr_1fr] gap-14 md:gap-20 items-start">
        <div>
          <h2 className="titolo-sezione mb-8">{titolo}</h2>
          <Paragrafi testo={testo.replaceAll('{direttore}', direttore)} className="testo-corrente text-cream/85" />
        </div>
        <dl className="grid grid-cols-2 gap-px bg-border border border-border rounded-md overflow-hidden md:mt-4">
          {dati.map(({ Icona, valore, label }) => (
            <div key={label} className="bg-bg p-6 flex flex-col gap-3">
              <Icona size={34} weight="light" className="text-gold" aria-hidden="true" />
              <dd style={{ fontFamily: 'var(--f-titoli)', fontSize: '1.35rem', color: 'rgb(var(--c-crema))', lineHeight: 1.2 }}>{valore}</dd>
              <dt className="text-muted" style={{ fontFamily: 'var(--f-testo)', fontSize: '1rem' }}>{label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
