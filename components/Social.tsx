import { FacebookLogo, InstagramLogo } from '@phosphor-icons/react/dist/ssr';

export const FACEBOOK_URL = 'https://www.facebook.com/p/Filarmonica-Poirinese-100066956124543/';
export const INSTAGRAM_URL = 'https://www.instagram.com/filarmonicapoirinese/';

const NUOVA_SCHEDA = <span className="sr-only"> (si apre in una nuova scheda)</span>;

// sinistra: titolo come testo ma allineato a sinistra (colonna dei Contatti)
export default function Social({ titolo = 'Seguici', compatto = false, sinistra = false }: { titolo?: string; compatto?: boolean; sinistra?: boolean }) {
  return (
    <div className={compatto || sinistra ? '' : 'text-center'}>
      {/* compatto = colonna del footer, dove fa da titoletto; altrove resta un testo per non rompere l'ordine dei titoli */}
      {compatto
        ? <h2 className="etichetta text-cream mb-4">{titolo}</h2>
        : <p className="font-display font-extrabold text-[1.75rem] leading-tight text-cream mb-4">{titolo}</p>}
      <div className={`flex gap-3 ${compatto ? 'flex-col items-start' : sinistra ? 'flex-wrap' : 'flex-wrap justify-center'}`}>
        <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className="btn-social">
          <FacebookLogo size={22} weight="fill" aria-hidden="true" /> Facebook{NUOVA_SCHEDA}
        </a>
        <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="btn-social">
          <InstagramLogo size={22} weight="fill" aria-hidden="true" /> Instagram{NUOVA_SCHEDA}
        </a>
      </div>
    </div>
  );
}
