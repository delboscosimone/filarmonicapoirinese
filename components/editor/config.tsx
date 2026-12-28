// Configurazione dell'editor visuale (Puck): i blocchi che si possono trascinare nella pagina,
// i loro campi e il pannello di stile (props della radice = tema).
// Usata sia dall'editor (/admin/editor) sia dalla homepage (Render lato server).
import type { Config, Data, Fields } from '@puckeditor/core';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Social from '@/components/Social';
import Hero, { heroDefault, type HeroProps } from '@/components/sezioni/Hero';
import ChiSiamo, { chiSiamoDefault, type ChiSiamoProps } from '@/components/sezioni/ChiSiamo';
import Bandina, { bandinaDefault, type BandinaProps } from '@/components/sezioni/Bandina';
import Attivita, { attivitaDefault, ICONE_ATTIVITA, type AttivitaProps } from '@/components/sezioni/Attivita';
import Scuola, { scuolaDefault, type ScuolaProps } from '@/components/sezioni/Scuola';
import AnteprimaGalleria, { anteprimaGalleriaDefault, type AnteprimaGalleriaProps } from '@/components/sezioni/AnteprimaGalleria';
import Contatti, { contattiDefault, type ContattiProps } from '@/components/sezioni/Contatti';
import { CampoColore, CampoImmagine } from '@/components/editor/campi';
import { FONT_DISPONIBILI, temaDefault, urlFontGoogle, variabiliTema, type Tema } from '@/lib/tema';
import { defaultSettings, type BandinaContact, type MediaSection } from '@/lib/types';

// Dati veri passati ai blocchi che li mostrano (ultimi eventi, contatti, direttore)
export interface DatiSito { eventi: MediaSection[]; contatti: BandinaContact[]; direttore: string }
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

const COLORI_TESTO = [
  { label: 'Chiaro (testo)', value: 'crema' }, { label: 'Oro', value: 'oro' },
  { label: 'Rosso', value: 'rosso' }, { label: 'Tenue', value: 'muted' },
];
const colVar = (c: string) => `rgb(var(--c-${['crema', 'oro', 'rosso', 'muted', 'blu'].includes(c) ? c : 'crema'}))`;
const ALLINEAMENTI = [{ label: 'Sinistra', value: 'left' }, { label: 'Centro', value: 'center' }, { label: 'Destra', value: 'right' }];
const giustifica = (a: string) => (a === 'center' ? 'center' : a === 'right' ? 'flex-end' : 'flex-start');

// ---- tipi dei blocchi ----
type TitoloProps = { testo: string; livello: 'h1' | 'h2' | 'h3'; allineamento: string; colore: string };
type TestoProps = { testo: string; dimensione: 'piccolo' | 'normale' | 'grande'; allineamento: string; colore: string };
type Bottone = { testo: string; link: string; stile: 'pieno' | 'contorno' };
type PulsantiProps = { bottoni: Bottone[]; allineamento: string };
type ImmagineProps = { url: string; alt: string; didascalia: string; larghezza: 'piccola' | 'media' | 'piena'; forma: 'normale' | 'arrotondata' | 'cerchio' };
type SpazioProps = { altezza: number };
type DivisoreProps = { stile: 'linea' | 'ornamento' };
type SezioneProps = {
  contenuto: unknown; sfondo: 'nero' | 'scuro' | 'sfumato' | 'colore' | 'immagine'; coloreSfondo: string;
  immagineSfondo: string; oscuramento: number; spaziatura: 'piccola' | 'media' | 'grande';
  larghezza: 'stretta' | 'normale' | 'larga'; allineamento: string; ancora: string;
};
type ColonneProps = { numero: '2' | '3'; col1: unknown; col2: unknown; col3: unknown; spazio: number; verticale: 'start' | 'center' };
type SocialProps = { titolo: string };

type Blocchi = {
  Hero: HeroProps; ChiSiamo: ChiSiamoProps; Bandina: BandinaProps; Attivita: AttivitaProps; Scuola: ScuolaProps;
  AnteprimaGalleria: AnteprimaGalleriaProps; Contatti: ContattiProps;
  Sezione: SezioneProps; Colonne: ColonneProps; Spazio: SpazioProps; Divisore: DivisoreProps;
  Titolo: TitoloProps; Testo: TestoProps; Pulsanti: PulsantiProps; Immagine: ImmagineProps; Social: SocialProps;
};

