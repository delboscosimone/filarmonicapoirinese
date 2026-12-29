'use client';
// Controllo di leggibilità dei colori del tema. Usa il runtime di Puck (createUsePuck): va importato SOLO
// da app/admin/editor/page.tsx, mai da config.tsx, altrimenti l'editor finisce nel bundle della homepage.
import { createUsePuck } from '@puckeditor/core';
import { CheckCircle, WarningCircle } from '@phosphor-icons/react/dist/ssr';
import { temaCompleto, type Tema } from '@/lib/tema';
import { contrasto, esadecimale } from '@/components/editor/contrasto';
import { ROSSO, TENUE, VERDE } from '@/components/editor/campi';

const usePuckCampi = createUsePuck();

const COPPIE: { nome: string; testo: keyof Tema; fondo: keyof Tema; minimo: number }[] = [
  { nome: 'Testo sullo sfondo', testo: 'coloreTesto', fondo: 'coloreSfondo', minimo: 4.5 },
  { nome: 'Testo sui riquadri', testo: 'coloreTesto', fondo: 'coloreSuperficie', minimo: 4.5 },
  { nome: 'Testi secondari sullo sfondo', testo: 'coloreTenue', fondo: 'coloreSfondo', minimo: 4.5 },
  { nome: 'Testi secondari sui riquadri', testo: 'coloreTenue', fondo: 'coloreSuperficie', minimo: 4.5 },
  { nome: 'Accento sullo sfondo', testo: 'coloreSecondario', fondo: 'coloreSfondo', minimo: 4.5 },
  { nome: 'Accento sui riquadri', testo: 'coloreSecondario', fondo: 'coloreSuperficie', minimo: 4.5 },
  { nome: 'Colore principale sullo sfondo', testo: 'colorePrincipale', fondo: 'coloreSfondo', minimo: 3 },
  // niente «principale sui riquadri»: lì il rosso è solo fondo di pulsanti e tagliandi, con testo calce (coppia qui sotto)
  { nome: 'Testo dei pulsanti principali', testo: 'coloreTesto', fondo: 'colorePrincipale', minimo: 4.5 },
  { nome: 'Pulsante della Bandina', testo: 'coloreSfondo', fondo: 'coloreBandina', minimo: 4.5 },
  { nome: 'Accento dei pannelli chiari', testo: 'colorePrincipale', fondo: 'coloreTesto', minimo: 4.5 },
];

// Per difetto: 4,47 si mostra «4,4» e non «4,5», così un valore che non passa non sembra passare
const numero = (n: number) => (Math.floor(n * 10) / 10).toLocaleString('it-IT', { maximumFractionDigits: 1 });

export function CampoLeggibilita({ field }: { field: { label?: string } }) {
  const radice = usePuckCampi(s => s.appState.data.root.props) as Partial<Tema> | undefined;
  const tema = temaCompleto(radice);
  const righe = COPPIE.map(c => {
    const a = tema[c.testo], b = tema[c.fondo];
    const valore = esadecimale(a) && esadecimale(b) ? contrasto(a, b) : 0;
    return { ...c, valore, ok: valore >= c.minimo };
  });
  const problemi = righe.filter(r => !r.ok).length;
  return (
    <div style={{ display: 'grid', gap: 8, fontSize: 14 }}>
      <span style={{ fontWeight: 600 }}>{field.label}</span>
      <p style={{ margin: 0, color: problemi ? ROSSO : VERDE, fontWeight: 600 }} role="status">
        {problemi ? `${problemi === 1 ? 'Una coppia di colori si legge' : `${problemi} coppie di colori si leggono`} male. Puoi pubblicare lo stesso, ma è meglio correggere.` : 'Tutti i colori si leggono bene.'}
      </p>
      <ul style={{ display: 'grid', gap: 6, margin: 0, padding: 0, listStyle: 'none' }}>
        {righe.map(r => (
          <li key={r.nome} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {r.ok
              ? <CheckCircle size={20} weight="fill" color={VERDE} aria-label="Va bene" />
              : <WarningCircle size={20} weight="fill" color={ROSSO} aria-label="Si legge male" />}
            <span style={{ flex: 1 }}>{r.nome}</span>
            <span style={{ fontVariantNumeric: 'tabular-nums', color: r.ok ? TENUE : ROSSO, fontWeight: r.ok ? 400 : 600 }}>
              {numero(r.valore)} su {numero(r.minimo)}
            </span>
          </li>
        ))}
      </ul>
      <p style={{ margin: 0, color: TENUE }}>
        I pannelli chiari usano il colore del testo come sfondo e il colore di sfondo come testo.
      </p>
    </div>
  );
}
