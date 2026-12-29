import Link from 'next/link';
import { Images } from '@phosphor-icons/react/dist/ssr';
import type { MediaSection } from '@/lib/types';
import CardEvento from '../CardEvento';

export interface AnteprimaGalleriaProps { titolo: string; testo: string; bottone: string }

export const anteprimaGalleriaDefault: AnteprimaGalleriaProps = {
  titolo: 'Eri in piazza anche tu?',
  testo: 'Le foto e i video delle ultime feste. Cercati in mezzo alla gente.',
  bottone: 'Apri la galleria',
};

function Pulsante({ testo, className }: { testo: string; className: string }) {
  return (
    <Link href="/galleria" className={`btn-outline ${className}`}>
      <Images size={20} aria-hidden="true" />
      {testo}
    </Link>
  );
}

export default function AnteprimaGalleria({ titolo, testo, bottone, eventi }: AnteprimaGalleriaProps & { eventi: MediaSection[] }) {
  return (
    <section id="ultimi-eventi" className="notte sezione">
      <div className="contenitore">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-[40ch]">
            <p className="etichetta text-gold">Galleria</p>
            <h2 className="titolo-sezione">{titolo}</h2>
            <p className="testo-corrente mt-4">{testo}</p>
          </div>
          {/* Sul telefono il pulsante sta sotto le card (seconda copia): qui è nascosto. Contorno: il rosso pieno è già nelle card */}
          <Pulsante testo={bottone} className={eventi.length > 0 ? 'hidden md:inline-flex shrink-0' : 'self-start md:self-auto shrink-0'} />
        </div>
        {/* fra 640 e 1023px due colonne: la terza card resterebbe da sola, si nasconde */}
        {eventi.length > 0 && (
          <>
            <ul className="mt-8 -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 md:gap-6 lg:grid-cols-3 sm:[&>li:nth-child(3)]:hidden lg:[&>li:nth-child(3)]:block">
              {eventi.map(e => (
                <li key={e.id} className="w-[82%] shrink-0 snap-start sm:w-auto">
                  <CardEvento evento={e} rapportoFisso />
                </li>
              ))}
            </ul>
            <Pulsante testo={bottone} className="mt-8 md:hidden" />
          </>
        )}
      </div>
    </section>
  );
}
