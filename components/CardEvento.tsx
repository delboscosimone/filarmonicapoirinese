import { useId } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { MediaSection } from '@/lib/types';
import { isYouTube } from '@/lib/youtube';
import { Images, FilmStrip, MusicNotes, Play } from '@phosphor-icons/react/dist/ssr';


/** Conta gli album (link di tipo foto) e i video YouTube di un evento. */
export function contaContenuti(e: MediaSection) {
  const links = Array.isArray(e.links) ? e.links : [];
  const video = links.filter(l => isYouTube(l.url)).length;
  const foto = links.filter(l => !isYouTube(l.url) && l.type === 'foto').length;
  return { foto, video };
}

// «gli» davanti ai numeri che si leggono con la vocale (8, 11, 80…); shortcut: non copre 11000 e simili, che qui non capitano
const articolo = (n: number) => (n === 11 || String(n).startsWith('8') ? 'gli' : 'i');

function etichettaInvito(foto: number, video: number) {
  if (foto && video) return 'Foto e video'; // corto: «Guarda foto e video» va a capo a 360-375 px
  if (video) return video > 1 ? `Guarda ${articolo(video)} ${video} video` : 'Guarda il video';
  if (foto) return foto > 1 ? `Sfoglia ${articolo(foto)} ${foto} album` : 'Sfoglia le foto';
  return 'Apri l’evento';
}

/** Evento di meno di 30 giorni fa (o futuro): le foto possono ancora arrivare. Senza data: sì. */
export function fotoInArrivo(d?: string) {
  return !d || Date.now() - new Date(d).getTime() < 30 * 24 * 60 * 60 * 1000;
}

export function formatData(d?: string, conGiorno = false) {
  if (!d) return null;
  return new Date(d).toLocaleDateString('it-IT', conGiorno
    ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
    : { day: 'numeric', month: 'long', year: 'numeric' });
}

// Solo gli host di next.config.mjs passano dall'ottimizzatore; un URL incollato a mano dall'admin resta com'è
const ottimizzabile = (url: string) => /^https:\/\/([^/]+\.)?(supabase\.co|googleusercontent\.com)\//.test(url);

/** Larghezza/altezza del ritaglio della copertina ('16/9' → 1,78); senza copertina o senza ritaglio 16/9. */
export function rapportoCopertina(e: MediaSection) {
  const [l, a] = (e.thumbnail_ratio ?? '16/9').split('/').map(Number);
  return l > 0 && a > 0 ? l / a : 16 / 9;
}

/**
 * L'unico tipo di card del sito. Il solo link è il pulsante in fondo (o il titolo, se l'evento è vuoto):
 * il suo ::after copre tutta la card, così si clicca ovunque ma il nome accessibile resta quello scritto.
 * rapportoFisso = 4/3 (anteprima in home), altrimenti segue il ritaglio scelto.
 * h-full: la card riempie la cella o la riga che la contiene, e il pulsante resta in fondo (mt-auto).
 */
export default function CardEvento({ evento: e, rapportoFisso = false }: { evento: MediaSection; rapportoFisso?: boolean }) {
  const { foto, video } = contaContenuti(e);
  const Icona = video && !foto ? FilmStrip : foto ? Images : MusicNotes;
  const rapporto = rapportoFisso ? '4/3' : (e.thumbnail_ratio ?? '16/9');
  const conteggio = [foto && `${foto} album`, video && `${video} video`].filter(Boolean).join(', ');
  const data = e.event_date ? new Date(e.event_date) : null;
  const id = useId();
  const vuoto = !foto && !video;
  const href = `/media/${e.slug}`;
  // focus-visible:outline-none: il contorno del focus va su tutta la card (has-[a:focus-visible]), non sul solo link
  const copreCard = 'after:absolute after:inset-0 after:content-[\'\'] focus-visible:outline-none';

  return (
    <article className="card-evento manifesto group flex flex-col h-full has-[a:focus-visible]:outline has-[a:focus-visible]:outline-[3px] has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-[rgb(var(--c-oro))]">
      <div className="relative overflow-hidden" style={{ aspectRatio: rapporto }}>
        {e.thumbnail_url ? (
          <Image src={e.thumbnail_url} alt="" fill unoptimized={!ottimizzabile(e.thumbnail_url)}
            sizes={rapportoFisso ? '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 82vw' : '(min-width: 640px) 60vw, 100vw'}
            className="card-evento-img object-cover" />
        ) : (
          <div className="notte bg-surface absolute inset-0 flex items-center justify-center text-gold">
            <Icona size={56} weight="light" aria-hidden="true" />
          </div>
        )}
        {/* decorativo: la data si legge nel corpo */}
        {data && (
          <span aria-hidden="true" className="tagliando absolute top-3 left-3">
            <span className="tagliando-giorno">{data.getDate()}</span>
            <span className="tagliando-mese">
              {data.toLocaleDateString('it-IT', { month: 'short', year: 'numeric' }).replace('.', '')}
            </span>
          </span>
        )}
      </div>
      <div className="p-5 flex flex-col gap-1.5 flex-1">
        {e.event_date && <p className="piccolo text-muted">{formatData(e.event_date)}</p>}
        <h3 id={`${id}-t`} className="titolo-card">
          {vuoto ? <Link href={href} className={copreCard}>{e.title}</Link> : e.title}
        </h3>
        {conteggio && <p className="piccolo text-muted">{conteggio}</p>}
        {e.description && <p className="text-base line-clamp-2 text-cream/85">{e.description}</p>}
      </div>
      {vuoto ? (
        <span className="piccolo text-muted mt-auto mx-5 mb-5 inline-flex items-center gap-2">
          <Images size={20} weight="light" aria-hidden="true" />
          {fotoInArrivo(e.event_date) ? 'Foto in arrivo' : 'Ancora senza foto'}
        </span>
      ) : (
        // il nome comincia con la scritta visibile (WCAG 2.5.3), poi il titolo dell'evento
        <Link href={href} id={`${id}-b`} aria-labelledby={`${id}-b ${id}-t`} className={`btn-outline group-hover:bg-cream/10 mt-auto mx-5 mb-5 ${copreCard}`}>
          {video ? <Play size={20} weight="fill" aria-hidden="true" /> : <Images size={20} weight="fill" aria-hidden="true" />}
          {etichettaInvito(foto, video)}
        </Link>
      )}
    </article>
  );
}
