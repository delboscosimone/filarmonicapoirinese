import { cache } from 'react';
import type { Data } from '@puckeditor/core';
import { temaCompleto, type Tema } from '@/lib/tema';
import { CHIAVE_PAGINA } from '@/lib/pagina-chiavi';
import { heroDefault } from '@/components/sezioni/Hero';
import { chiSiamoDefault } from '@/components/sezioni/ChiSiamo';
import { bandinaDefault } from '@/components/sezioni/Bandina';
import { attivitaDefault } from '@/components/sezioni/Attivita';
import { scuolaDefault } from '@/components/sezioni/Scuola';
import { anteprimaGalleriaDefault } from '@/components/sezioni/AnteprimaGalleria';
import { contattiDefault } from '@/components/sezioni/Contatti';

// Testi di partenza di prima del rebranding (copiati dai xxxDefault del commit 59f019f).
// Un testo salvato identico a questi prende il nuovo default; quelli scritti a mano restano.
const VECCHI_TESTI: Record<string, Record<string, unknown>> = {
  Hero: {
    sopratitolo: 'Poirino, dal 1810',
    testo: 'Suoniamo a Poirino da più di duecento anni: in piazza, in chiesa, alle feste e ovunque ci sia qualcosa da festeggiare. E cerchiamo sempre nuovi musicisti, di ogni età.',
    bottone1: 'La nostra storia',
    bottone2: 'Guarda la galleria',
  },
  ChiSiamo: {
    titolo: 'Più di 200 anni di musica',
    testo: `La Filarmonica Poirinese è nata nel 1810 ed è una delle bande più antiche del Piemonte. Da allora non abbiamo mai smesso di suonare per Poirino.

Nel 2010 abbiamo festeggiato i nostri primi duecento anni, insieme a tutte le generazioni di musicisti poirinesi che sono passate di qui.

Oggi ci dirige il Maestro {direttore}. Suoniamo alle feste del paese, alle cerimonie civili e religiose e in concerto, e ci divertiamo ancora come il primo giorno.

Siamo un'associazione di promozione sociale (A.P.S.) con sede a Poirino: chiunque ami la musica, giovane o meno giovane, qui trova posto.`,
  },
  Bandina: {
    titolo: 'La Bandina, la banda dei ragazzi',
    testo: `La **Bandina Poirinese** è il gruppo dei più giovani: qui si impara a suonare insieme, si fanno le prime prove e i primi concerti, e si cresce fino ad arrivare nella Filarmonica.

I ragazzi suonano con noi alle feste del paese. Si studia, ci si diverte e si fa squadra.`,
  },
  Attivita: {
    titolo: 'Dove ci trovate durante l’anno',
    voci: [
      { icona: 'MaskHappy', titolo: 'Carnevale di Poirino', testo: 'Accompagniamo il corteo dei carri fino in Piazza Italia, quando Barba Pero e Magna Danda ricevono le chiavi della città.' },
      { icona: 'Sun', titolo: 'Concerto d’estate', testo: 'In Piazza Europa, il concerto più atteso dell’estate: si va dal pop ai grandi classici.' },
      { icona: 'Flag', titolo: '25 aprile e feste del paese', testo: 'Ci siamo alle cerimonie civili e religiose: Festa della Liberazione, festa patronale e ogni momento importante per Poirino.' },
      { icona: 'UsersThree', titolo: 'Raduni bandistici', testo: 'Organizziamo raduni e ci andiamo volentieri: giornate di musica con bande da tutto il Piemonte.' },
      { icona: 'Snowflake', titolo: 'Concerto di Natale', testo: 'Ogni dicembre un concerto speciale, tra piazze e chiese, per farci gli auguri a suon di musica.' },
    ],
  },
  Scuola: {
    titolo: 'Scuola di musica',
    testo: 'Lezioni per bambini, ragazzi e adulti, anche se non hai mai preso in mano uno strumento. Scegli cosa ti piace e scrivici: ti diciamo giorni, orari e insegnanti.',
  },
  AnteprimaGalleria: {
    titolo: 'Le foto e i video dei nostri eventi',
    testo: 'Concerti, sfilate, feste: se c’eri ritrovati, se non c’eri guarda cosa ti sei perso.',
    bottone: 'Apri tutta la galleria',
  },
  Contatti: {
    titolo: 'Vieni a suonare con noi',
    testo: 'Ragazzi o adulti, principianti o già musicisti: c’è posto per tutti. I più giovani iniziano nella Bandina, gli altri entrano direttamente nella Filarmonica. Compila qui sotto e il messaggio WhatsApp è già pronto.',
  },
};

