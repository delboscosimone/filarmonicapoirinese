import Image from 'next/image';
import { Paragrafi } from './Paragrafi';

export interface BandinaProps {
  titolo: string;
  testo: string;
  bottone: string;
}

export const bandinaDefault: BandinaProps = {
  titolo: 'La Bandina, la banda dei ragazzi',
  testo: `La **Bandina Poirinese** è il gruppo dei più giovani: qui si impara a suonare insieme, si fanno le prime prove e i primi concerti, e si cresce fino ad arrivare nella Filarmonica.

I ragazzi suonano con noi alle feste del paese. Si studia, ci si diverte e si fa squadra.`,
  bottone: 'Voglio entrare nella Bandina',
};

export default function Bandina(p: BandinaProps) {
  return (
    <section id="bandina" className="py-24 md:py-32 relative overflow-hidden scroll-mt-16"
      style={{ background: 'linear-gradient(160deg, #06102a 0%, rgb(var(--c-sfondo)) 55%)' }}>
      <div className="max-w-6xl mx-auto px-5 grid md:grid-cols-[1fr_1.2fr] gap-12 md:gap-20 items-center">
        <div className="flex justify-center md:order-1 order-2">
          <Image src="/logo-bandina-trasparente.png" alt="Logo della Bandina Poirinese" width={196} height={260}
            />
        </div>
        <div className="md:order-2 order-1">
          <h2 className="titolo-sezione mb-8" style={{ color: 'rgb(var(--c-crema))' }}>{p.titolo}</h2>
          <Paragrafi testo={p.testo} className="testo-corrente text-cream/85" />
          <a href="#contatti" className="btn-outline mt-10" style={{ borderColor: 'rgb(var(--c-blu))', color: '#93B8FA' }}>
            {p.bottone}
          </a>
        </div>
      </div>
    </section>
  );
}
