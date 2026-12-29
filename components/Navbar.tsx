'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { MusicNotes, Images } from '@phosphor-icons/react/dist/ssr';
import { VOCI } from '@/components/Footer';

const inGalleria = (pathname: string) => pathname.startsWith('/galleria') || pathname.startsWith('/media');

function useSezioneAttiva(pathname: string, spenta: boolean) {
  // Stato iniziale dal pathname: così aria-current c'è già nell'HTML del server.
  const [attiva, setAttiva] = useState<string | null>(() => !spenta && inGalleria(pathname) ? 'galleria' : null);
  useEffect(() => {
    if (spenta) { setAttiva(null); return; }
    if (inGalleria(pathname)) { setAttiva('galleria'); return; }
    setAttiva(null);
    if (pathname !== '/') return;
    // Si osservano tutte le sezioni della home (anche Scuola, Hero, anteprima galleria):
    // quando nella fascia c'è una sezione che non è nel menù, nessuna voce resta accesa.
    const voci = new Set(VOCI.filter(v => !v.grande).map(v => v.id));
    const sezioni = Array.from(document.querySelectorAll<HTMLElement>('section[id]'));
    const visibili = new Map<Element, boolean>();
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => visibili.set(e.target, e.isIntersecting));
      const prima = sezioni.find(s => visibili.get(s));
      setAttiva(prima && voci.has(prima.id) ? prima.id : null);
    }, { rootMargin: '-40% 0px -50% 0px' });
    sezioni.forEach(s => obs.observe(s));
    return () => obs.disconnect();
  }, [pathname, spenta]);
  return attiva;
}

// Pulsante centrale del menù in basso: una gran cassa piccola (cerchio rosso, filetto e viti ottone).
const VITI = [0, 60, 120, 180, 240, 300].map(g => {
  const r = (g * Math.PI) / 180;
  return { x: Math.round((32 + 24 * Math.cos(r)) * 100) / 100, y: Math.round((32 + 24 * Math.sin(r)) * 100) / 100 };
});

function TamburoGalleria() {
  return (
    <span className="tamburo-galleria">
      <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        <circle cx="32" cy="32" r="30" style={{ fill: 'rgb(var(--c-rosso))', stroke: 'rgb(var(--c-oro))', strokeWidth: 3 }} />
        {VITI.map(v => <circle key={`${v.x}-${v.y}`} cx={v.x} cy={v.y} r="2.5" style={{ fill: 'rgb(var(--c-oro))' }} />)}
      </svg>
      <Images size={26} weight="fill" aria-hidden="true" />
    </span>
  );
}

// nessunaAttiva: per la 404, dove nessuna voce deve risultare accesa (anche sotto /media/…).
export default function Navbar({ nessunaAttiva = false }: { nessunaAttiva?: boolean }) {
  const pathname = usePathname() ?? '/';
  const attiva = useSezioneAttiva(pathname, nessunaAttiva);
  // «page» solo per la pagina Galleria vera; ancore della home e pagine evento sono una «posizione».
  const corrente = (id: string) =>
    attiva !== id ? undefined : id === 'galleria' && pathname.startsWith('/galleria') ? 'page' as const : 'location' as const;

  return (
    <>
      <a className="salta-contenuto" href="#contenuto">Salta al contenuto</a>

      <nav aria-label="Menù del sito"
        className="fixed top-0 left-0 right-0 z-50 bg-bg/[0.96] backdrop-blur-[10px]"
        style={{ boxShadow: '0 1px 0 rgb(var(--c-crema) / 0.08)' }}>
        <div className="contenitore flex items-center justify-between gap-4 h-[var(--alt-header)]">
          <Link href="/" className="flex items-center gap-3 min-h-[44px] rounded-md" aria-label="Filarmonica Poirinese, home">
            <Image src="/logo-filarmonica-trasparente.png" alt="" width={36} height={39}
              className="w-[30px] h-[33px] md:w-[36px] md:h-[39px]" priority />
            <span className="font-display font-extrabold text-[1.375rem] md:text-[1.5rem] leading-none text-cream whitespace-nowrap">
              Filarmonica Poirinese
            </span>
          </Link>
          <div className="hidden md:flex items-center gap-2">
            <ul className="flex items-center">
              {VOCI.map(v => (
                // Fino a 1023 px «Scrivici» prende il posto di «Chi siamo»; da 1024 px c'è il pulsante «Voglio suonare».
                <li key={v.href} className={v.soloPC ? 'hidden lg:block' : v.soloTelefono ? 'lg:hidden' : undefined}>
                  <Link href={v.href} className="nav-voce" aria-current={corrente(v.id)}>{v.label}</Link>
                </li>
              ))}
            </ul>
            <Link href="/#contatti" className="btn-red btn-piccolo hidden lg:inline-flex whitespace-nowrap">
              <MusicNotes size={20} aria-hidden="true" /> Voglio suonare
            </Link>
          </div>
        </div>
      </nav>

      {/* Menù in basso su telefono, stile app */}
      <nav className="bottom-nav md:hidden" aria-label="Menù principale">
        <ul>
          {VOCI.filter(v => !v.soloPC).map(({ href, id, label, Icona, grande }) => {
            const on = attiva === id;
            return (
              <li key={href}>
                <Link href={href} className={`bottom-nav-voce ${grande ? 'bottom-nav-grande' : ''}`} aria-current={corrente(id)}>
                  {grande ? <TamburoGalleria /> : <Icona size={24} weight={on ? 'fill' : 'regular'} aria-hidden="true" />}
                  <span>{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