const NUOVI_TESTI: Record<string, Record<string, unknown>> = {
  Hero: { ...heroDefault }, ChiSiamo: { ...chiSiamoDefault }, Bandina: { ...bandinaDefault }, Attivita: { ...attivitaDefault },
  Scuola: { ...scuolaDefault }, AnteprimaGalleria: { ...anteprimaGalleriaDefault }, Contatti: { ...contattiDefault },
};

// Ordine vecchio e nuovo della home: prima suonare, poi le foto, poi la storia
const VECCHIO_ORDINE = ['Hero', 'ChiSiamo', 'Bandina', 'Attivita', 'Scuola', 'AnteprimaGalleria', 'Contatti'];
export const ORDINE_HOME = ['Hero', 'Scuola', 'Bandina', 'AnteprimaGalleria', 'Attivita', 'ChiSiamo', 'Contatti'];

// Le voci si confrontano solo per i campi che contano (Puck può aggiungere chiavi sue)
const firma = (v: unknown) => JSON.stringify(Array.isArray(v)
  ? v.map(x => ({ icona: x?.icona, titolo: x?.titolo, testo: x?.testo }))
  : v);

/**
 * Porta una pagina salvata prima del rebranding sui testi, sull'ordine e sul tema nuovi.
 * Cambia solo ciò che è identico ai vecchi default: le modifiche fatte dall'admin restano.
 */
export function migraPagina<D extends Data>(data: D): D {
  // shortcut: guarda solo i blocchi in cima alla pagina, non quelli dentro Sezione o Colonne (le sezioni pronte stanno lì)
  let content = data.content.map(blocco => {
    const vecchi = VECCHI_TESTI[blocco.type];
    if (!vecchi) return blocco;
    const props: Record<string, unknown> = { ...blocco.props };
    for (const [chiave, vecchio] of Object.entries(vecchi)) {
      if (firma(props[chiave]) === firma(vecchio)) props[chiave] = NUOVI_TESTI[blocco.type][chiave];
    }
    return { ...blocco, props };
  });
  if (firma(content.map(b => b.type)) === firma(VECCHIO_ORDINE)) {
    content = ORDINE_HOME.map(t => content.find(b => b.type === t)!);
  }
  const radice = (data.root?.props ?? {}) as Partial<Tema>;
  return { ...data, root: { ...data.root, props: { ...radice, ...temaCompleto(radice) } }, content } as D;
}

/** Homepage pubblicata dall'editor (già migrata), o null se non è mai stata pubblicata (si usano le sezioni di partenza). */
export const getPaginaPubblicata = cache(async (): Promise<Data | null> => {
  try {
    // import dinamico: così migraPagina si può usare anche nel browser (editor) senza tirarsi dietro Supabase
    const { supabase } = await import('@/lib/supabase');
    const { data } = await supabase.from('site_settings').select('value').eq('key', CHIAVE_PAGINA).maybeSingle();
    const v = data?.value as Data | undefined;
    return v && Array.isArray(v.content) ? migraPagina(v) : null;
  } catch {
    return null;
  }
});

export async function getTemaPubblicato(): Promise<Partial<Tema> | null> {
  const p = await getPaginaPubblicata();
  return (p?.root?.props as Partial<Tema> | undefined) ?? null;
}
