// Configurazione dell'editor visuale (Puck): i blocchi che si possono trascinare nella pagina,
// i loro campi e il pannello di stile (props della radice = tema).
// Usata sia dall'editor (/admin/editor) sia dalla homepage (Render lato server).
import type { Config, Data, Fields } from '@puckeditor/core';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Social from '@/components/Social';
import Tiranti from '@/components/Tiranti';
import Hero, { heroDefault, type HeroProps } from '@/components/sezioni/Hero';
import ChiSiamo, { chiSiamoDefault, type ChiSiamoProps } from '@/components/sezioni/ChiSiamo';
import Bandina, { bandinaDefault, type BandinaProps } from '@/components/sezioni/Bandina';
import Attivita, { attivitaDefault, ICONE_ATTIVITA, type AttivitaProps } from '@/components/sezioni/Attivita';
import Scuola, { scuolaDefault, type ScuolaProps } from '@/components/sezioni/Scuola';
import AnteprimaGalleria, { anteprimaGalleriaDefault, type AnteprimaGalleriaProps } from '@/components/sezioni/AnteprimaGalleria';
import Contatti, { contattiDefault, type ContattiProps } from '@/components/sezioni/Contatti';
import { CampoColore, CampoImmagine, CampoTestoHero } from '@/components/editor/campi';
import { contrasto, esadecimale } from '@/components/editor/contrasto';
import { FONT_DISPONIBILI, temaCompleto, temaDefault, variabiliTema, type Tema } from '@/lib/tema';
import { defaultSettings, type BandinaContact, type MediaSection } from '@/lib/types';
import { ORDINE_HOME } from '@/lib/pagina';

// Dati veri passati ai blocchi che li mostrano (ultimi eventi, contatti, direttore) e il tema in uso (per i contrasti)
export interface DatiSito { eventi: MediaSection[]; contatti: BandinaContact[]; direttore: string; tema?: Partial<Tema> }
const datiDi = (puck: { metadata?: Record<string, unknown> }): DatiSito => ({
  eventi: [], contatti: [], direttore: defaultSettings.direttore,
  ...(puck.metadata as Partial<DatiSito> | undefined),
});

// ---- campi riutilizzati ----
const testo = (label: string) => ({ type: 'text' as const, label });
const area = (label: string) => ({ type: 'textarea' as const, label });
const colore = (label: string) => ({ type: 'custom' as const, label, render: CampoColore });
const immagine = (label: string) => ({ type: 'custom' as const, label, render: CampoImmagine });
const NOTA_TESTO = ' (riga vuota = nuovo paragrafo, **parola** = grassetto)';

// «Accento» è ottone sullo sfondo scuro e diventa rosso da solo dentro i pannelli chiari (.manifesto)
const COLORI_PARAGRAFO = [
  { label: 'Chiaro (testo)', value: 'crema' }, { label: 'Accento', value: 'oro' }, { label: 'Tenue', value: 'muted' },
];
// Niente «Rosso» per i titoli: sul portico arriva a 2,6:1. Dentro .manifesto l'«Accento» è già rosso;
// i titoli salvati con 'rosso' ricadono sull'accento (colVar).
const colVar = (c: string, ammessi: string[]) => `rgb(var(--c-${ammessi.includes(c) ? c : c === 'rosso' ? 'oro' : 'crema'}))`;
const CLASSE_TITOLO = { h1: 'titolo-pagina', h2: 'titolo-sezione', h3: 'titolo-card' };
// Id già usati dalla pagina (main, sezioni pronte, menù): un'ancora uguale prende il prefisso «s-»
const ID_RISERVATI = ['home', 'contenuto', 'chi-siamo', 'bandina', 'scuola', 'ultimi-eventi', 'attivita', 'contatti'];
const idAncora = (a: string) => {
  const id = a.replace(/[^a-z0-9-]/gi, '-').toLowerCase();
  return ID_RISERVATI.includes(id) ? `s-${id}` : id;
};
const NUOVA_SCHEDA = <span className="sr-only"> (si apre in una nuova scheda)</span>;
// Solo indirizzi https: new URL(...).href codifica virgolette e spazi, così non si esce da url("…")
const urlSicuro = (u: string) => { try { const x = new URL(u); return x.protocol === 'https:' ? x.href : ''; } catch { return ''; } };
const ALLINEAMENTI = [{ label: 'Sinistra', value: 'left' }, { label: 'Centro', value: 'center' }, { label: 'Destra', value: 'right' }];
const giustifica = (a: string) => (a === 'center' ? 'center' : a === 'right' ? 'flex-end' : 'flex-start');

