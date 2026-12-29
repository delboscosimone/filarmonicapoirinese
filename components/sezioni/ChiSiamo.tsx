import { Paragrafi } from './Paragrafi';

export interface ChiSiamoProps {
  titolo: string;
  testo: string; // paragrafi separati da una riga vuota; {direttore} viene sostituito
}

export const chiSiamoDefault: ChiSiamoProps = {
  titolo: 'Più di duecento anni di banda',
  testo: `Siamo musicisti di ogni età: ci troviamo per provare, per suonare alle feste del paese e per stare insieme.`,
};

export default function ChiSiamo({ titolo, testo, direttore }: ChiSiamoProps & { direttore: string }) {
  const dati = [
    { quando: '1810', cosa: 'nasce la banda a Poirino' },
    { quando: '2010', cosa: 'festeggiamo i duecento anni' },
    // un direttore salvato vuoto non lascia la frase a metà
    ...(direttore.trim() ? [{ quando: 'Oggi', cosa: `ci dirige il Maestro ${direttore.trim()}` }] : []),
    { quando: 'A.P.S.', cosa: 'associazione di promozione sociale a Poirino' },
  ];
  return (
    <section id="chi-siamo" className="notte sezione">
      <div className="contenitore lg:grid lg:grid-cols-12 lg:gap-12 lg:items-start">
        <div className="lg:col-span-6">
          <p className="etichetta text-gold">Chi siamo</p>
          <h2 className="titolo-sezione">{titolo}</h2>
          <Paragrafi testo={testo.replaceAll('{direttore}', direttore)} className="testo-corrente mt-4" />
        </div>
        {/* i fatti stanno qui, non nel paragrafo. Una griglia sola: la colonna delle date si allarga quanto «A.P.S.»; dd sulla linea di base della data */}
        <dl className="mt-10 lg:mt-0 lg:col-start-7 lg:col-span-6 grid grid-cols-[minmax(6.5rem,max-content)_1fr] gap-x-4 gap-y-8 items-baseline">
          {dati.map(({ quando, cosa }) => (
            <div key={quando} className="contents">
              <dt className="data-grande [overflow-wrap:normal]">{quando}</dt>
              <dd className="text-cream/85 text-[1.0625rem] leading-normal">{cosa}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
