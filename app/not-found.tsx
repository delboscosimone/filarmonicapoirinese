import Link from 'next/link';
import Image from 'next/image';

export default function NotFound() {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4"
      style={{ background: 'radial-gradient(ellipse at 50% 40%, #1a0505 0%, rgb(var(--c-sfondo)) 70%)' }}
    >
      <Image src="/logo-filarmonica-trasparente.png" alt="Logo" width={73} height={80} className="opacity-40 mb-8" />
      <p
        style={{ fontFamily: 'Cinzel, serif', fontSize: '0.65rem', letterSpacing: '0.4em', color: 'rgb(var(--c-oro))' }}
        className="mb-4"
      >
        404 — PAGINA NON TROVATA
      </p>
      <h1
        style={{ fontFamily: 'var(--f-titoli)', fontSize: 'clamp(2rem, 5vw, 3.5rem)', color: 'rgb(var(--c-crema))' }}
        className="mb-4 text-center"
      >
        La partitura è andata persa
      </h1>
      <p
        className="text-muted text-center mb-10"
        style={{ fontFamily: 'var(--f-testo)', fontStyle: 'italic', fontSize: '1.1rem' }}
      >
        La pagina che stai cercando non esiste o è stata rimossa.
      </p>
      <Link href="/" className="btn-red">Torna alla home</Link>
    </div>
  );
}