// ---- tipi dei blocchi ----
type TitoloProps = { testo: string; livello: 'h1' | 'h2' | 'h3'; allineamento: string; colore: string };
type TestoProps = { testo: string; dimensione: 'piccolo' | 'normale' | 'grande'; allineamento: string; colore: string };
type Bottone = { testo: string; link: string; stile: 'pieno' | 'contorno' };
type PulsantiProps = { bottoni: Bottone[]; allineamento: string };
type ImmagineProps = { url: string; decorativa: 'si' | 'no'; alt: string; didascalia: string; larghezza: 'piccola' | 'media' | 'piena'; forma: 'normale' | 'arrotondata' | 'cerchio' };
type SpazioProps = { altezza: number };
type DivisoreProps = { stile: 'linea' | 'ornamento' };
type SezioneProps = {
  contenuto: unknown; sfondo: 'nero' | 'scuro' | 'manifesto' | 'sfumato' | 'colore' | 'immagine'; coloreSfondo: string;
  immagineSfondo: string; oscuramento: number; cucitura: 'si' | 'no'; spaziatura: 'piccola' | 'media' | 'grande';
  larghezza: 'stretta' | 'normale' | 'larga'; allineamento: string; ancora: string;
};
type ColonneProps = { numero: '2' | '3'; col1: unknown; col2: unknown; col3: unknown; spazio: number; verticale: 'start' | 'center' };
type SocialProps = { titolo: string };
// Props della radice: il tema più il campo di solo controllo della leggibilità (non salva niente),
// che aggiunge soltanto app/admin/editor/page.tsx: qui non va, porterebbe il runtime di Puck nella homepage
type RadiceProps = Tema & { leggibilita?: string };

type Blocchi = {
  Hero: HeroProps; ChiSiamo: ChiSiamoProps; Bandina: BandinaProps; Attivita: AttivitaProps; Scuola: ScuolaProps;
  AnteprimaGalleria: AnteprimaGalleriaProps; Contatti: ContattiProps;
  Sezione: SezioneProps; Colonne: ColonneProps; Spazio: SpazioProps; Divisore: DivisoreProps;
  Titolo: TitoloProps; Testo: TestoProps; Pulsanti: PulsantiProps; Immagine: ImmagineProps; Social: SocialProps;
};

const campiTema: Fields<RadiceProps> = {
  coloreSfondo: colore('Sfondo della pagina'),
  coloreSuperficie: colore('Riquadri e campi sullo sfondo scuro'),
  coloreTesto: colore('Testo (e sfondo dei pannelli chiari)'),
  colorePrincipale: colore('Colore principale (pulsanti, tagliando della data)'),
  coloreSecondario: colore('Accento (date sullo scuro, voce attiva, focus)'),
  coloreTenue: colore('Testi secondari'),
  coloreBandina: colore('Colore della Bandina'),
  fontTitoli: { type: 'select', label: 'Carattere dei titoli', options: FONT_DISPONIBILI.map(f => ({ label: f.label, value: f.value })) },
  fontTesto: { type: 'select', label: 'Carattere del testo', options: FONT_DISPONIBILI.map(f => ({ label: f.label, value: f.value })) },
  scalaTitoli: { type: 'number', label: 'Grandezza dei titoli (%)', min: 60, max: 160, step: 5 },
  dimensioneTesto: { type: 'number', label: 'Grandezza del testo (px)', min: 14, max: 24, step: 1 },
  arrotondamento: { type: 'number', label: 'Angoli arrotondati (px)', min: 0, max: 32, step: 1 },
};

