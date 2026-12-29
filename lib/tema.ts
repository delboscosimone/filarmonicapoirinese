// Stile del sito modificabile dall'editor: diventa variabili CSS applicate a tutta la pagina.

export interface Tema {
  coloreSfondo: string;     // notte
  coloreSuperficie: string; // portico
  coloreTesto: string;      // calce (nei pannelli .manifesto diventa lo sfondo)
  colorePrincipale: string; // rosso: pulsanti, tagliando, gran cassa
  coloreSecondario: string; // ottone: date, voce attiva, focus (solo su notte)
  coloreTenue: string;      // fumo: testi secondari
  coloreBandina: string;    // azzurro
  fontTitoli: string;
  fontTesto: string;
  scalaTitoli: number;      // 60–160 (%)
  dimensioneTesto: number;  // px
  arrotondamento: number;   // px
  versioneTema?: number;    // 2 = già portato sul rebranding (vedi temaCompleto)
}

export const temaDefault: Tema = {
  coloreSfondo: '#171A2E',
  coloreSuperficie: '#262A45',
  coloreTesto: '#F3F1EC',
  colorePrincipale: '#C2362A',
  coloreSecondario: '#E8B84A',
  coloreTenue: '#ABAABF',
  coloreBandina: '#3DAEEC',
  fontTitoli: 'Big Shoulders',
  fontTesto: 'Atkinson Hyperlegible Next',
  scalaTitoli: 100,
  dimensioneTesto: 18,
  arrotondamento: 12,
  versioneTema: 2,
};

// Default di prima del rebranding: un tema senza versioneTema salvato con questi valori prende quelli nuovi.
const VECCHI_DEFAULT: Partial<Record<keyof Tema, string | number>> = {
  coloreSfondo: '#080808', coloreSuperficie: '#111111', coloreTesto: '#F0EBE0', colorePrincipale: '#B22222',
  coloreSecondario: '#C9A84C', coloreTenue: '#7A6A58', coloreBandina: '#3B82F6',
  fontTitoli: 'Playfair Display', fontTesto: 'EB Garamond', arrotondamento: 6,
};

// Tutti i font sono serviti dal sito con next/font (lib/font.ts): variabile CSS messa su <html>, mai Google.
// Un font nuovo in FONT_DISPONIBILI va aggiunto anche qui e in lib/font.ts, se no resta il carattere di riserva.
const FONT_LOCALI: Record<string, string> = {
  'Big Shoulders': '--font-titoli-locale',
  'Atkinson Hyperlegible Next': '--font-testo-locale',
  'Playfair Display': '--font-playfair',
  'EB Garamond': '--font-eb-garamond',
  'Cinzel': '--font-cinzel',
  'Cormorant Garamond': '--font-cormorant',
  'Lora': '--font-lora',
  'Libre Baskerville': '--font-libre-baskerville',
  'Montserrat': '--font-montserrat',
  'Inter': '--font-inter',
};

export const FONT_DISPONIBILI: { label: string; value: string; tipo: 'serif' | 'sans-serif'; riserva?: string }[] = [
  { label: 'Big Shoulders (manifesto)', value: 'Big Shoulders', tipo: 'sans-serif', riserva: "'Barlow Condensed', sans-serif" },
  { label: 'Atkinson Hyperlegible (leggibilissimo)', value: 'Atkinson Hyperlegible Next', tipo: 'sans-serif', riserva: 'system-ui, sans-serif' },
  { label: 'Playfair Display (elegante)', value: 'Playfair Display', tipo: 'serif' },
  { label: 'EB Garamond (classico)', value: 'EB Garamond', tipo: 'serif' },
  { label: 'Cinzel (maiuscole romane)', value: 'Cinzel', tipo: 'serif' },
  { label: 'Cormorant Garamond (raffinato)', value: 'Cormorant Garamond', tipo: 'serif' },
  { label: 'Lora (leggibile)', value: 'Lora', tipo: 'serif' },
  { label: 'Libre Baskerville (libro)', value: 'Libre Baskerville', tipo: 'serif' },
  { label: 'Montserrat (moderno)', value: 'Montserrat', tipo: 'sans-serif' },
  { label: 'Inter (pulito)', value: 'Inter', tipo: 'sans-serif' },
];

function rgb(hex: string | undefined, riserva: string): [number, number, number] {
  const h = hex && /^#([0-9a-f]{6})$/i.test(hex) ? hex : riserva;
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const terna = (c: number[]) => c.join(' ');

// a mescolato a b: peso = quota di a (0–1)
const mix = (a: number[], b: number[], peso: number) => a.map((v, i) => Math.round(v * peso + b[i] * (1 - peso)));

function famiglia(nome: string) {
  const f = FONT_DISPONIBILI.find(x => x.value === nome);
  const locale = FONT_LOCALI[f?.value ?? nome];
  return `${locale ? `var(${locale}, '${nome}')` : `'${f?.value ?? nome}'`}, ${f?.riserva ?? f?.tipo ?? 'serif'}`;
}

/**
 * Tema salvato + default. La migrazione dai vecchi default avviene una volta sola: il risultato porta versioneTema 2
 * (migraPagina lo scrive nella pagina, l'editor lo salva), così un Playfair o un 6px scelti dopo restano.
 */
export function temaCompleto(t?: Partial<Tema> | null): Tema {
  if (Number(t?.versioneTema) >= 2) return { ...temaDefault, ...t };
  const salvato = Object.fromEntries(Object.entries(t ?? {}).filter(([k, v]) => {
    const vecchio = VECCHI_DEFAULT[k as keyof Tema];
    return vecchio === undefined || String(v).toLowerCase() !== String(vecchio).toLowerCase();
  }));
  return { ...temaDefault, ...salvato, versioneTema: 2 };
}

/** Variabili CSS lette da tailwind.config.ts e globals.css */
export function variabiliTema(parziale?: Partial<Tema> | null): Record<string, string> {
  const t = temaCompleto(parziale);
  const d = temaDefault;
  const sfondo = rgb(t.coloreSfondo, d.coloreSfondo);
  const testo = rgb(t.coloreTesto, d.coloreTesto);
  return {
    '--c-sfondo': terna(sfondo),
    '--c-superficie': terna(rgb(t.coloreSuperficie, d.coloreSuperficie)),
    '--c-crema': terna(testo),
    '--c-rosso': terna(rgb(t.colorePrincipale, d.colorePrincipale)),
    '--c-oro': terna(rgb(t.coloreSecondario, d.coloreSecondario)),
    '--c-muted': terna(rgb(t.coloreTenue, d.coloreTenue)),
    '--c-blu': terna(rgb(t.coloreBandina, d.coloreBandina)),
    // Nei pannelli .manifesto sfondo e testo si scambiano: il tenue si ricava da lì
    '--c-muted-manifesto': terna(mix(sfondo, testo, 0.75)),
    '--f-titoli': famiglia(t.fontTitoli),
    '--f-testo': famiglia(t.fontTesto),
    '--scala-titoli': String(Math.min(160, Math.max(60, Number(t.scalaTitoli) || 100)) / 100),
    '--dim-testo': `${Math.min(24, Math.max(14, Number(t.dimensioneTesto) || 18))}px`,
    '--raggio': `${Math.min(32, Math.max(0, Number(t.arrotondamento) || 0))}px`,
  };
}
