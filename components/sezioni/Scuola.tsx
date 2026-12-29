import { ChatCircleDots } from '@phosphor-icons/react/dist/ssr';
import Tiranti from '../Tiranti';
import { IconaStrumento, STRUMENTI } from '../strumenti';

export interface ScuolaProps {
  titolo: string; testo: string; bottone: string;
  // Riquadro «In pratica»: ogni riga compare solo se il campo è pieno. I valori li dà l'associazione: mai inventarli.
  praticaEta?: string; praticaQuando?: string; praticaSede?: string; praticaQuota?: string;
}

export const scuolaDefault: ScuolaProps = {
  titolo: 'Che cosa vuoi suonare?',
  testo: 'Chitarra, sax, percussioni, pianoforte, flauto, tromba, clarinetto, e anche lezioni di canto. Scegli quello che ti piace e ti prepariamo il messaggio. Non serve saper già suonare: si parte anche da zero.',
  bottone: 'Chiedi informazioni',
  praticaEta: 'Bambini, ragazzi e adulti.', // il limite della Bandina sta nella sua sezione e nel modulo
  praticaQuando: '',
  praticaSede: '',
  praticaQuota: '',
};

// Le pagine salvate prima di questi campi non li hanno (undefined): prendono il default; un campo svuotato dall'editor sparisce
function righePratica(p: ScuolaProps) {
  const v = (k: 'praticaEta' | 'praticaQuando' | 'praticaSede' | 'praticaQuota') => (p[k] ?? scuolaDefault[k] ?? '').trim();
  return [
    { chi: 'Età', cosa: v('praticaEta') },
    { chi: 'Prove e lezioni', cosa: v('praticaQuando') },
    { chi: 'Dove', cosa: v('praticaSede'), mappa: true },
    { chi: 'Quota', cosa: v('praticaQuota') },
  ].filter(r => r.cosa);
}

// La sede apre la mappa, il resto è testo
function Valore({ r }: { r: ReturnType<typeof righePratica>[number] }) {
  return r.mappa ? (
    <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.cosa)}`}
      target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 decoration-2 decoration-gold">
      {r.cosa}<span className="sr-only"> (apre la mappa in una nuova scheda)</span>
    </a>
  ) : <>{r.cosa}</>;
}

export default function Scuola(p: ScuolaProps) {
  const pratica = righePratica(p);
  return (
    <>
      <Tiranti />
      <section id="scuola" className="manifesto sezione">
        <div className="contenitore lg:grid lg:grid-cols-12 lg:gap-x-12 lg:items-start">
          <div className="lg:col-span-5">
            <p className="etichetta text-gold">Scuola di musica</p>
            <h2 className="titolo-sezione">{p.titolo}</h2>
            <p className="testo-corrente mt-4">{p.testo}</p>
            {/* una riga sola (oggi solo l'età) non regge un titolo e un filetto: testo piccolo sotto il paragrafo */}
            {pratica.length === 1 && (
              <p className="piccolo mt-4 text-cream/85">{pratica[0].chi}: <Valore r={pratica[0]} /></p>
            )}
          </div>
          {/* data-strumento lo legge ModuloIscrizione per preselezionare lo strumento */}
          <ul className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:grid-cols-2">
            {STRUMENTI.map(nome => (
              <li key={nome} className="min-w-0">
                <a href="#contatti" data-strumento={nome} className="tasto-strumento">
                  <IconaStrumento nome={nome} size={32} />
                  <span>{nome}</span>
                </a>
              </li>
            ))}
          </ul>
          {pratica.length > 1 && (
            <div className="mt-8 lg:col-span-5 border-t-2 border-cream/20 pt-5">
              <h3 className="titolo-card">In pratica</h3>
              <dl className="mt-3 grid gap-y-3">
                {pratica.map(r => (
                  <div key={r.chi}>
                    <dt className="etichetta">{r.chi}</dt>
                    <dd className="text-cream/85 text-[1.0625rem] leading-normal">
                      <Valore r={r} />
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
          <div className="mt-8 lg:col-span-5">
            <a href="#contatti" className="btn-scuro">
              <ChatCircleDots size={20} aria-hidden="true" />
              {p.bottone}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
