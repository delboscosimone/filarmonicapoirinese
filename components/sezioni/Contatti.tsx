import { WhatsappLogo } from '@phosphor-icons/react/dist/ssr';
import type { BandinaContact } from '@/lib/types';
import ModuloIscrizione from '../ModuloIscrizione';
import { whatsappUrl } from '@/lib/whatsapp';
import Social from '../Social';

export interface ContattiProps { titolo: string; testo: string; titoloLibero: string }

export const contattiDefault: ContattiProps = {
  titolo: 'Vieni a suonare con noi',
  testo: 'Ragazzi o adulti, principianti o già musicisti: c’è posto per tutti. I più giovani iniziano nella Bandina, gli altri entrano direttamente nella Filarmonica. Compila qui sotto e il messaggio WhatsApp è già pronto.',
  titoloLibero: 'Preferisci scrivere tu?',
};

export default function Contatti({ titolo, testo, titoloLibero, contatti }: ContattiProps & { contatti: BandinaContact[] }) {
  return (
    <section id="contatti" className="py-24 md:py-32 bg-surface scroll-mt-16">
      <div className="max-w-3xl mx-auto px-5">
        <h2 className="titolo-sezione mb-5">{titolo}</h2>
        <p className="testo-corrente text-cream/75 mb-10">{testo}</p>

        <ModuloIscrizione contatti={contatti} />

        {contatti.length > 0 && (
          <div className="mt-14">
            <h3 style={{ fontFamily: 'var(--f-titoli)', fontSize: '1.4rem', color: 'rgb(var(--c-crema))' }} className="mb-5">{titoloLibero}</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              {contatti.map(c => (
                <a key={c.id} href={whatsappUrl(c.phone, c.message)} target="_blank" rel="noopener noreferrer"
                  className="contatto-libero flex items-center gap-4 rounded-md border border-border bg-bg p-5">
                  <span className="flex items-center justify-center w-12 h-12 rounded-full shrink-0"
                    style={{ background: 'rgba(37,211,102,0.12)', color: '#25D366' }}>
                    <WhatsappLogo size={26} weight="fill" />
                  </span>
                  <span>
                    <span className="block" style={{ fontFamily: 'var(--f-titoli)', fontSize: '1.15rem', color: 'rgb(var(--c-crema))' }}>{c.name}</span>
                    {c.role && <span className="block text-muted" style={{ fontSize: '0.98rem' }}>{c.role}</span>}
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}

        <div className="mt-16">
          <Social />
        </div>
      </div>
    </section>
  );
}
