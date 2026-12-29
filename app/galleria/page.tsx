import type { Metadata } from 'next';
import Link from 'next/link';
import { MusicNotes } from '@phosphor-icons/react/dist/ssr';
import { supabase } from '@/lib/supabase';
import type { MediaSection } from '@/lib/types';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Social from '@/components/Social';
import CardEvento, { rapportoCopertina } from '@/components/CardEvento';
import Tiranti from '@/components/Tiranti';
import BarraAnni from './BarraAnni';

// Resta dinamica finché le API dell'admin non chiamano revalidatePath: così un evento pubblicato si vede subito
export const dynamic = 'force-dynamic';

const URL_GALLERIA = 'https://www.filarmonicapoirinese.it/galleria';
const DESCRIZIONE = 'Foto e video delle feste, dei concerti e del Carnevale con la Filarmonica Poirinese, anno per anno.';
const OG_IMAGE = 'https://www.filarmonicapoirinese.it/og-image.jpg';

export const metadata: Metadata = {
  title: 'Galleria',
  description: DESCRIZIONE,
  alternates: { canonical: URL_GALLERIA },
  openGraph: {
    title: 'Galleria | Filarmonica Poirinese',
    description: DESCRIZIONE,
    url: URL_GALLERIA,
    siteName: 'Filarmonica Poirinese',
    locale: 'it_IT',
    type: 'website',
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: 'Filarmonica Poirinese, la banda di Poirino dal 1810' }],
  },
  twitter: { card: 'summary_large_image', title: 'Galleria | Filarmonica Poirinese', description: DESCRIZIONE, images: [OG_IMAGE] },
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

/** Gruppi per anno, dal più recente; gli eventi senza data finiscono in fondo in «Altri eventi». */
function perAnno(sezioni: MediaSection[]) {
  const gruppi = new Map<string, { id: string; nome: string; eventi: MediaSection[] }>();
  for (const s of sezioni) {
    const anno = s.event_date?.slice(0, 4);
    const id = `anno-${anno ?? 'altri'}`;
    if (!gruppi.has(id)) gruppi.set(id, { id, nome: anno ?? 'Altri eventi', eventi: [] });
    gruppi.get(id)!.eventi.push(s);
  }
  return [...gruppi.values()];
}

export default async function GalleriaPage() {
  const sezioni = await getMediaSections();
  const anni = perAnno(sezioni);

  return (
    <>
      <Navbar />
      <main id="contenuto" className="notte min-h-screen">
        <header className="contenitore pt-[calc(var(--alt-header)+32px)] pb-6">
          <h1 className="titolo-pagina">Galleria</h1>
          <p className="testo-corrente mt-4">
            Tutte le nostre feste, anno per anno. Scegli un evento per vedere foto e video.
          </p>
        </header>

        {anni.length === 0 ? (
          <div className="contenitore py-14 text-center">
            <h2 className="titolo-blocco">Stiamo caricando le foto</h2>
            <p className="testo-corrente mx-auto mt-4 mb-10">
              Qui troverai le foto e i video delle nostre feste.
            </p>
            <Social />
          </div>
        ) : (
          <>
            {anni.length > 1 && <BarraAnni anni={anni.map(({ id, nome }) => ({ id, nome }))} />}

            <div className="contenitore pb-14">
              {anni.map(({ id, nome, eventi }) => (
                <section key={id} id={id} aria-labelledby={`${id}-titolo`} className="pt-10">
                  <h2 id={`${id}-titolo`} className="flex flex-wrap items-baseline gap-x-4 mb-6">
                    <span className={id === 'anno-altri' ? 'titolo-sezione' : 'anno-galleria'}>{nome}</span>
                    <span className="etichetta font-semibold text-muted">{eventi.length === 1 ? '1 evento' : `${eventi.length} eventi`}</span>
                  </h2>
                  {/* Righe giustificate: ogni card cresce in proporzione al ritaglio (r = larghezza/altezza), così in una riga
                      le copertine hanno la stessa altezza senza tagli e senza buchi. Il tetto r*32rem tiene la stessa altezza
                      per tutte (scattano insieme) e non fa diventare enorme una card rimasta da sola. Sotto 640px una per riga. */}
                  <div className="flex flex-wrap gap-5 md:gap-6">
                    {eventi.map(e => (
                      <div key={e.id} className="basis-full max-w-[calc(var(--r)*32rem)] sm:[flex:var(--r)_1_calc(var(--r)*14rem)]"
                        style={{ '--r': rapportoCopertina(e) } as React.CSSProperties}>
                        <CardEvento evento={e} />
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            <Tiranti />
            <div className="manifesto py-14">
              <div className="contenitore">
                <h2 className="titolo-sezione">Vuoi esserci anche tu, la prossima volta?</h2>
                <p className="testo-corrente mt-4 mb-8">
                  Nella Filarmonica e nella Bandina c’è posto per chi vuole imparare.
                </p>
                <Link href="/#contatti" className="btn-scuro">
                  <MusicNotes size={20} weight="regular" aria-hidden="true" /> Voglio suonare
                </Link>
              </div>
            </div>

          </>
        )}
      </main>
      <Footer />
    </>
  );
}
