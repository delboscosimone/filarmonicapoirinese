import Link from 'next/link';
import type { Metadata } from 'next';
import { House, Images } from '@phosphor-icons/react/dist/ssr';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { GranCassa } from '@/components/GranCassa';

// Dinamica: altrimenti tema e anno del footer restano quelli del momento della build
export const dynamic = 'force-dynamic';

const DESCRIZIONE = 'La pagina che cerchi non c’è, oppure è stata spostata.';

export const metadata: Metadata = {
  title: 'Pagina non trovata',
  description: DESCRIZIONE,
  // senza questi og:title e og:url sarebbero quelli della home, ereditati dal layout
  openGraph: { title: 'Pagina non trovata', description: DESCRIZIONE, url: undefined },
  twitter: { title: 'Pagina non trovata', description: DESCRIZIONE },
  // va ripetuto: senza, la 404 eredita «index, follow» dal layout (accanto al «noindex» che Next aggiunge da solo)
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

export default function NotFound() {
  return (
    <>
      <Navbar nessunaAttiva />
      <main id="contenuto" className="notte min-h-[70svh] flex flex-col items-center justify-center text-center px-5 pb-16 pt-[calc(var(--alt-header)+48px)]">
        <GranCassa className="w-[160px]" scritte={false} />
        <h1 className="titolo-pagina mt-6">Qui la banda non passa</h1>
        <p className="testo-corrente mx-auto mt-4">{DESCRIZIONE}</p>
        <div className="flex flex-col sm:flex-row justify-center gap-3 mt-8 w-full max-w-xs sm:max-w-none">
          <Link href="/" className="btn-red"><House size={20} aria-hidden="true" /> Torna alla home</Link>
          <Link href="/galleria" className="btn-outline"><Images size={20} aria-hidden="true" /> Apri la galleria</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
