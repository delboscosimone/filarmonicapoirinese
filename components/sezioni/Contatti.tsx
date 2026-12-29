import { WhatsappLogo } from '@phosphor-icons/react/dist/ssr';
import type { BandinaContact } from '@/lib/types';
import ModuloIscrizione from '../ModuloIscrizione';
import { whatsappUrl } from '@/lib/whatsapp';

export interface ContattiProps { titolo: string; testo: string; titoloLibero: string }

export const contattiDefault: ContattiProps = {
  titolo: 'Manca la tua parte',
  testo: 'Scrivici su WhatsApp. Dicci chi sei e cosa ti piacerebbe suonare: il messaggio lo prepariamo noi, tu devi solo premere invia. I più giovani partono dalla Bandina, gli altri entrano direttamente nella Filarmonica.',
  titoloLibero: 'Preferisci scrivere tu?',
};

export default function Contatti({ titolo, testo, titoloLibero, contatti }: ContattiProps & { contatti: BandinaContact[] }) {
  return (
    <section id="contatti" className="notte sezione">
      {/* telefono: titolo, testo, scheda, contatti liberi (i social sono nel footer subito sotto); da 1024px la scheda va a destra su due righe */}
      <div className="contenitore grid gap-y-10 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-12">
        <div className="lg:col-span-5">
          <p className="etichetta text-gold">Scrivici</p>
          <h2 className="titolo-sezione">{titolo}</h2>
          <p className="testo-corrente mt-4">{testo}</p>
        </div>

        <div className="lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
          <ModuloIscrizione contatti={contatti} />
        </div>

        <div className="lg:col-span-5 lg:row-start-2">
          {contatti.length > 0 && (
            <>
              <h3 className="titolo-card mb-2">{titoloLibero}</h3>
              <span id="contatti-nuova-scheda" hidden>Si apre WhatsApp in una nuova scheda</span>
              <ul>
                {contatti.map(c => (
                  <li key={c.id}>
                    <a href={whatsappUrl(c.phone, c.message)} target="_blank" rel="noopener noreferrer"
                      aria-describedby="contatti-nuova-scheda"
                      className="contatto-libero">
                      <span aria-hidden="true"
                        className="flex items-center justify-center w-11 h-11 rounded-full shrink-0 bg-red font-display font-extrabold text-2xl leading-none text-[rgb(var(--t-calce))]">
                        {c.name.trim().charAt(0).toUpperCase()}
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="contatto-libero-nome block font-bold text-[1.0625rem] leading-snug">{c.name}</span>
                        {c.role && <><span className="sr-only">, </span><span className="piccolo block text-muted">{c.role}</span></>}
                      </span>
                      <span aria-hidden="true" className="flex items-center justify-center w-12 h-12 rounded-full shrink-0 bg-whatsapp text-[rgb(255_255_255)]">
                        <WhatsappLogo size={24} weight="fill" />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
