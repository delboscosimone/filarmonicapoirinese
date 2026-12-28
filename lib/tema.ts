// Stile del sito modificabile dall'editor: diventa variabili CSS applicate a tutta la pagina.

export interface Tema {
  coloreSfondo: string;
  coloreSuperficie: string;
  coloreTesto: string;
  colorePrincipale: string; // pulsanti, accenti (rosso)
  coloreSecondario: string; // dettagli, icone (oro)
  coloreTenue: string;      // testi secondari
  coloreBandina: string;
  fontTitoli: string;
  fontTesto: string;
  scalaTitoli: number;      // 70–140 (%)
  dimensioneTesto: number;  // px
  arrotondamento: number;   // px
}

export const temaDefault: Tema = {
  coloreSfondo: '#080808',
  coloreSuperficie: '#111111',
  coloreTesto: '#F0EBE0',
  colorePrincipale: '#B22222',
  coloreSecondario: '#C9A84C',
  coloreTenue: '#7A6A58',
  coloreBandina: '#3B82F6',
  fontTitoli: 'Playfair Display',
  fontTesto: 'EB Garamond',
  scalaTitoli: 100,
  dimensioneTesto: 18,
  arrotondamento: 6,
};

// Font già caricati dal layout: non serve scaricarli di nuovo.
const FONT_GIA_CARICATI = ['Playfair Display', 'EB Garamond', 'Cinzel'];

export const FONT_DISPONIBILI: { label: string; value: string; tipo: 'serif' | 'sans-serif' }[] = [
  { label: 'Playfair Display (elegante)', value: 'Playfair Display', tipo: 'serif' },
  { label: 'EB Garamond (classico)', value: 'EB Garamond', tipo: 'serif' },
  { label: 'Cinzel (maiuscole romane)', value: 'Cinzel', tipo: 'serif' },
  { label: 'Cormorant Garamond (raffinato)', value: 'Cormorant Garamond', tipo: 'serif' },
  { label: 'Lora (leggibile)', value: 'Lora', tipo: 'serif' },
  { label: 'Libre Baskerville (libro)', value: 'Libre Baskerville', tipo: 'serif' },
  { label: 'Montserrat (moderno)', value: 'Montserrat', tipo: 'sans-serif' },
  { label: 'Inter (pulito)', value: 'Inter', tipo: 'sans-serif' },
];

function tripletta(hex: string, riserva: string): string {
  const h = /^#([0-9a-f]{6})$/i.test(hex) ? hex : riserva;
  const n = parseInt(h.slice(1), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

function famiglia(nome: string) {
  const f = FONT_DISPONIBILI.find(x => x.value === nome);
  return `'${f?.value ?? nome}', ${f?.tipo ?? 'serif'}`;
}

export function temaCompleto(t?: Partial<Tema> | null): Tema {
  return { ...temaDefault, ...(t ?? {}) };
}

/** Variabili CSS lette da tailwind.config.ts e globals.css */
export function variabiliTema(parziale?: Partial<Tema> | null): Record<string, string> {
  const t = temaCompleto(parziale);
  const d = temaDefault;
  return {
    '--c-sfondo': tripletta(t.coloreSfondo, d.coloreSfondo),
    '--c-superficie': tripletta(t.coloreSuperficie, d.coloreSuperficie),
    '--c-crema': tripletta(t.coloreTesto, d.coloreTesto),
    '--c-rosso': tripletta(t.colorePrincipale, d.colorePrincipale),
    '--c-oro': tripletta(t.coloreSecondario, d.coloreSecondario),
    '--c-muted': tripletta(t.coloreTenue, d.coloreTenue),
    '--c-blu': tripletta(t.coloreBandina, d.coloreBandina),
    '--f-titoli': famiglia(t.fontTitoli),
    '--f-testo': famiglia(t.fontTesto),
    '--scala-titoli': String(Math.min(160, Math.max(60, Number(t.scalaTitoli) || 100)) / 100),
    '--dim-testo': `${Math.min(24, Math.max(14, Number(t.dimensioneTesto) || 18))}px`,
    '--raggio': `${Math.min(32, Math.max(0, Number(t.arrotondamento) || 0))}px`,
  };
}

export function urlFontGoogle(parziale?: Partial<Tema> | null): string | null {
  const t = temaCompleto(parziale);
  const daCaricare = [...new Set([t.fontTitoli, t.fontTesto])].filter(f => !FONT_GIA_CARICATI.includes(f)
    && FONT_DISPONIBILI.some(x => x.value === f));
  if (!daCaricare.length) return null;
  return `https://fonts.googleapis.com/css2?${daCaricare.map(f => `family=${f.replace(/ /g, '+')}:ital,wght@0,400;0,600;0,700;1,400`).join('&')}&display=swap`;
}
