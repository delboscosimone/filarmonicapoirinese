'use client';
import { useEffect, useRef, useState } from 'react';

/** Barra fissa degli anni della galleria. Ogni voce è { id della section, etichetta }. Non va mai a capo. */
export default function BarraAnni({ anni }: { anni: { id: string; nome: string }[] }) {
  const [attivo, setAttivo] = useState<string | null>(null);
  const barra = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const obs = new IntersectionObserver(entries => {
      const visibile = entries.find(e => e.isIntersecting);
      if (visibile) setAttivo(visibile.target.id);
    }, { rootMargin: '-30% 0px -60% 0px' });
    anni.forEach(a => { const el = document.getElementById(a.id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, [anni]);

  useEffect(() => {
    if (!attivo) return;
    const chip = barra.current?.querySelector<HTMLElement>(`a[href="#${attivo}"]`);
    const fermo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    chip?.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: fermo ? 'auto' : 'smooth' });
  }, [attivo]);

  return (
    <nav aria-label="Anni" className="sticky top-[var(--alt-header)] z-40 bg-bg/[.96] backdrop-blur-[10px] shadow-[0_1px_0_rgb(var(--c-crema)/0.08)]">
      <ul ref={barra} className="contenitore flex gap-2 overflow-x-auto snap-x py-3 whitespace-nowrap">
        {anni.map(a => (
          <li key={a.id} className="snap-start shrink-0">
            <a href={`#${a.id}`} className="chip" aria-current={attivo === a.id ? 'true' : undefined}>{a.nome}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
