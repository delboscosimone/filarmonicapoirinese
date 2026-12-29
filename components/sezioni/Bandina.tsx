import Image from 'next/image';
import { UsersThree } from '@phosphor-icons/react/dist/ssr';
import { Paragrafi } from './Paragrafi';

export interface BandinaProps {
  titolo: string;
  testo: string;
  bottone: string;
}

export const bandinaDefault: BandinaProps = {
  titolo: 'La Bandina: si comincia da qui',
  // l'età segue ETA_MAX_BANDINA di ModuloIscrizione (14)
  testo: 'La Bandina Poirinese è la banda dei ragazzi, di solito fino a 14 anni. Si impara a suonare insieme, si fanno le prime feste in piazza e, quando sei pronto, entri nella Filarmonica.',
  bottone: 'Voglio entrare nella Bandina',
};

export default function Bandina(p: BandinaProps) {
  return (
    <section id="bandina" className="notte sezione relative overflow-hidden">
      {/* telefono: cerchio sopra il testo; tablet: cerchio e testo in riga; PC: cerchio nelle colonne 1-5 */}
      <div className="contenitore md:grid md:grid-cols-[auto_minmax(0,1fr)] md:items-center md:gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="flex justify-end md:block lg:col-span-5 lg:flex lg:justify-center">
          {/* il logo sta dentro il cerchio: restano centrati a ogni larghezza */}
          <div className="flex shrink-0 items-center justify-center rounded-full bg-[rgb(var(--c-blu)/0.18)] w-[180px] h-[180px] md:w-[240px] md:h-[240px] lg:w-[420px] lg:h-[420px]">
            <Image src="/logo-bandina-trasparente.png" alt="Logo della Bandina Poirino" width={196} height={260}
              className="w-[104px] md:w-[130px] lg:w-[240px] h-auto" sizes="(min-width: 1024px) 240px, (min-width: 768px) 130px, 104px" />
          </div>
        </div>
        <div className="mt-6 md:mt-0 lg:col-start-7 lg:col-span-6">
          <h2 className="titolo-sezione text-cream">{p.titolo}</h2>
          <Paragrafi testo={p.testo} className="testo-corrente mt-4" />
          {/* ModuloIscrizione legge data-gruppo e preimposta la Bandina; niente data-per-chi: il testo parla al ragazzo */}
          <a href="#contatti" data-gruppo="Bandina" className="btn-blu mt-8">
            <UsersThree size={22} aria-hidden="true" />
            {p.bottone}
          </a>
        </div>
      </div>
    </section>
  );
}
