import { IconaStrumento, STRUMENTI } from '../strumenti';

export interface ScuolaProps { titolo: string; testo: string; bottone: string }

export const scuolaDefault: ScuolaProps = {
  titolo: 'Scuola di musica',
  testo: 'Lezioni per bambini, ragazzi e adulti, anche se non hai mai preso in mano uno strumento. Scegli cosa ti piace e scrivici: ti diciamo giorni, orari e insegnanti.',
  bottone: 'Chiedi informazioni',
};

export default function Scuola(p: ScuolaProps) {
  return (
    <section id="scuola" className="py-24 md:py-32 relative overflow-hidden scroll-mt-16"
      style={{ background: 'radial-gradient(ellipse at 15% 0%, #1f0606 0%, rgb(var(--c-sfondo)) 60%)' }}>
      <div className="max-w-6xl mx-auto px-5">
        <div className="max-w-2xl">
          <h2 className="titolo-sezione mb-6">{p.titolo}</h2>
          <p className="testo-corrente text-cream/80">{p.testo}</p>
        </div>
        <ul className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {STRUMENTI.map(nome => (
            <li key={nome}>
              <a href={`#contatti`} data-strumento={nome}
                className="strumento flex flex-col items-center justify-center gap-3 aspect-[5/4] rounded-md border border-border bg-surface/60 text-gold">
                <IconaStrumento nome={nome} size={42} />
                <span style={{ fontFamily: 'var(--f-titoli)', fontSize: '1.1rem', color: 'rgb(var(--c-crema))' }}>{nome}</span>
              </a>
            </li>
          ))}
        </ul>
        <a href="#contatti" className="btn-red mt-10">{p.bottone}</a>
      </div>
    </section>
  );
}
