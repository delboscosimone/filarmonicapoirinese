'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { UsersThree, MusicNotes, Images, CalendarStar, ChatCircleDots } from '@phosphor-icons/react/dist/ssr';

// Stesse voci per la barra in alto (PC) e per il menù in basso (telefono).
export const VOCI = [
  { href: '/#chi-siamo', id: 'chi-siamo', label: 'Chi siamo', Icona: UsersThree },
  { href: '/#bandina',   id: 'bandina',   label: 'Bandina',   Icona: MusicNotes },
  { href: '/galleria',   id: 'galleria',  label: 'Galleria',  Icona: Images, grande: true },
  { href: '/#attivita',  id: 'attivita',  label: 'Attività',  Icona: CalendarStar },
  { href: '/#contatti',  id: 'contatti',  label: 'Contatti',  Icona: ChatCircleDots },
];

function useSezioneAttiva(pathname: string) {
  const [attiva, setAttiva] = useState<string | null>(null);
  useEffect(() => {
    if (pathname.startsWith('/galleria') || pathname.startsWith('/media')) { setAttiva('galleria'); return; }
    if (pathname !== '/') { setAttiva(null); return; }
    const ids = VOCI.filter(v => !v.grande).map(v => v.id);
    const obs = new IntersectionObserver(entries => {
      const visibile = entries.filter(e => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visibile) setAttiva(visibile.target.id);
    }, { rootMargin: '-40% 0px -50% 0px' });
    ids.forEach(id => { const el = document.getElementById(id); if (el) obs.observe(el); });
    const inCima = () => { if (window.scrollY < 200) setAttiva(null); };
    window.addEventListener('scroll', inCima, { passive: true });
    return () => { obs.disconnect(); window.removeEventListener('scroll', inCima); };
  }, [pathname]);
  return attiva;
}

export default function Navbar() {
  const pathname = usePathname() ?? '/';
  const [scrolled, setScrolled] = useState(false);
  const attiva = useSezioneAttiva(pathname);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
        scrolled ? 'bg-bg/95 backdrop-blur-sm border-b border-border' : 'bg-transparent border-b border-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-5 flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-3" aria-label="Filarmonica Poirinese, home">
            <Image src="/logo-filarmonica-trasparente.png" alt="" width={33} height={36} />
            <span style={{ fontFamily: 'var(--f-titoli)', fontSize: '1.05rem', color: 'rgb(var(--c-crema))' }}>
              Filarmonica Poirinese
            </span>
          </Link>
          <ul className="hidden md:flex items-center gap-1">
            {VOCI.map(v => (
              <li key={v.href}>
                <Link href={v.href}
                  className={`nav-link ${attiva === v.id ? 'nav-link-attiva' : ''}`}
                  aria-current={attiva === v.id ? 'page' : undefined}>
                  {v.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* Menù in basso su telefono, stile app */}
      <nav className="bottom-nav md:hidden" aria-label="Menù principale">
        <ul>
          {VOCI.map(({ href, id, label, Icona, grande }) => {
            const on = attiva === id;
            return (
              <li key={href}>
                <Link href={href} className={`bottom-nav-voce ${grande ? 'bottom-nav-grande' : ''} ${on ? 'is-on' : ''}`}
                  aria-current={on ? 'page' : undefined}>
                  <span className="bottom-nav-icona">
                    <Icona size={grande ? 28 : 24} weight={on || grande ? 'fill' : 'light'} />
                  </span>
                  <span className="bottom-nav-label">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