const DIM_TITOLO = {
  h1: 'calc(clamp(2.6rem, 8vw, 5.2rem) * var(--scala-titoli))',
  h2: 'calc(clamp(2.1rem, 5vw, 3.4rem) * var(--scala-titoli))',
  h3: 'calc(clamp(1.4rem, 3vw, 1.9rem) * var(--scala-titoli))',
};

const campiTema: Fields<Tema> = {
  coloreSfondo: colore('Sfondo della pagina'),
  coloreSuperficie: colore('Sfondo delle sezioni alternate'),
  coloreTesto: colore('Testo'),
  colorePrincipale: colore('Colore principale (pulsanti)'),
  coloreSecondario: colore('Colore dei dettagli (icone, date)'),
  coloreTenue: colore('Testi secondari'),
  coloreBandina: colore('Colore della Bandina'),
  fontTitoli: { type: 'select', label: 'Carattere dei titoli', options: FONT_DISPONIBILI.map(f => ({ label: f.label, value: f.value })) },
  fontTesto: { type: 'select', label: 'Carattere del testo', options: FONT_DISPONIBILI.map(f => ({ label: f.label, value: f.value })) },
  scalaTitoli: { type: 'number', label: 'Grandezza dei titoli (%)', min: 60, max: 160, step: 5 },
  dimensioneTesto: { type: 'number', label: 'Grandezza del testo (px)', min: 14, max: 24, step: 1 },
  arrotondamento: { type: 'number', label: 'Angoli arrotondati (px)', min: 0, max: 32, step: 1 },
};

