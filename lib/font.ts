import {
  Atkinson_Hyperlegible_Next, Big_Shoulders, Cinzel, Cormorant_Garamond, EB_Garamond, Inter, Libre_Baskerville, Lora, Montserrat, Playfair_Display,
} from 'next/font/google';

// Font serviti dal sito stesso (next/font li scarica alla build): nessuna richiesta a Google dal browser del visitatore.
// Variabili senza weight: un solo file variabile per stile invece di uno per peso. Letti da famiglia() in lib/tema.ts.
const titoli = Big_Shoulders({ subsets: ['latin'], variable: '--font-titoli-locale' });
const testo = Atkinson_Hyperlegible_Next({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--font-testo-locale' });
// Gli altri caratteri scelti dall'editor (FONT_LOCALI in lib/tema.ts): anche loro dal sito, mai da Google (lo dice l'informativa privacy).
// preload: false perché il browser scarica un file solo se una regola CSS usa davvero quel carattere.
const playfair = Playfair_Display({ subsets: ['latin'], preload: false, style: ['normal', 'italic'], variable: '--font-playfair' });
const ebGaramond = EB_Garamond({ subsets: ['latin'], preload: false, style: ['normal', 'italic'], variable: '--font-eb-garamond' });
const cinzel = Cinzel({ subsets: ['latin'], preload: false, variable: '--font-cinzel' });
const cormorant = Cormorant_Garamond({ subsets: ['latin'], preload: false, style: ['normal', 'italic'], variable: '--font-cormorant' });
const lora = Lora({ subsets: ['latin'], preload: false, style: ['normal', 'italic'], variable: '--font-lora' });
const libreBaskerville = Libre_Baskerville({ subsets: ['latin'], preload: false, style: ['normal', 'italic'], variable: '--font-libre-baskerville' });
const montserrat = Montserrat({ subsets: ['latin'], preload: false, style: ['normal', 'italic'], variable: '--font-montserrat' });
const inter = Inter({ subsets: ['latin'], preload: false, style: ['normal', 'italic'], variable: '--font-inter' });

/** Classi che definiscono le variabili --font-*: su <html> (layout) e sul contenitore dell'anteprima dell'editor (iframe). */
export const classiFont = [titoli, testo, playfair, ebGaramond, cinzel, cormorant, lora, libreBaskerville, montserrat, inter]
  .map(f => f.variable).join(' ');
