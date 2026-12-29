'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Play, X } from '@phosphor-icons/react/dist/ssr';

export interface VideoYT {
  id: string;
  /** titolo accessibile (etichetta, oppure «Video N: titolo dell'evento») */
  titolo: string;
  /** etichetta scritta dall'admin, può essere vuota */
  label: string;
}

// Stessa griglia degli album in page.tsx: auto-fit, e stretta con 1 o 2 elementi
const stileGriglia = (n: number): React.CSSProperties => ({
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))',
  ...(n <= 2 ? { maxWidth: '40rem' } : {}),
});

/**
 * Miniature dei video: l'iframe di YouTube entra nella pagina solo dopo il clic (privacy: prima nessun contatto con Google;
 * la miniatura passa dall'ottimizzatore di Next, quindi la scarica il server). grande = una miniatura a tutta larghezza per riga.
 */
export default function VideoGrid({ video, grande = false }: { video: VideoYT[]; grande?: boolean }) {
  const [aperto, setAperto] = useState<VideoYT | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const origine = useRef<HTMLElement | null>(null);
  const [senzaHD, setSenzaHD] = useState<string[]>([]); // video senza maxresdefault (YouTube risponde 404): si ripiega su hqdefault

  // <dialog> nativo: showModal rende inerte il resto della pagina. Esc chiude, ma non se il focus è dentro l'iframe
  // di YouTube (i tasti vanno al suo documento): per questo c'è un secondo «Chiudi» dopo il video.
  useEffect(() => {
    const d = dialogRef.current;
    if (!d || !aperto) return;
    if (!d.open) d.showModal();
    const html = document.documentElement;
    const prima = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => { html.style.overflow = prima; };
  }, [aperto]);

  function apri(v: VideoYT, el: HTMLElement) {
    origine.current = el;
    setAperto(v);
  }

  function chiudi() {
    dialogRef.current?.close();
  }

  // scatta sia con Chiudi sia con Esc: smonta l'iframe (ferma il video) e riporta il focus sulla miniatura
  function dopoChiusura() {
    setAperto(null);
    origine.current?.focus();
  }

  return (
    <>
      <ul className={grande ? 'grid gap-10' : 'grid gap-4'} style={grande ? undefined : stileGriglia(video.length)}>
        {video.map((v, i) => (
          <li key={`${i}-${v.id}`}>
            <button type="button" onClick={e => apri(v, e.currentTarget)} aria-label={`Guarda il video: ${v.titolo}`}
              aria-haspopup="dialog" className="group block w-full text-left rounded-md">
              <span className="relative block overflow-hidden rounded-md bg-surface" style={{ aspectRatio: '16/9' }}>
                <Image src={`https://img.youtube.com/vi/${v.id}/${grande && !senzaHD.includes(v.id) ? 'maxresdefault' : 'hqdefault'}.jpg`} alt="" fill
                  onError={() => grande && setSenzaHD(l => l.includes(v.id) ? l : [...l, v.id])}
                  sizes={grande ? '(min-width: 1280px) 1104px, 100vw' : '(min-width: 640px) 33vw, 100vw'}
                  className="card-evento-img object-cover" />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className={`flex items-center justify-center rounded-full bg-red border-[3px] border-gold ${grande ? 'w-20 h-20' : 'w-14 h-14'}`}
                    style={{ color: 'rgb(var(--t-calce))' }}>
                    <Play size={grande ? 36 : 24} weight="fill" aria-hidden="true" />
                  </span>
                </span>
              </span>
              {v.label && <span className="block mt-2 font-semibold text-base leading-snug text-cream">{v.label}</span>}
            </button>
          </li>
        ))}
      </ul>
      <p className="piccolo text-muted mt-4">Avviando il video, YouTube (Google) riceve i tuoi dati.</p>

      <dialog ref={dialogRef} onClose={dopoChiusura} aria-labelledby="video-titolo"
        onClick={e => { if (e.target === e.currentTarget) chiudi(); }}
        className="notte w-[calc(100%-2rem)] max-w-[900px] max-h-[calc(100dvh-2rem)] m-auto p-0 bg-transparent text-cream backdrop:bg-black/90">
        {aperto && (
          <div className="p-1">
            <div className="flex items-center justify-between gap-4 mb-3">
              <h2 id="video-titolo" className="titolo-card min-w-0 break-words">{aperto.titolo}</h2>
              <button type="button" onClick={chiudi} className="btn-outline btn-piccolo shrink-0">
                <X size={20} aria-hidden="true" /> Chiudi
              </button>
            </div>
            <div className="relative overflow-hidden rounded-md" style={{ aspectRatio: '16/9' }}>
              <iframe src={`https://www.youtube-nocookie.com/embed/${aperto.id}?autoplay=1&rel=0`} title={aperto.titolo}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen className="absolute inset-0 w-full h-full border-0" />
            </div>
            <div className="flex justify-end mt-3">
              <button type="button" onClick={chiudi} className="btn-outline btn-piccolo">
                <X size={20} aria-hidden="true" /> Chiudi il video
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