export const config: Config<Blocchi, Tema> = {
  categories: {
    sezioni: { title: 'Sezioni pronte', components: ['Hero', 'ChiSiamo', 'Bandina', 'Attivita', 'Scuola', 'AnteprimaGalleria', 'Contatti'] },
    struttura: { title: 'Struttura', components: ['Sezione', 'Colonne', 'Spazio', 'Divisore'] },
    testi: { title: 'Testi', components: ['Titolo', 'Testo'] },
    elementi: { title: 'Elementi', components: ['Pulsanti', 'Immagine', 'Social'] },
  },

  root: {
    label: 'Stile del sito',
    fields: campiTema,
    defaultProps: temaDefault,
    render: ({ children, puck: _p, editMode: _e, ...tema }) => {
      const font = urlFontGoogle(tema as Partial<Tema>);
      return (
        <div style={{ ...variabiliTema(tema as Partial<Tema>), background: 'rgb(var(--c-sfondo))', color: 'rgb(var(--c-crema))', minHeight: '100vh' } as React.CSSProperties}>
          {font && <link rel="stylesheet" href={font} />}
          <Navbar />
          <main>{children}</main>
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
        testo: area('Testo'), bottone1: testo('Primo pulsante'), bottone2: testo('Secondo pulsante'),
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
      fields: { titolo: testo('Titolo'), testo: area('Testo' + NOTA_TESTO), bottone: testo('Pulsante') },
      defaultProps: bandinaDefault,
      render: ({ titolo, testo, bottone }) => <Bandina titolo={titolo} testo={testo} bottone={bottone} />,
    },
    Attivita: {
      label: 'Attività dell’anno',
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
      label: 'Scuola di musica',
      fields: { titolo: testo('Titolo'), testo: area('Testo'), bottone: testo('Pulsante') },
      defaultProps: scuolaDefault,
      render: ({ titolo, testo, bottone }) => <Scuola titolo={titolo} testo={testo} bottone={bottone} />,
    },
    AnteprimaGalleria: {
      label: 'Ultimi eventi (galleria)',
      fields: { titolo: testo('Titolo'), testo: area('Testo'), bottone: testo('Pulsante') },
      defaultProps: anteprimaGalleriaDefault,
      render: ({ puck, titolo, testo, bottone }) => <AnteprimaGalleria titolo={titolo} testo={testo} bottone={bottone} eventi={datiDi(puck).eventi} />,
    },
    Contatti: {
      label: 'Contatti e modulo',
      fields: { titolo: testo('Titolo'), testo: area('Testo'), titoloLibero: testo('Titolo dei contatti diretti') },
      defaultProps: contattiDefault,
      render: ({ puck, titolo, testo, titoloLibero }) => <Contatti titolo={titolo} testo={testo} titoloLibero={titoloLibero} contatti={datiDi(puck).contatti} />,
    },

    // ---------- struttura ----------
    Sezione: {
      label: 'Sezione (contenitore)',
      fields: {
        contenuto: { type: 'slot', label: 'Contenuto' },
        sfondo: {
          type: 'select', label: 'Sfondo', options: [
            { label: 'Come la pagina', value: 'nero' }, { label: 'Leggermente più chiaro', value: 'scuro' },
            { label: 'Sfumato rosso', value: 'sfumato' }, { label: 'Colore a scelta', value: 'colore' },
            { label: 'Immagine', value: 'immagine' },
          ],
        },
        coloreSfondo: colore('Colore di sfondo'),
        immagineSfondo: immagine('Immagine di sfondo'),
        oscuramento: { type: 'number', label: 'Oscura l’immagine (%)', min: 0, max: 90, step: 5 },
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
      }),
      defaultProps: {
        contenuto: [], sfondo: 'scuro', coloreSfondo: '#1a0a0a', immagineSfondo: '', oscuramento: 60,
        spaziatura: 'media', larghezza: 'normale', allineamento: 'left', ancora: '',
      },
      render: ({ contenuto: Contenuto, sfondo, coloreSfondo, immagineSfondo, oscuramento, spaziatura, larghezza, allineamento, ancora }) => {
        const C = Contenuto as React.ComponentType<{ className?: string }>;
        const bg =
          sfondo === 'scuro' ? 'rgb(var(--c-superficie))'
          : sfondo === 'sfumato' ? 'radial-gradient(ellipse at 20% 0%, rgb(var(--c-rosso) / 0.22) 0%, rgb(var(--c-sfondo)) 65%)'
          : sfondo === 'colore' ? coloreSfondo
          : sfondo === 'immagine' && immagineSfondo
            ? `linear-gradient(rgb(0 0 0 / ${(oscuramento ?? 60) / 100}), rgb(0 0 0 / ${(oscuramento ?? 60) / 100})), url("${immagineSfondo}") center / cover`
            : 'rgb(var(--c-sfondo))';
        const pad = { piccola: 'py-10 md:py-14', media: 'py-16 md:py-24', grande: 'py-24 md:py-36' }[spaziatura] ?? 'py-16 md:py-24';
        const max = { stretta: 'max-w-2xl', normale: 'max-w-4xl', larga: 'max-w-6xl' }[larghezza] ?? 'max-w-4xl';
        return (
          <section id={ancora ? ancora.replace(/[^a-z0-9-]/gi, '-').toLowerCase() : undefined} className={`${pad} scroll-mt-16`} style={{ background: bg }}>
            <div className={`${max} mx-auto px-5`} style={{ textAlign: allineamento === 'center' ? 'center' : 'left' }}>
              <C className="flex flex-col gap-5" />
            </div>
          </section>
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
      fields: { stile: { type: 'radio', label: 'Stile', options: [{ label: 'Linea', value: 'linea' }, { label: 'Linea con nota', value: 'ornamento' }] } },
      defaultProps: { stile: 'linea' },
      render: ({ stile }) => stile === 'ornamento'
        ? <div className="flex items-center gap-4 text-gold w-full" aria-hidden="true"><span className="flex-1 h-px bg-gold/30" />♪<span className="flex-1 h-px bg-gold/30" /></div>
        : <hr className="border-0 h-px bg-border w-full" />,
    },

    // ---------- testi ----------
    Titolo: {
      label: 'Titolo',
      fields: {
        testo: { type: 'text', label: 'Testo', contentEditable: true },
        livello: { type: 'radio', label: 'Grandezza', options: [{ label: 'H1 grande', value: 'h1' }, { label: 'H2 medio', value: 'h2' }, { label: 'H3 piccolo', value: 'h3' }] },
        allineamento: { type: 'radio', label: 'Allineamento', options: ALLINEAMENTI },
        colore: { type: 'select', label: 'Colore', options: COLORI_TESTO },
      },
      defaultProps: { testo: 'Scrivi qui il titolo', livello: 'h2', allineamento: 'left', colore: 'crema' },
      render: ({ testo, livello, allineamento, colore }) => {
        const Tag = livello ?? 'h2';
        return (
          <Tag style={{ fontFamily: 'var(--f-titoli)', fontWeight: Tag === 'h3' ? 600 : 700, lineHeight: 1.1, letterSpacing: Tag === 'h1' ? '-0.02em' : undefined,
            fontSize: DIM_TITOLO[Tag], color: colVar(colore), textAlign: allineamento as React.CSSProperties['textAlign'] }}>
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
        colore: { type: 'select', label: 'Colore', options: COLORI_TESTO },
      },
      defaultProps: { testo: '<p>Scrivi qui il tuo testo. Puoi usare <strong>grassetto</strong>, elenchi e link.</p>', dimensione: 'normale', allineamento: 'left', colore: 'crema' },
      render: ({ testo, dimensione, allineamento, colore }) => (
        <div className="testo-ricco" style={{
          fontSize: { piccolo: '0.95em', normale: '1.12em', grande: '1.35em' }[dimensione] ?? '1.12em',
          color: colVar(colore), textAlign: allineamento as React.CSSProperties['textAlign'],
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
          {(bottoni ?? []).map((b, i) => {
            const esterno = /^https?:\/\//.test(b.link);
            return (
              <a key={i} href={b.link || '#'} className={b.stile === 'pieno' ? 'btn-red' : 'btn-outline'}
                {...(esterno ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                {b.testo}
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
        alt: testo('Descrizione per chi non vede (consigliata)'),
        didascalia: testo('Didascalia (facoltativa)'),
        larghezza: { type: 'radio', label: 'Larghezza', options: [{ label: 'Piccola', value: 'piccola' }, { label: 'Media', value: 'media' }, { label: 'Piena', value: 'piena' }] },
        forma: { type: 'radio', label: 'Forma', options: [{ label: 'Normale', value: 'normale' }, { label: 'Arrotondata', value: 'arrotondata' }, { label: 'Cerchio', value: 'cerchio' }] },
      },
      defaultProps: { url: '', alt: '', didascalia: '', larghezza: 'piena', forma: 'arrotondata' },
      render: ({ url, alt, didascalia, larghezza, forma }) => (
        <figure className="mx-auto w-full" style={{ maxWidth: { piccola: 320, media: 560, piena: '100%' }[larghezza] ?? '100%' }}>
          {url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt={alt} loading="lazy" className="w-full h-auto block"
              style={{ borderRadius: forma === 'cerchio' ? '9999px' : forma === 'arrotondata' ? 'var(--raggio)' : 0, aspectRatio: forma === 'cerchio' ? '1' : undefined, objectFit: 'cover' }} />
          ) : (
            <div className="w-full aspect-video flex items-center justify-center border border-dashed border-border text-muted rounded-md">
              Scegli un’immagine nel pannello a destra
            </div>
          )}
          {didascalia && <figcaption className="text-muted mt-2 text-center" style={{ fontStyle: 'italic' }}>{didascalia}</figcaption>}
        </figure>
      ),
    },
    Social: {
      label: 'Facebook e Instagram',
      fields: { titolo: testo('Titolo') },
      defaultProps: { titolo: 'Seguici' },
      render: ({ titolo }) => <div className="w-full py-6"><Social titolo={titolo} /></div>,
    },
  },
};

// La homepage di partenza: le sezioni di oggi, nell'ordine di oggi.
export const datiIniziali: Data<Blocchi, Tema> = {
  root: { props: temaDefault },
  content: [
    { type: 'Hero', props: { id: 'Hero-iniziale', ...heroDefault } },
    { type: 'ChiSiamo', props: { id: 'ChiSiamo-iniziale', ...chiSiamoDefault } },
    { type: 'Bandina', props: { id: 'Bandina-iniziale', ...bandinaDefault } },
    { type: 'Attivita', props: { id: 'Attivita-iniziale', ...attivitaDefault } },
    { type: 'Scuola', props: { id: 'Scuola-iniziale', ...scuolaDefault } },
    { type: 'AnteprimaGalleria', props: { id: 'AnteprimaGalleria-iniziale', ...anteprimaGalleriaDefault } },
    { type: 'Contatti', props: { id: 'Contatti-iniziale', ...contattiDefault } },
  ],
};