export const config: Config<Blocchi, RadiceProps> = {
  categories: {
    sezioni: { title: 'Sezioni pronte', components: ['Hero', 'Scuola', 'Bandina', 'AnteprimaGalleria', 'Attivita', 'ChiSiamo', 'Contatti'] },
    struttura: { title: 'Struttura', components: ['Sezione', 'Colonne', 'Spazio', 'Divisore'] },
    testi: { title: 'Testi', components: ['Titolo', 'Testo'] },
    elementi: { title: 'Elementi', components: ['Pulsanti', 'Immagine', 'Social'] },
  },

  root: {
    label: 'Stile del sito',
    fields: campiTema,
    defaultProps: temaDefault,
    render: ({ children, puck, editMode: _e, leggibilita: _l, ...tema }) => {
      // Sul sito le variabili le mette il layout su <html>; nell'iframe dell'editor <html> ha il tema pubblicato, quindi qui si ridichiarano font e grandezza della bozza
      return (
        <div data-tema="" className="bg-bg text-cream min-h-screen" style={puck.isEditing ? { ...variabiliTema(tema), fontFamily: 'var(--f-testo)', fontSize: 'var(--dim-testo)' } as React.CSSProperties : undefined}>
          <Navbar />
          <main id="contenuto">{children}</main>
          <Footer />
        </div>
      );
    },
  },

  components: {
    // ---------- sezioni pronte ----------
    Hero: {
      label: 'Apertura (titolo grande)',
      fields: {
        sopratitolo: testo('Riga sopra il titolo'), titolo1: testo('Titolo, prima riga'), titolo2: testo('Titolo, seconda riga'),
        testo: { type: 'custom', label: 'Testo (al massimo 105 caratteri, così sul telefono i pulsanti si vedono subito)', render: CampoTestoHero },
        bottone1: testo('Primo pulsante, al massimo 16 caratteri (porta al modulo per iscriversi)'), bottone2: testo('Secondo pulsante, al massimo 16 caratteri (porta alla galleria)'),
      },
      defaultProps: heroDefault,
      render: ({ puck: _p, id: _i, ...p }) => <Hero {...(p as HeroProps)} />,
    },
    ChiSiamo: {
      label: 'Chi siamo',
      fields: { titolo: testo('Titolo'), testo: area('Testo' + NOTA_TESTO + ', {direttore} = nome del direttore') },
      defaultProps: chiSiamoDefault,
      render: ({ puck, titolo, testo }) => <ChiSiamo titolo={titolo} testo={testo} direttore={datiDi(puck).direttore} />,
    },
    Bandina: {
      label: 'La Bandina',
      fields: { titolo: testo('Titolo'), testo: area('Testo' + NOTA_TESTO), bottone: testo('Pulsante (porta al modulo, già impostato sulla Bandina)') },
      defaultProps: bandinaDefault,
      render: ({ titolo, testo, bottone }) => <Bandina titolo={titolo} testo={testo} bottone={bottone} />,
    },
    Attivita: {
      label: 'Il nostro anno (attività)',
      fields: {
        titolo: testo('Titolo'),
        voci: {
          type: 'array', label: 'Appuntamenti',
          getItemSummary: v => v.titolo || 'Nuovo appuntamento',
          defaultItemProps: { icona: 'Sun', titolo: 'Nuovo appuntamento', testo: '' },
          arrayFields: {
            icona: {
              type: 'select', label: 'Icona', options: [
                { label: 'Maschera (Carnevale)', value: 'MaskHappy' }, { label: 'Sole (estate)', value: 'Sun' },
                { label: 'Bandiera (feste civili)', value: 'Flag' }, { label: 'Persone (raduni)', value: 'UsersThree' },
                { label: 'Fiocco di neve (Natale)', value: 'Snowflake' }, { label: 'Chiesa', value: 'Church' },
              ] satisfies { label: string; value: keyof typeof ICONE_ATTIVITA }[],
            },
            titolo: testo('Titolo'), testo: area('Descrizione'),
          },
        },
      },
      defaultProps: attivitaDefault,
      render: ({ titolo, voci }) => <Attivita titolo={titolo} voci={voci ?? []} />,
    },
    Scuola: {
      label: 'Scuola di musica (strumenti)',
      fields: {
        titolo: testo('Titolo'), testo: area('Testo'), bottone: testo('Pulsante (porta al modulo)'),
        praticaEta: testo('In pratica: età (vuoto = riga nascosta)'),
        praticaQuando: testo('In pratica: giorni e orari di prove e lezioni'),
        praticaSede: testo('In pratica: indirizzo (diventa un link alla mappa)'),
        praticaQuota: testo('In pratica: quota'),
      },
      defaultProps: scuolaDefault,
      render: ({ puck: _p, id: _i, ...p }) => <Scuola {...(p as ScuolaProps)} />,
    },
    AnteprimaGalleria: {
      label: 'Anteprima della galleria',
      fields: { titolo: testo('Titolo'), testo: area('Testo'), bottone: testo('Pulsante') },
      defaultProps: anteprimaGalleriaDefault,
      render: ({ puck, titolo, testo, bottone }) => <AnteprimaGalleria titolo={titolo} testo={testo} bottone={bottone} eventi={datiDi(puck).eventi} />,
    },
    Contatti: {
      label: 'Contatti e modulo',
      fields: { titolo: testo('Titolo'), testo: area('Testo'), titoloLibero: testo('Titolo dei contatti diretti') },
      defaultProps: contattiDefault,
      // Hero, Scuola, menù, galleria ed eventi portano a #contatti: il blocco c'è sempre e una volta sola
      permissions: { delete: false, duplicate: false },
      render: ({ puck, titolo, testo, titoloLibero }) => <Contatti titolo={titolo} testo={testo} titoloLibero={titoloLibero} contatti={datiDi(puck).contatti} />,
    },

    // ---------- struttura ----------
    Sezione: {
      label: 'Sezione (contenitore)',
      fields: {
        contenuto: { type: 'slot', label: 'Contenuto' },
        sfondo: {
          type: 'select', label: 'Sfondo', options: [
            { label: 'Notte (come la pagina)', value: 'nero' }, { label: 'Portico (un po’ più chiaro)', value: 'scuro' },
            { label: 'Manifesto (chiaro)', value: 'manifesto' }, { label: 'Notte con alone', value: 'sfumato' },
            { label: 'Colore a scelta', value: 'colore' }, { label: 'Immagine', value: 'immagine' },
          ],
        },
        coloreSfondo: colore('Colore di sfondo'),
        immagineSfondo: immagine('Immagine di sfondo'),
        oscuramento: { type: 'number', label: 'Oscura l’immagine (%, almeno 50 perché il testo si legga)', min: 50, max: 90, step: 5 },
        cucitura: {
          type: 'radio', label: 'Tiranti sopra il pannello (togli se sopra c’è già una «Linea divisoria» coi tiranti: mai due di fila)',
          options: [{ label: 'Sì', value: 'si' }, { label: 'No', value: 'no' }],
        },
        spaziatura: { type: 'radio', label: 'Spazio sopra e sotto', options: [{ label: 'Poco', value: 'piccola' }, { label: 'Medio', value: 'media' }, { label: 'Tanto', value: 'grande' }] },
        larghezza: { type: 'radio', label: 'Larghezza del contenuto', options: [{ label: 'Stretta', value: 'stretta' }, { label: 'Normale', value: 'normale' }, { label: 'Larga', value: 'larga' }] },
        allineamento: { type: 'radio', label: 'Allineamento', options: ALLINEAMENTI.slice(0, 2) },
        ancora: testo('Nome per i link (es. orari → #orari)'),
      },
      resolveFields: (data, { fields }) => ({
        ...fields,
        coloreSfondo: { ...fields.coloreSfondo, visible: data.props.sfondo === 'colore' },
        immagineSfondo: { ...fields.immagineSfondo, visible: data.props.sfondo === 'immagine' },
        oscuramento: { ...fields.oscuramento, visible: data.props.sfondo === 'immagine' },
        cucitura: { ...fields.cucitura, visible: data.props.sfondo === 'manifesto' },
      }),
      defaultProps: {
        contenuto: [], sfondo: 'scuro', coloreSfondo: '#171A2E', immagineSfondo: '', oscuramento: 60, cucitura: 'si',
        spaziatura: 'media', larghezza: 'normale', allineamento: 'left', ancora: '',
      },
      render: ({ puck, contenuto: Contenuto, sfondo, coloreSfondo, immagineSfondo, oscuramento, cucitura, spaziatura, larghezza, allineamento, ancora }) => {
        const C = Contenuto as React.ComponentType<{ className?: string }>;
        // Almeno 50% anche per i valori salvati prima del limite: testo calce sulla foto nuda non si legge
        const velo = `rgb(var(--t-notte) / ${Math.max(50, Number(oscuramento) || 60) / 100})`;
        const img = sfondo === 'immagine' ? urlSicuro(immagineSfondo) : '';
        const bg =
          sfondo === 'scuro' ? 'rgb(var(--c-superficie))'
          : sfondo === 'sfumato' ? 'radial-gradient(60% 50% at 20% 0%, rgb(var(--c-superficie)), transparent 70%), rgb(var(--c-sfondo))'
          : sfondo === 'colore' && /^#[0-9a-f]{6}$/i.test(coloreSfondo) ? coloreSfondo
          : img ? `linear-gradient(${velo}, ${velo}), url("${img}") center / cover`
          : undefined;
        const pad = { piccola: 'py-10 md:py-14', media: 'py-16 md:py-24', grande: 'py-24 md:py-36' }[spaziatura] ?? 'py-16 md:py-24';
        const max = { stretta: '42rem', normale: '64rem', larga: '75rem' }[larghezza] ?? '64rem';
        const manifesto = sfondo === 'manifesto';
        // Colore a scelta: testo calce se arriva a 4,5:1, altrimenti testo notte (classe .manifesto, senza tiranti)
        let chiaro = false;
        if (sfondo === 'colore' && esadecimale(coloreSfondo)) {
          const t = temaCompleto(datiDi(puck).tema);
          chiaro = contrasto(coloreSfondo, t.coloreTesto) < 4.5 && contrasto(coloreSfondo, t.coloreSfondo) > contrasto(coloreSfondo, t.coloreTesto);
        }
        return (
          <>
            {manifesto && cucitura !== 'no' && <Tiranti />}
            <section id={ancora ? idAncora(ancora) : undefined}
              className={`${manifesto || chiaro ? 'manifesto' : 'notte'} ${pad}`} style={bg ? { background: bg } : undefined}>
              <div className="contenitore" style={{ maxWidth: max, textAlign: allineamento === 'center' ? 'center' : 'left' }}>
                <C className="flex flex-col gap-5" />
              </div>
            </section>
          </>
        );
      },
    },
    Colonne: {
      label: 'Colonne',
      fields: {
        numero: { type: 'radio', label: 'Quante colonne', options: [{ label: '2', value: '2' }, { label: '3', value: '3' }] },
        col1: { type: 'slot', label: 'Colonna 1' }, col2: { type: 'slot', label: 'Colonna 2' }, col3: { type: 'slot', label: 'Colonna 3' },
        spazio: { type: 'number', label: 'Spazio tra le colonne (px)', min: 0, max: 80, step: 4 },
        verticale: { type: 'radio', label: 'Allineamento verticale', options: [{ label: 'In alto', value: 'start' }, { label: 'Al centro', value: 'center' }] },
      },
      defaultProps: { numero: '2', col1: [], col2: [], col3: [], spazio: 32, verticale: 'start' },
      render: ({ numero, col1, col2, col3, spazio, verticale }) => {
        const cols = (numero === '3' ? [col1, col2, col3] : [col1, col2]) as React.ComponentType<{ className?: string }>[];
        // Sotto i 768px le colonne vanno una sotto l'altra
        return (
          <div className={`grid grid-cols-1 ${numero === '3' ? 'md:grid-cols-3' : 'md:grid-cols-2'} w-full`}
            style={{ gap: spazio, alignItems: verticale }}>
            {cols.map((C, i) => <C key={i} className="flex flex-col gap-5 min-h-[40px]" />)}
          </div>
        );
      },
    },
    Spazio: {
      label: 'Spazio vuoto',
      fields: { altezza: { type: 'number', label: 'Altezza (px)', min: 4, max: 240, step: 4 } },
      defaultProps: { altezza: 40 },
      render: ({ altezza }) => <div aria-hidden="true" style={{ height: altezza }} />,
    },
    Divisore: {
      label: 'Linea divisoria',
      fields: { stile: { type: 'radio', label: 'Stile', options: [{ label: 'Linea', value: 'linea' }, { label: 'Tiranti della gran cassa', value: 'ornamento' }] } },
      defaultProps: { stile: 'linea' },
      render: ({ stile }) => stile === 'ornamento' ? <Tiranti /> : <hr className="divisore" />,
    },

    // ---------- testi ----------
    Titolo: {
      label: 'Titolo',
      fields: {
        testo: { type: 'text', label: 'Testo', contentEditable: true },
        livello: {
          type: 'radio', label: 'Grandezza (H1 solo se nella pagina non c’è già l’Apertura: il titolo principale è uno)',
          options: [{ label: 'H1 grande', value: 'h1' }, { label: 'H2 medio', value: 'h2' }, { label: 'H3 piccolo', value: 'h3' }],
        },
        allineamento: { type: 'radio', label: 'Allineamento', options: ALLINEAMENTI },
        colore: { type: 'select', label: 'Colore', options: COLORI_PARAGRAFO },
      },
      defaultProps: { testo: 'Scrivi qui il titolo', livello: 'h2', allineamento: 'left', colore: 'crema' },
      render: ({ testo, livello, allineamento, colore }) => {
        const Tag = livello ?? 'h2';
        return (
          <Tag className={CLASSE_TITOLO[Tag] ?? 'titolo-sezione'}
            style={{ color: colVar(colore, ['crema', 'oro', 'muted']), textAlign: allineamento as React.CSSProperties['textAlign'] }}>
            {testo}
          </Tag>
        );
      },
    },
    Testo: {
      label: 'Paragrafo',
      fields: {
        testo: { type: 'richtext', label: 'Testo', contentEditable: true },
        dimensione: { type: 'radio', label: 'Grandezza', options: [{ label: 'Piccolo', value: 'piccolo' }, { label: 'Normale', value: 'normale' }, { label: 'Grande', value: 'grande' }] },
        allineamento: { type: 'radio', label: 'Allineamento', options: ALLINEAMENTI },
        colore: { type: 'select', label: 'Colore', options: COLORI_PARAGRAFO },
      },
      defaultProps: { testo: '<p>Scrivi qui il tuo testo. Puoi usare <strong>grassetto</strong>, elenchi e link.</p>', dimensione: 'normale', allineamento: 'left', colore: 'crema' },
      render: ({ testo, dimensione, allineamento, colore }) => (
        <div className="testo-ricco" style={{
          fontSize: { piccolo: '0.875rem', normale: '1em', grande: '1.25rem' }[dimensione] ?? '1em',
          color: colVar(colore, ['crema', 'oro', 'muted']), textAlign: allineamento as React.CSSProperties['textAlign'],
        }}>
          {testo as React.ReactNode}
        </div>
      ),
    },

    // ---------- elementi ----------
    Pulsanti: {
      label: 'Pulsanti',
      fields: {
        bottoni: {
          type: 'array', label: 'Pulsanti', max: 4,
          getItemSummary: b => b.testo || 'Pulsante',
          defaultItemProps: { testo: 'Nuovo pulsante', link: '#contatti', stile: 'contorno' },
          arrayFields: {
            testo: testo('Scritta'),
            link: testo('Dove porta (es. /galleria, #contatti, https://…)'),
            stile: { type: 'radio', label: 'Stile', options: [{ label: 'Pieno', value: 'pieno' }, { label: 'Contorno', value: 'contorno' }] },
          },
        },
        allineamento: { type: 'radio', label: 'Allineamento', options: ALLINEAMENTI },
      },
      defaultProps: { bottoni: [{ testo: 'Scrivici', link: '#contatti', stile: 'pieno' }], allineamento: 'left' },
      render: ({ bottoni, allineamento }) => (
        <div className="flex flex-wrap gap-3 w-full" style={{ justifyContent: giustifica(allineamento) }}>
          {(bottoni ?? []).map((b, i, tutti) => {
            const esterno = /^https?:\/\//.test(b.link);
            return (
              <a key={i} href={b.link || '#'}
                className={`${b.stile === 'pieno' ? 'btn-red' : 'btn-outline'}${tutti.length > 1 ? ' w-full sm:w-auto' : ''}`}
                {...(esterno ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                {b.testo}{esterno && NUOVA_SCHEDA}
              </a>
            );
          })}
        </div>
      ),
    },
    Immagine: {
      label: 'Immagine',
      fields: {
        url: immagine('Immagine'),
        decorativa: {
          type: 'radio', label: 'Solo decorativa? (Sì solo se non contiene informazioni: niente locandine, orari, scritte)',
          options: [{ label: 'No', value: 'no' }, { label: 'Sì', value: 'si' }],
        },
        alt: testo('Descrizione per chi non vede (obbligatoria: cosa mostra e cosa c’è scritto)'),
        didascalia: testo('Didascalia (facoltativa)'),
        larghezza: { type: 'radio', label: 'Larghezza', options: [{ label: 'Piccola', value: 'piccola' }, { label: 'Media', value: 'media' }, { label: 'Piena', value: 'piena' }] },
        forma: { type: 'radio', label: 'Forma', options: [{ label: 'Normale', value: 'normale' }, { label: 'Arrotondata', value: 'arrotondata' }, { label: 'Cerchio', value: 'cerchio' }] },
      },
      resolveFields: (data, { fields }) => ({
        ...fields,
        alt: { ...fields.alt, visible: data.props.decorativa !== 'si' },
      }),
      defaultProps: { url: '', decorativa: 'no', alt: '', didascalia: '', larghezza: 'piena', forma: 'arrotondata' },
      render: ({ puck, url, decorativa, alt, didascalia, larghezza, forma }) => {
        const decor = decorativa === 'si';
        const descrizione = (alt ?? '').trim();
        const senzaDescrizione = !decor && !descrizione;
        return (
        <figure className="mx-auto w-full" style={{ maxWidth: { piccola: 320, media: 560, piena: '100%' }[larghezza] ?? '100%' }}>
          {url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt={decor ? '' : descrizione || didascalia} loading="lazy"
              className={`w-full h-auto block object-cover ${forma === 'cerchio' ? 'rounded-full aspect-square' : forma === 'arrotondata' ? 'rounded-md' : 'rounded-none'}`} />
          ) : (
            <div className="w-full aspect-video flex items-center justify-center p-4 text-center border-2 border-dashed border-cream/30 text-muted rounded-md">
              Scegli un’immagine nel pannello a destra
            </div>
          )}
          {didascalia && <figcaption className="piccolo text-muted mt-2 text-center">{didascalia}</figcaption>}
          {/* Avviso solo nell'anteprima dell'editor: sul sito non compare */}
          {puck.isEditing && url && senzaDescrizione && (
            <p role="note" className="piccolo mt-2 rounded-md px-3 py-2 manifesto">
              Manca la descrizione per chi non vede: scrivila nel pannello a destra{didascalia ? ' (per ora si usa la didascalia)' : ''}, oppure segna l’immagine come solo decorativa.
            </p>
          )}
        </figure>
        );
      },
    },
    Social: {
      label: 'Facebook e Instagram',
      fields: { titolo: testo('Titolo') },
      defaultProps: { titolo: 'Seguici' },
      render: ({ titolo }) => <div className="w-full py-6"><Social titolo={titolo} /></div>,
    },
  },
};

// La homepage di partenza, nell'ordine dei compiti: prima suonare, poi le foto, poi la storia.
const INIZIALI = {
  Hero: heroDefault, Scuola: scuolaDefault, Bandina: bandinaDefault, AnteprimaGalleria: anteprimaGalleriaDefault,
  Attivita: attivitaDefault, ChiSiamo: chiSiamoDefault, Contatti: contattiDefault,
};
export const datiIniziali = {
  root: { props: temaDefault },
  content: ORDINE_HOME.map(t => ({ type: t, props: { id: `${t}-iniziale`, ...INIZIALI[t as keyof typeof INIZIALI] } })),
} as Data<Blocchi, RadiceProps>;
