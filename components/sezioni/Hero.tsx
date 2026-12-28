import Image from 'next/image';
import Link from 'next/link';

export interface HeroProps {
  sopratitolo: string;
  titolo1: string;
  titolo2: string;
  testo: string;
  bottone1: string;
  bottone2: string;
}

export const heroDefault: HeroProps = {
  sopratitolo: 'Poirino, dal 1810',
  titolo1: 'Filarmonica',
  titolo2: 'Poirinese',
  testo: 'Suoniamo a Poirino da più di duecento anni: in piazza, in chiesa, alle feste e ovunque ci sia qualcosa da festeggiare. E cerchiamo sempre nuovi musicisti, di ogni età.',
  bottone1: 'La nostra storia',
  bottone2: 'Guarda la galleria',
};

export default function Hero(p: HeroProps) {
  return (
    <section id="home"
      className="relative min-h-[100svh] flex flex-col items-center justify-center overflow-hidden noise px-5 pt-20 pb-16"
      style={{ background: 'radial-gradient(ellipse at 50% 35%, #2a0707 0%, rgb(var(--c-sfondo)) 68%)' }}>
      <div className="anim-fade relative z-10">
        <Image src="/logo-filarmonica-trasparente.png" alt="Stemma della Filarmonica Poirinese" width={138} height={150} priority />
      </div>
      <p className="anim-fade-up anim-d2 relative z-10 mt-6 text-gold"
        style={{ fontFamily: 'var(--f-testo)', fontStyle: 'italic', fontSize: '1.2rem' }}>
        {p.sopratitolo}
      </p>
      <h1 className="anim-fade-up anim-d3 relative z-10 text-center mt-2"
        style={{ fontFamily: 'var(--f-titoli)', fontWeight: 700, lineHeight: 0.95, letterSpacing: '-0.02em',
          fontSize: 'calc(clamp(3.2rem, 13vw, 8.5rem) * var(--scala-titoli))', color: 'rgb(var(--c-crema))' }}>
        {p.titolo1}
        <br />
        <em style={{ color: 'rgb(var(--c-rosso))' }}>{p.titolo2}</em>
      </h1>
      <p className="anim-fade-up anim-d4 relative z-10 mt-8 max-w-xl text-center text-cream/75"
        style={{ fontFamily: 'var(--f-testo)', fontSize: '1.2rem', lineHeight: 1.6 }}>
        {p.testo}
      </p>
      <div className="anim-fade-up anim-d5 relative z-10 mt-10 flex flex-wrap gap-4 justify-center">
        <a href="#chi-siamo" className="btn-red">{p.bottone1}</a>
        <Link href="/galleria" className="btn-outline">{p.bottone2}</Link>
      </div>
    </section>
  );
}
