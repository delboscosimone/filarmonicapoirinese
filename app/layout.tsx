import type { Metadata, Viewport } from 'next';
import './globals.css';
import { getTemaPubblicato } from '@/lib/pagina';
import { temaCompleto, temaDefault, variabiliTema } from '@/lib/tema';
import { classiFont } from '@/lib/font';

const DESCRIZIONE = 'La banda di Poirino dal 1810. Scuola di musica, Bandina per i ragazzi, foto e video delle nostre feste. Vieni a suonare con noi.';

// viewport-fit=cover serve per il menù in basso sugli iPhone con la barra home; il colore della barra segue il tema
export async function generateViewport(): Promise<Viewport> {
  const sfondo = temaCompleto(await getTemaPubblicato()).coloreSfondo;
  return { viewportFit: 'cover', themeColor: /^#[0-9a-f]{6}$/i.test(sfondo) ? sfondo : temaDefault.coloreSfondo };
}

export const metadata: Metadata = {
  metadataBase: new URL('https://www.filarmonicapoirinese.it'),
  title: {
    default: 'Filarmonica Poirinese, la banda di Poirino dal 1810',
    template: '%s | Filarmonica Poirinese',
  },
  description: DESCRIZIONE,
  keywords: ['filarmonica', 'poirino', 'banda musicale', 'concerti', 'piemonte', 'torino', 'musica', 'bandina poirinese', 'filarmonica poirinese'],
  authors: [{ name: 'Filarmonica Poirinese', url: 'https://www.filarmonicapoirinese.it' }],
  creator: 'Filarmonica Poirinese',
  publisher: 'Filarmonica Poirinese',
  alternates: {
    canonical: 'https://www.filarmonicapoirinese.it',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: 'Filarmonica Poirinese, la banda di Poirino dal 1810',
    description: DESCRIZIONE,
    url: 'https://www.filarmonicapoirinese.it',
    siteName: 'Filarmonica Poirinese',
    locale: 'it_IT',
    type: 'website',
    images: [{
      url: 'https://www.filarmonicapoirinese.it/og-image.jpg',
      width: 1200,
      height: 630,
      alt: 'Filarmonica Poirinese, la banda di Poirino dal 1810',
    }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Filarmonica Poirinese, la banda di Poirino dal 1810',
    description: DESCRIZIONE,
    images: ['https://www.filarmonicapoirinese.it/og-image.jpg'],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'MusicGroup',
  name: 'Filarmonica Poirinese',
  legalName: 'Filarmonica Poirinese A.P.S.',
  description: DESCRIZIONE,
  url: 'https://www.filarmonicapoirinese.it',
  logo: 'https://www.filarmonicapoirinese.it/logo-filarmonica-trasparente.png',
  image: 'https://www.filarmonicapoirinese.it/og-image.jpg',
  email: 'info@filarmonicapoirinese.it',
  foundingDate: '1810',
  genre: 'Banda musicale',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Via Paolo Gaidano 2',
    postalCode: '10046',
    addressLocality: 'Poirino',
    addressRegion: 'TO',
    addressCountry: 'IT',
  },
  sameAs: [
    'https://www.facebook.com/p/Filarmonica-Poirinese-100066956124543/',
    'https://www.instagram.com/filarmonicapoirinese/',
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Lo stile scelto nell'editor vale per tutte le pagine (galleria ed eventi compresi)
  const tema = await getTemaPubblicato();
  return (
    <html lang="it" className={classiFont} style={variabiliTema(tema) as React.CSSProperties}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
