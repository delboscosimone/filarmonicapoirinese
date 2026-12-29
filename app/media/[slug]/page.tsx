import { cache } from 'react';
import { supabaseAdmin } from '@/lib/supabase';
import type { MediaSection, MediaLink } from '@/lib/types';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Images, FilmStrip, LinkSimple, CaretLeft, MusicNotes } from '@phosphor-icons/react/dist/ssr';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { formatData, fotoInArrivo } from '@/components/CardEvento';
import QRShare from './QRShare';
import { isYouTube, getYouTubeId } from '@/lib/youtube';
import VideoGrid from './VideoGrid';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ slug: string }>;
}

// Client admin (solo server): così un evento non pubblicato resta raggiungibile dal link diretto / QR.
// cache(): generateMetadata e la pagina condividono la stessa query.
const getSection = cache(async (slug: string): Promise<MediaSection | null> => {
  try {
    const { data, error } = await supabaseAdmin.from('media_sections').select('*').eq('slug', slug).single();
    if (error) return null;
    return data as MediaSection;
  } catch {
    return null;
  }
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.filarmonicapoirinese.it';
// Oltre questo numero i video passano da soli alla griglia di miniature; sotto, una miniatura grande per riga.
const MAX_VIDEO_GRANDI = 2;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const section = await getSection(slug);
  // robots esplicito: se no dopo l'idratazione restano anche index/follow del layout accanto al noindex di Next
  if (!section) {
    const description = 'La pagina che cerchi non c’è.';
    return {
      title: 'Pagina non trovata', description, alternates: { canonical: null },
      robots: { index: false, follow: false },
      openGraph: { title: 'Pagina non trovata', description, url: undefined },
      twitter: { title: 'Pagina non trovata', description },
    };
  }

  const description = section.description ?? `${section.title}: foto e video della Filarmonica Poirinese`;
  const imageUrl = section.thumbnail_url ?? `${SITE_URL}/og-image.jpg`;
  const pageUrl = `${SITE_URL}/media/${slug}`;

  return {
    title: section.title,
    description,
    alternates: { canonical: pageUrl },
    // non pubblicato: si apre dal link diretto, ma non finisce sui motori di ricerca
    // la chiave va messa solo quando serve: anche undefined sovrascrive robots e googlebot del layout
    ...(section.is_published ? {} : { robots: { index: false, follow: false } }),
    openGraph: {
      title: section.title, description, url: pageUrl,
      siteName: 'Filarmonica Poirinese', type: 'website', locale: 'it_IT',
      images: [{ url: imageUrl, alt: section.title }],
    },
    twitter: { card: 'summary_large_image', title: section.title, description, images: [imageUrl] },
  };
}

// Stessa griglia di VideoGrid.tsx (lì è un modulo client: una sua funzione non si chiama dal server).
// auto-fit allarga le card; con 1 o 2 elementi la griglia resta stretta, se no sembrano sperse.
const stileGriglia = (n: number): React.CSSProperties => ({
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))',
  ...(n <= 2 ? { maxWidth: '40rem' } : {}),
});

function TitoloBlocco({ Icona, children }: { Icona: typeof Images; children: React.ReactNode }) {
  return (
    <h2 className="titolo-blocco flex items-center gap-3 mb-6">
      <Icona size={28} weight="light" className="text-gold shrink-0" aria-hidden="true" />
      {children}
    </h2>
  );
}

const NUOVA_SCHEDA = <span className="sr-only"> (si apre in una nuova scheda)</span>;

