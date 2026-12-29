import Link from 'next/link';
import Image from 'next/image';
import Social from '@/components/Social';
import Tiranti from '@/components/Tiranti';
import { GraduationCap, MusicNotes, Images, CalendarStar, ChatCircleDots, UsersThree } from '@phosphor-icons/react/dist/ssr';

// Voci del menù (barra in alto e menù in basso della Navbar), nell'ordine della home (ORDINE_HOME).
// Stanno qui e non in Navbar.tsx perché un componente server non può leggere dati da un modulo 'use client'.
// soloTelefono («Scrivici»): menù in basso e barra in alto fino a 1023 px; da 1024 px c'è il pulsante «Voglio suonare».
// soloPC («Chi siamo»): solo nella barra in alto da 1024 px; le 5 celle del menù in basso restano quelle.
export const VOCI = [
  { href: '/#scuola',   id: 'scuola',   label: 'Scuola',   Icona: GraduationCap },
  { href: '/#bandina',  id: 'bandina',  label: 'Bandina',  Icona: MusicNotes },
  { href: '/galleria',  id: 'galleria', label: 'Galleria', Icona: Images, grande: true },
  { href: '/#attivita', id: 'attivita', label: 'Attività', Icona: CalendarStar },
  { href: '/#chi-siamo', id: 'chi-siamo', label: 'Chi siamo', Icona: UsersThree, soloPC: true },
  { href: '/#contatti', id: 'contatti', label: 'Scrivici', Icona: ChatCircleDots, soloTelefono: true },
];


export default function Footer() {
  return (
    <>
      <Tiranti />
      <footer style={{ backgroundColor: 'color-mix(in srgb, rgb(var(--c-sfondo)) 75%, black)' }}>
        <div className="contenitore py-14 md:py-[72px]">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="flex flex-col gap-4">
              <Image src="/logo-filarmonica-trasparente.png" alt="" width={40} height={44} />
              <p className="font-display font-extrabold text-[1.5rem] leading-tight text-cream">Filarmonica Poirinese A.P.S.</p>
              <p className="piccolo font-normal text-muted max-w-[40ch]">
                La banda di Poirino dal <span className="font-display font-semibold">1810</span>. Suoniamo alle feste del paese, facciamo scuola di musica e accogliamo chi vuole suonare con noi.
              </p>
              <p className="flex items-center gap-3 mt-2 piccolo font-normal text-muted">
                <Image src="/logo-bandina-trasparente.png" alt="" width={24} height={32} />
                Bandina Poirinese, la banda dei ragazzi
              </p>
            </div>

            <div>
              <h2 className="etichetta text-cream mb-2">In questo sito</h2>
              <ul>
                {VOCI.map(({ label, href }) => (
                  <li key={href}>
                    <Link href={href}
                      className="inline-flex items-center min-h-[44px] text-base text-muted hover:text-cream hover:underline underline-offset-4 transition-colors">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <Social compatto />
          </div>

          <div className="mt-10 pt-6 flex flex-col md:flex-row md:justify-between gap-4 piccolo text-muted"
            style={{ borderTop: '1px solid rgb(var(--c-crema) / 0.14)' }}>
            <p>© <span className="font-display font-semibold">{new Date().getFullYear()}</span> Filarmonica Poirinese, Poirino (TO)</p>
            <div className="md:text-right">
              <p>Codice fiscale 94000100019</p>
              <p>Sede: Via Paolo Gaidano 2, 10046 Poirino (TO)</p>
              <a href="mailto:info@filarmonicapoirinese.it"
                className="inline-flex items-center min-h-[44px] md:min-h-0 underline underline-offset-4 hover:text-cream">
                info@filarmonicapoirinese.it
              </a>
              <Link href="/privacy"
                className="inline-flex items-center min-h-[44px] md:min-h-0 ml-4 underline underline-offset-4 hover:text-cream">
                Privacy
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
