import Link from 'next/link';
import { GranCassa } from '@/components/GranCassa';

export interface HeroProps {
  sopratitolo: string;
  titolo1: string;
  titolo2: string;
  testo: string; // restare sotto i 105 caratteri, se no a 360x640 i pulsanti escono dalla prima schermata
  bottone1: string;
  bottone2: string;
}

export const heroDefault: HeroProps = {
  sopratitolo: 'La banda di Poirino, dal 1810',
  titolo1: 'Filarmonica',
  titolo2: 'Poirinese',
  testo: 'Suoniamo alle feste di Poirino, in piazza e in chiesa. Hai voglia di suonare? C’è posto anche per te.',
  bottone1: 'Voglio suonare',
  bottone2: 'Foto e video',
};

// Sotto i 400px i pulsanti sono in due colonne strette: px-3 fa stare «Voglio suonare» su una riga a 360px; un'etichetta più lunga va a capo invece di uscire
const STRETTO = 'w-full px-4 max-[399px]:px-3 max-[399px]:whitespace-normal max-[399px]:text-center max-[399px]:leading-tight min-[400px]:px-6 lg:w-auto';

export default function Hero(p: HeroProps) {
  return (
    <section id="home"
      className="notte relative overflow-hidden pt-[calc(var(--alt-header)+16px)] pb-10 md:pb-16 lg:[--alone:72%_45%]"
      style={{ background: 'radial-gradient(60% 45% at var(--alone, 50% 18%), rgb(var(--c-superficie)) 0%, transparent 70%), rgb(var(--c-sfondo))' }}>
      <div className="contenitore grid lg:grid-cols-12 lg:gap-12 items-center lg:min-h-[min(100svh,860px)]">
        {/* telefono in orizzontale e zoom alto: senza gran cassa titolo e pulsanti stanno nel primo schermo */}
        <div className="lg:col-start-8 lg:col-span-5 lg:row-start-1 [@media(max-width:1023px)_and_(max-height:500px)]:hidden">
          <GranCassa animata className="block w-[112px] md:w-[200px] lg:w-[min(34vw,480px)] mx-auto" />
        </div>
        <div className="lg:col-start-1 lg:col-span-7 lg:row-start-1 text-center lg:text-left">
          <div className="entra-1">
            {/* Big Shoulders: lo zero pieno, uguale al «DAL 1810» della gran cassa (Atkinson lo barra) */}
            <p className="font-display font-bold text-gold text-[1.375rem] md:text-[1.625rem] leading-tight mt-4 lg:mt-0">{p.sopratitolo}</p>
            <h1 className="titolo-hero text-cream mt-1">
              {p.titolo1}
              <br />
              {p.titolo2}
            </h1>
          </div>
          <p className="entra-2 testo-corrente mt-4 mx-auto max-w-[34ch] lg:mx-0 lg:max-w-[52ch]">{p.testo}</p>
          <div className="entra-3 mt-5 lg:mt-8 grid grid-cols-2 gap-3 min-[400px]:grid-cols-[auto_auto] min-[400px]:justify-center lg:flex lg:justify-start lg:gap-4">
            <a href="#contatti" className={`btn-red ${STRETTO}`}>{p.bottone1}</a>
            <Link href="/galleria" className={`btn-outline ${STRETTO}`}>{p.bottone2}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
