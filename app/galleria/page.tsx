import type { Metadata } from 'next';
import { supabase } from '@/lib/supabase';
import type { MediaSection } from '@/lib/types';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Social from '@/components/Social';
import CardEvento from '@/components/CardEvento';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Galleria',
  description: 'Foto e video dei concerti, delle sfilate e delle feste della Filarmonica Poirinese.',
  alternates: { canonical: 'https://www.filarmonicapoirinese.it/galleria' },
};

async function getMediaSections(): Promise<MediaSection[]> {
  try {
    const { data, error } = await supabase
      .from('media_sections').select('*')
      .eq('is_published', true)
      .order('event_date', { ascending: false, nullsFirst: false });
    if (error) return [];
    return (data ?? []) as MediaSection[];
  } catch {
    return [];
  }
}

function perAnno(sezioni: MediaSection[]) {
  const gruppi = new Map<string, MediaSection[]>();
  for (const s of sezioni) {
    const anno = s.event_date ? s.event_date.slice(0, 4) : 'Altri eventi';
    gruppi.set(anno, [...(gruppi.get(anno) ?? []), s]);
  }
  return [...gruppi.entries()];
}

export default async function GalleriaPage() {
  const sezioni = await getMediaSections();
  const anni = perAnno(sezioni);

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-bg">
        <header className="pt-32 pb-12 md:pt-40 md:pb-16 px-5"
          style={{ background: 'radial-gradient(ellipse at 50% 0%, #2a0707 0%, rgb(var(--c-sfondo)) 70%)' }}>
          <div className="max-w-6xl mx-auto">
            <h1 style={{ fontFamily: 'var(--f-titoli)', fontWeight: 700, lineHeight: 0.95, letterSpacing: '-0.02em',
              fontSize: 'calc(clamp(3rem, 10vw, 6.5rem) * var(--scala-titoli))', color: 'rgb(var(--c-crema))' }}>
              Galleria
            </h1>
            <p className="testo-corrente text-cream/70 mt-5">
              Tutti i nostri eventi, anno per anno. Apri un evento per vedere le foto e i video.
            </p>
            {anni.length > 1 && (
              <nav aria-label="Anni" className="mt-8 flex flex-wrap gap-2">
                {anni.map(([anno]) => (
                  <a key={anno} href={`#anno-${anno}`} className="chip">{anno}</a>
                ))}
              </nav>
            )}
          </div>
        </header>

        <div className="max-w-6xl mx-auto px-5 pb-20">
          {sezioni.length === 0 ? (
            <div className="text-center py-20">
              <p style={{ fontFamily: 'var(--f-titoli)', fontSize: '1.6rem', color: 'rgb(var(--c-crema))' }} className="mb-3">
                Stiamo caricando le foto
              </p>
              <p className="text-muted" style={{ fontFamily: 'var(--f-testo)', fontSize: '1.1rem' }}>
                Torna tra qualche giorno, oppure seguici sui social per le novità.
              </p>
            </div>
          ) : (
            anni.map(([anno, eventi]) => (
              <section key={anno} id={`anno-${anno}`} className="scroll-mt-20 pt-10">
                <h2 className="flex items-baseline gap-4 mb-8 border-b border-border pb-3"
                  style={{ fontFamily: 'var(--f-titoli)', fontSize: 'clamp(2rem, 5vw, 3rem)', color: 'rgb(var(--c-oro))' }}>
                  {anno}
                  <span className="text-muted" style={{ fontFamily: 'var(--f-testo)', fontSize: '1.05rem' }}>
                    {eventi.length} {eventi.length === 1 ? 'evento' : 'eventi'}
                  </span>
                </h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
                  {eventi.map(e => <CardEvento key={e.id} evento={e} />)}
                </div>
              </section>
            ))
          )}
          <div className="mt-20 pt-12 border-t border-border">
            <Social />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
