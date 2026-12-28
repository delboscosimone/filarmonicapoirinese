import Link from 'next/link';
import type { MediaSection } from '@/lib/types';
import CardEvento from '../CardEvento';

export interface AnteprimaGalleriaProps { titolo: string; testo: string; bottone: string }

export const anteprimaGalleriaDefault: AnteprimaGalleriaProps = {
  titolo: 'Le foto e i video dei nostri eventi',
  testo: 'Concerti, sfilate, feste: se c’eri ritrovati, se non c’eri guarda cosa ti sei perso.',
  bottone: 'Apri tutta la galleria',
};

export default function AnteprimaGalleria({ titolo, testo, bottone, eventi }: AnteprimaGalleriaProps & { eventi: MediaSection[] }) {
  return (
    <section className="py-24 md:py-32" style={{ background: 'linear-gradient(180deg, rgb(var(--c-sfondo)) 0%, #120505 100%)' }}>
      <div className="max-w-6xl mx-auto px-5">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div className="max-w-xl">
            <h2 className="titolo-sezione mb-4">{titolo}</h2>
            <p className="testo-corrente text-cream/70">{testo}</p>
          </div>
          <Link href="/galleria" className="btn-red self-start md:self-auto">{bottone}</Link>
        </div>
        {eventi.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {eventi.map(e => <CardEvento key={e.id} evento={e} rapportoFisso />)}
          </div>
        )}
      </div>
    </section>
  );
}
