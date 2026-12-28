import { FacebookLogo, InstagramLogo } from '@phosphor-icons/react/dist/ssr';

export const FACEBOOK_URL = 'https://www.facebook.com/p/Filarmonica-Poirinese-100066956124543/';
export const INSTAGRAM_URL = 'https://www.instagram.com/filarmonicapoirinese/';

export default function Social({ titolo = 'Seguici' }: { titolo?: string }) {
  return (
    <div className="text-center">
      <p className="mb-4 text-cream/70" style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.35rem' }}>{titolo}</p>
      <div className="flex flex-wrap gap-3 justify-center">
        <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className="btn-social">
          <FacebookLogo size={22} weight="fill" /> Facebook
        </a>
        <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="btn-social">
          <InstagramLogo size={22} weight="regular" /> Instagram
        </a>
      </div>
    </div>
  );
}
