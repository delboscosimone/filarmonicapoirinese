import { supabaseAdmin } from '@/lib/supabase';
import type { MediaSection, MediaLink } from '@/lib/types';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Images, FilmStrip, LinkSimple, ArrowLeft, MusicNotes } from '@phosphor-icons/react/dist/ssr';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { formatData } from '@/components/CardEvento';
import QRShare from './QRShare';
import VideoGrid from './VideoGrid';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ slug: string }>;
}

// Client admin (solo server): così un evento non pubblicato resta raggiungibile dal link diretto / QR.
async function getSection(slug: string): Promise<MediaSection | null> {
  try {
    const { data, error } = await supabaseAdmin.from('media_sections').select('*').eq('slug', slug).single();
    if (error) return null;
    return data as MediaSection;
  } catch {
    return null;
  }
}

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.filarmonicapoirinese.it';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const section = await getSection(slug);
  if (!section) return { title: 'Evento non trovato' };

  const description = section.description ?? `${section.title}: foto e video della Filarmonica Poirinese`;
  const imageUrl = section.thumbnail_url ?? `${SITE_URL}/og-image.jpg`;
  const pageUrl = `${SITE_URL}/media/${slug}`;

  return {
    title: section.title,
    description,
    alternates: { canonical: pageUrl },
    robots: section.is_published ? undefined : { index: false, follow: false },
    openGraph: {
      title: section.title, description, url: pageUrl,
      siteName: 'Filarmonica Poirinese', type: 'website', locale: 'it_IT',
      images: [{ url: imageUrl, alt: section.title }],
    },
    twitter: { card: 'summary_large_image', title: section.title, description, images: [imageUrl] },
  };
}

function getYouTubeId(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtu.be')) return u.pathname.slice(1).split('?')[0];
    if (u.hostname.includes('youtube.com')) return u.searchParams.get('v') ?? u.pathname.split('/').pop() ?? null;
  } catch {}
  return null;
}

function isYouTube(url: string) {
  return url.includes('youtube.com') || url.includes('youtu.be');
}

function TitoloBlocco({ Icona, children }: { Icona: typeof Images; children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-3 mb-6" style={{ fontFamily: 'var(--f-titoli)', fontSize: '1.6rem', color: 'rgb(var(--c-crema))' }}>
      <Icona size={28} weight="light" className="text-gold" aria-hidden="true" />
      {children}
    </h2>
  );
}

export default async function MediaPage({ params }: Props) {
  const { slug } = await params;
  const section = await getSection(slug);
  if (!section) return notFound();

  const links: MediaLink[] = Array.isArray(section.links) ? section.links : [];
  const youtubeLinks = links.filter(l => isYouTube(l.url));
  const otherLinks = links.filter(l => !isYouTube(l.url));
  const fotoLinks = otherLinks.filter(l => l.type === 'foto');
  const altriLinks = otherLinks.filter(l => l.type !== 'foto');
  const pageUrl = `${SITE_URL}/media/${slug}`;

  return (
    <>
      <Navbar />
      <main className="min-h-screen" style={{ background: 'radial-gradient(ellipse at 50% 0%, #2a0707 0%, rgb(var(--c-sfondo)) 55%)' }}>
        <div className="max-w-4xl mx-auto px-5 pt-28 md:pt-32 pb-16">
          <Link href="/galleria" className="inline-flex items-center gap-2 text-cream/70 hover:text-cream transition-colors mb-8"
            style={{ fontFamily: 'var(--f-testo)', fontSize: '1.05rem' }}>
            <ArrowLeft size={18} /> Galleria
          </Link>

          {section.event_date && (
            <p className="text-gold mb-2 first-letter:uppercase" style={{ fontFamily: 'var(--f-testo)', fontStyle: 'italic', fontSize: '1.15rem' }}>
              {formatData(section.event_date, true)}
            </p>
          )}
          <h1 style={{ fontFamily: 'var(--f-titoli)', fontWeight: 700, fontSize: 'calc(clamp(2.2rem, 6vw, 3.6rem) * var(--scala-titoli))', color: 'rgb(var(--c-crema))', lineHeight: 1.08, letterSpacing: '-0.015em' }}>
            {section.title}
          </h1>
          {section.description && (
            <p className="testo-corrente text-cream/75 mt-5">{section.description}</p>
          )}

          {links.length === 0 ? (
            <div className="mt-12 text-center p-10 border border-dashed border-border rounded-md">
              <MusicNotes size={48} weight="thin" className="text-gold/50 mx-auto mb-4" />
              <p className="text-muted" style={{ fontFamily: 'var(--f-testo)', fontSize: '1.1rem' }}>
                Foto e video di questo evento arrivano a breve.
              </p>
            </div>
          ) : (
            <div className="mt-12 space-y-14">
              {/* Foto PRIMA dei video */}
              {fotoLinks.length > 0 && (
                <section>
                  <TitoloBlocco Icona={Images}>Foto</TitoloBlocco>
                  <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
                    {fotoLinks.map((link, i) => (
                      <a key={i} href={link.url} target="_blank" rel="noopener noreferrer"
                        className="card-evento group block rounded-md overflow-hidden border border-border bg-surface">
                        <div className="relative overflow-hidden flex items-center justify-center bg-[#100c08]" style={{ aspectRatio: link.preview_ratio ?? '4/3' }}>
                          {link.preview_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={link.preview_url} alt="" loading="lazy" className="card-evento-img w-full h-full object-cover" />
                          ) : (
                            <Images size={56} weight="thin" className="text-gold/40" />
                          )}
                        </div>
                        <div className="p-4 flex items-center justify-between gap-3">
                          <span style={{ fontFamily: 'var(--f-titoli)', fontSize: '1.1rem', color: 'rgb(var(--c-crema))' }}>{link.label || 'Guarda le foto'}</span>
                          <span className="card-evento-invito shrink-0 rounded-full bg-red px-3 py-1 text-cream" style={{ fontSize: '0.95rem' }}>Apri album</span>
                        </div>
                      </a>
                    ))}
                  </div>
                </section>
              )}

              {altriLinks.length > 0 && (
                <section className="flex flex-wrap gap-3">
                  {altriLinks.map((link, i) => (
                    <a key={i} href={link.url} target="_blank" rel="noopener noreferrer" className="btn-social">
                      <LinkSimple size={20} /> {link.label || 'Apri'}
                    </a>
                  ))}
                </section>
              )}

              {youtubeLinks.length > 0 && (
                <section>
                  <TitoloBlocco Icona={FilmStrip}>Video</TitoloBlocco>
                  {section.video_layout === 'grid' ? (
                    <VideoGrid links={youtubeLinks} />
                  ) : (
                    <div className="space-y-8">
                      {youtubeLinks.map((link, i) => {
                        const ytId = getYouTubeId(link.url);
                        if (!ytId) return null;
                        return (
                          <div key={i}>
                            {link.label && (
                              <p className="mb-3" style={{ fontFamily: 'var(--f-titoli)', color: 'rgb(var(--c-crema))', fontSize: '1.2rem' }}>{link.label}</p>
                            )}
                            <div className="relative overflow-hidden rounded-md border border-border" style={{ aspectRatio: '16/9' }}>
                              <iframe src={`https://www.youtube.com/embed/${ytId}`} title={link.label || 'Video'} loading="lazy"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen className="absolute inset-0 w-full h-full border-0" />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}
            </div>
          )}

          <div className="mt-16 pt-10 border-t border-border">
            <QRShare url={pageUrl} title={section.title} />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
