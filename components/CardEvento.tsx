import Link from 'next/link';
import type { MediaSection } from '@/lib/types';
import { Images, FilmStrip, MusicNotes, Play } from '@phosphor-icons/react/dist/ssr';

function isYouTube(url: string) { return url.includes('youtube.com') || url.includes('youtu.be'); }

export function contaContenuti(e: MediaSection) {
  const links = Array.isArray(e.links) ? e.links : [];
  const video = links.filter(l => isYouTube(l.url)).length;
  const foto = links.filter(l => !isYouTube(l.url) && l.type === 'foto').length;
  return { foto, video };
}

function etichettaInvito(foto: number, video: number) {
  if (foto && video) return 'Guarda foto e video';
  if (video) return video > 1 ? `Guarda i ${video} video` : 'Guarda il video';
  if (foto) return foto > 1 ? `Sfoglia i ${foto} album` : 'Sfoglia le foto';
  return 'Apri l’evento';
}

export function formatData(d?: string, conGiorno = false) {
  if (!d) return null;
  return new Date(d).toLocaleDateString('it-IT', conGiorno
    ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
    : { day: 'numeric', month: 'long', year: 'numeric' });
}

/** Card evento: tutta cliccabile. rapportoFisso = 4/3 (anteprima in home), altrimenti segue il ritaglio scelto. */
export default function CardEvento({ evento: e, rapportoFisso = false }: { evento: MediaSection; rapportoFisso?: boolean }) {
  const { foto, video } = contaContenuti(e);
  const Icona = video && !foto ? FilmStrip : foto ? Images : MusicNotes;
  return (
    <Link href={`/media/${e.slug}`} className="card-evento group block rounded-md overflow-hidden border border-border bg-surface">
      <div className="relative overflow-hidden bg-[#0a0a0a]" style={{ aspectRatio: rapportoFisso ? '4/3' : (e.thumbnail_ratio ?? '16/9') }}>
        {e.thumbnail_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={e.thumbnail_url} alt="" loading="lazy" className="card-evento-img w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gold/30"><Icona size={64} weight="thin" /></div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
        <span className="card-evento-invito absolute left-4 bottom-4 inline-flex items-center gap-2 rounded-full bg-red px-4 py-2 text-cream"
          style={{ fontFamily: 'EB Garamond, serif', fontSize: '1rem' }}>
          {video ? <Play size={16} weight="fill" /> : <Images size={16} weight="fill" />}
          {etichettaInvito(foto, video)}
        </span>
      </div>
      <div className="p-5">
        {e.event_date && (
          <p className="text-gold mb-1" style={{ fontFamily: 'EB Garamond, serif', fontStyle: 'italic', fontSize: '1rem' }}>
            {formatData(e.event_date)}
          </p>
        )}
        <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.3rem', color: '#F0EBE0', lineHeight: 1.25 }}>{e.title}</h3>
        {e.description && (
          <p className="text-muted mt-2 line-clamp-2" style={{ fontFamily: 'EB Garamond, serif', fontSize: '1rem' }}>{e.description}</p>
        )}
      </div>
    </Link>
  );
}