export default async function MediaPage({ params }: Props) {
  const { slug } = await params;
  const section = await getSection(slug);
  if (!section) return notFound();

  const links: MediaLink[] = Array.isArray(section.links) ? section.links : [];
  const otherLinks = links.filter(l => !isYouTube(l.url));
  const fotoLinks = otherLinks.filter(l => l.type === 'foto');
  const altriLinks = otherLinks.filter(l => l.type !== 'foto');
  const video = links
    .filter(l => isYouTube(l.url))
    .map((l, i) => ({ id: getYouTubeId(l.url), titolo: l.label || `Video ${i + 1}: ${section.title}`, label: l.label }))
    .filter((v): v is { id: string; titolo: string; label: string } => !!v.id);
  // un video da solo si vede sempre grande, anche se l'admin ha scelto la griglia
  const inGriglia = video.length > MAX_VIDEO_GRANDI || (section.video_layout === 'grid' && video.length > 1);
  // un solo album senza anteprima: basta il pulsante nell'header, niente sezione «Le foto»
  const albumUnico = fotoLinks.length === 1 ? fotoLinks[0] : null;
  const sezioneFoto = fotoLinks.length > 0 && !(albumUnico && !albumUnico.preview_url);
  const tipi = [sezioneFoto, altriLinks.length, video.length].filter(Boolean).length;
  const vuoto = fotoLinks.length + altriLinks.length + video.length === 0;
  const pageUrl = `${SITE_URL}/media/${slug}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Galleria', item: `${SITE_URL}/galleria` },
      { '@type': 'ListItem', position: 3, name: section.title, item: pageUrl },
    ],
  };

  return (
    <>
      <Navbar />
      <main id="contenuto" className="notte min-h-screen">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
        <div className="contenitore pt-[calc(var(--alt-header)+24px)] pb-16">
          <Link href="/galleria" className="btn-outline btn-piccolo mb-6">
            <CaretLeft size={18} aria-hidden="true" /> Tutti gli eventi
          </Link>

          <header className="lg:grid lg:grid-cols-12 lg:gap-10 lg:items-start">
            {section.thumbnail_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={section.thumbnail_url} alt="" className="w-full max-h-[40svh] lg:max-h-none object-cover rounded-md mb-6 lg:mb-0 lg:col-span-5"
                style={{ aspectRatio: section.thumbnail_ratio ?? '16/9' }} />
            )}
            <div className={section.thumbnail_url ? 'lg:col-span-7' : 'lg:col-span-12'}>
              {section.event_date && (
                <span className="tagliando tagliando-riga">{formatData(section.event_date, true)}</span>
              )}
              <h1 className="titolo-pagina mt-3">{section.title}</h1>
              {section.description && (
                <p className="testo-corrente mt-4 whitespace-pre-line">{section.description}</p>
              )}
              {/* un solo album senza anteprima: il pulsante sta qui. Con l'anteprima c'è la card, raggiungibile dal chip «Le foto» */}
              {albumUnico && !sezioneFoto && (
                <a href={albumUnico.url} target="_blank" rel="noopener noreferrer" className="btn-red mt-6">
                  <Images size={20} weight="fill" aria-hidden="true" /> Apri l’album{NUOVA_SCHEDA}
                </a>
              )}
            </div>
          </header>

          {tipi >= 2 && (
            <nav aria-label="In questa pagina" className="flex flex-wrap gap-2 mt-6">
              {sezioneFoto && <a href="#foto" className="chip"><Images size={18} aria-hidden="true" /> {albumUnico ? 'Le foto' : `Gli album (${fotoLinks.length})`}</a>}
              {video.length > 0 && <a href="#video" className="chip"><FilmStrip size={18} aria-hidden="true" /> I video ({video.length})</a>}
              {altriLinks.length > 0 && <a href="#link" className="chip"><LinkSimple size={18} aria-hidden="true" /> Altri link</a>}
            </nav>
          )}

          {vuoto ? (
            <div className="mt-14 text-center p-10 rounded-md border-2 border-dashed" style={{ borderColor: 'rgb(var(--c-crema) / 0.3)' }}>
              <MusicNotes size={48} weight="light" className="text-gold mx-auto mb-4" aria-hidden="true" />
              <p className="testo-corrente mx-auto">
                {fotoInArrivo(section.event_date)
                  ? 'Le foto di questo evento arrivano a breve. Intanto guarda le altre feste nella galleria.'
                  : 'Per questo evento non abbiamo ancora foto o video. Intanto guarda le altre feste nella galleria.'}
              </p>
            </div>
          ) : (
            <>
              {/* Foto PRIMA dei video */}
              {sezioneFoto && (
                <section id="foto" className="mt-14">
                  <TitoloBlocco Icona={Images}>{albumUnico ? 'Le foto' : 'Gli album'}</TitoloBlocco>
                  <div className={albumUnico ? '' : 'grid gap-4'} style={albumUnico ? undefined : stileGriglia(fotoLinks.length)}>
                    {fotoLinks.map((link, i) => (
                      <a key={i} href={link.url} target="_blank" rel="noopener noreferrer"
                        className={`card-evento manifesto group flex flex-col${albumUnico ? ' md:flex-row' : ''}`}>
                        <div className={`relative overflow-hidden${albumUnico ? ' md:w-2/5 md:shrink-0' : ''}`} style={{ aspectRatio: link.preview_ratio ?? '4/3' }}>
                          {link.preview_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={link.preview_url} alt="" loading="lazy" decoding="async" className="card-evento-img w-full h-full object-cover" />
                          ) : (
                            <div className="notte absolute inset-0 flex items-center justify-center" style={{ backgroundColor: 'rgb(var(--c-superficie))' }}>
                              <Images size={56} weight="light" className="text-gold" aria-hidden="true" />
                            </div>
                          )}
                        </div>
                        <div className={`p-4 flex flex-col gap-3 flex-1${albumUnico ? ' md:p-8 md:justify-center' : ''}`}>
                          <h3 className="titolo-card">{link.label || 'Le foto'}</h3>
                          <span className={albumUnico ? 'btn-red w-full mt-auto md:w-auto md:mt-0 md:self-start' : 'btn-red w-full mt-auto'}><Images size={20} weight="fill" aria-hidden="true" /> Apri l’album{NUOVA_SCHEDA}</span>
                        </div>
                      </a>
                    ))}
                  </div>
                </section>
              )}

              {altriLinks.length > 0 && (
                <section id="link" className="mt-14">
                  <TitoloBlocco Icona={LinkSimple}>Altri link</TitoloBlocco>
                  <div className="flex flex-wrap gap-3">
                    {altriLinks.map((link, i) => (
                      <a key={i} href={link.url} target="_blank" rel="noopener noreferrer" className="btn-outline max-w-full">
                        <LinkSimple size={20} aria-hidden="true" />
                        <span className="truncate">{link.label || 'Apri il link'}</span>{NUOVA_SCHEDA}
                      </a>
                    ))}
                  </div>
                </section>
              )}

              {video.length > 0 && (
                <section id="video" className="mt-14">
                  <TitoloBlocco Icona={FilmStrip}>I video</TitoloBlocco>
                  <VideoGrid video={video} grande={!inGriglia} />
                </section>
              )}
            </>
          )}

          {!vuoto && (
            <div className="manifesto rounded-md p-6 md:p-8 mt-16">
              <QRShare url={pageUrl} />
            </div>
          )}

          <div className="notte rounded-md border-2 px-6 py-6 md:px-10 md:py-10 mt-16" style={{ borderColor: 'rgb(var(--c-oro) / 0.5)' }}>
            <h2 className="titolo-blocco">La prossima volta suoni tu?</h2>
            <p className="testo-corrente mt-4">
              Alla Filarmonica si impara suonando insieme, in piazza e alle feste. Scegli lo strumento e scrivici.
            </p>
            <Link href="/#contatti" className="btn-red mt-8">
              <MusicNotes size={20} aria-hidden="true" /> Voglio suonare
            </Link>
          </div>

        </div>
      </main>
      <Footer />
    </>
  );
}
