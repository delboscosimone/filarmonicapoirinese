'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { CaretDown, Check, EnvelopeSimple, WarningCircle, WhatsappLogo } from '@phosphor-icons/react/dist/ssr';
import type { BandinaContact } from '@/lib/types';
import { ALTRI_STRUMENTI_BANDA, SOLO_LEZIONI, STRUMENTI, STRUMENTO_ALTRO } from './strumenti';
import { whatsappUrl } from '@/lib/whatsapp';

// shortcut: soglia fissa per consigliare Bandina o banda; se la Filarmonica ne usa un'altra va cambiata qui.
const ETA_MAX_BANDINA = 14;

// Per il suggerimento «Solo lezioni»: nome con l'articolo
const NOME_LEZIONI: Record<string, string> = { Chitarra: 'La chitarra', Pianoforte: 'Il pianoforte', Canto: 'Il canto' };
const EMAIL = 'info@filarmonicapoirinese.it';

type Gruppo = 'Bandina' | 'Filarmonica' | 'Lezioni';
type PerChi = 'me' | 'figlio';
type Campo = 'strumento' | 'perChi' | 'gruppo';

// Le etichette seguono «Per me» / «Per mio figlio o mia figlia»
const TESTI = {
  me: {
    classe: 'Che classe fai?', strumento: 'Che strumento ti piace?', esperienza: 'Hai già suonato?',
    gruppo: 'Dove vuoi suonare?', eta: 'Alla tua età si entra direttamente nella Filarmonica.',
    nome: 'Nome', cognome: 'Cognome', erroreNome: 'Scrivi il tuo nome.', erroreEta: 'Scrivi la tua età.',
  },
  figlio: {
    classe: 'Che classe fa?', strumento: 'Che strumento preferisce?', esperienza: 'Ha già suonato?',
    gruppo: 'Dove vuole suonare?', eta: 'A questa età si entra direttamente nella Filarmonica.',
    nome: 'Nome di tuo figlio o tua figlia', cognome: 'Cognome di tuo figlio o tua figlia',
    erroreNome: 'Scrivi il nome di tuo figlio o tua figlia.', erroreEta: 'Scrivi quanti anni ha.',
  },
} as const;

function Obbligatorio() {
  return <span aria-hidden="true"> *</span>;
}

const ERRORE_ETA_FUORI = 'Controlla l’età: scrivila in numeri, tra 3 e 109 (per esempio 12).';

// Scelta esclusiva: radio vero (annunciato «1 di 2») con l'aspetto di .chip; lo stato lo dà :has(:checked)
function Scelta({ name, checked, onChange, children }: { name: string; checked: boolean; onChange: () => void; children: React.ReactNode }) {
  return (
    <label className="chip has-[:checked]:bg-cream has-[:checked]:border-cream has-[:checked]:text-bg has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold">
      <input type="radio" className="sr-only" name={name} checked={checked} onChange={onChange} />
      {checked && <Check size={16} weight="bold" aria-hidden="true" />}{children}
    </label>
  );
}

export default function ModuloIscrizione({ contatti }: { contatti: BandinaContact[] }) {
  const id = useId();
  const [perChi, setPerChi] = useState<PerChi>('me');
  const [nome, setNome] = useState('');
  const [cognome, setCognome] = useState('');
  const [eta, setEta] = useState('');
  const [classe, setClasse] = useState('');
  const [strumento, setStrumento] = useState('Non so ancora');
  const [esperienza, setEsperienza] = useState('No, mai');
  const [gruppoScelto, setGruppoScelto] = useState<Gruppo | null>(null);
  const [note, setNote] = useState('');
  const [tentato, setTentato] = useState(false);
  const [evidenziato, setEvidenziato] = useState<Campo | null>(null);
  const nomeRef = useRef<HTMLInputElement>(null);
  const etaRef = useRef<HTMLInputElement>(null);
  const campiRef = useRef<Record<Campo, HTMLElement | null>>({ strumento: null, perChi: null, gruppo: null });

  // Un link con data-strumento, data-gruppo o data-per-chi (Scuola, Bandina, ...) preimposta il modulo
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('[data-strumento], [data-gruppo], [data-per-chi]');
      if (!el) return;
      const { strumento: s, gruppo: g, perChi: p } = el.dataset;
      let campo: Campo | null = null;
      if (g === 'Bandina' || g === 'Filarmonica') { setGruppoScelto(g); campo = 'gruppo'; }
      if (p === 'me' || p === 'figlio') { setPerChi(p); campo = 'perChi'; }
      if (s && (s === 'Non so ancora' || (STRUMENTI as readonly string[]).includes(s))) {
        setStrumento(s); campo = 'strumento';
        if (!g) setGruppoScelto(null); // così Chitarra, Pianoforte e Canto ripartono da «Solo lezioni»
      }
      if (!campo) return;
      setEvidenziato(campo);
      clearTimeout(timer);
      // dopo il salto all'ancora: porta in vista il campo preimpostato, se no sul telefono resta fuori schermo
      setTimeout(() => {
        const liscio = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
        campiRef.current[campo!]?.scrollIntoView({ block: 'center', behavior: liscio ? 'smooth' : 'auto' });
      }, 0);
      timer = setTimeout(() => setEvidenziato(null), 2000);
    };
    document.addEventListener('click', onClick);
    return () => { document.removeEventListener('click', onClick); clearTimeout(timer); };
  }, []);

  const t = TESTI[perChi];
  const etaNum = parseInt(eta, 10);
  const etaScritta = !isNaN(etaNum);
  const nomeValido = nome.trim().length > 0;
  const etaValida = etaScritta && etaNum > 2 && etaNum < 110;
  const valido = nomeValido && etaValida;
  const soloLezioni = SOLO_LEZIONI.includes(strumento);
  // senza età nessuna scelta è premuta, tranne per un figlio, che di solito parte dalla Bandina
  const gruppoConsigliato: Gruppo | null = soloLezioni ? 'Lezioni'
    : etaScritta ? (etaNum <= ETA_MAX_BANDINA ? 'Bandina' : 'Filarmonica')
    : perChi === 'figlio' ? 'Bandina' : null;
  const gruppo = gruppoScelto ?? gruppoConsigliato;
  // per un figlio la classe serve quasi sempre; per sé solo se l'età dice che va ancora a scuola
  const mostraClasse = etaScritta ? etaNum < 20 : perChi === 'figlio';
  const idErrNome = `${id}-err-nome`;
  const idErrEta = `${id}-err-eta`;
  const idAiuto = `${id}-aiuto`;

  const chi = nome.trim(); // il messaggio parte solo a modulo valido, quindi c'è sempre
  const materia = strumento === 'Non so ancora' || strumento === STRUMENTO_ALTRO ? 'musica' : strumento.toLowerCase();
  const richiesta = gruppo === 'Lezioni'
    ? `Vorrei informazioni sulle lezioni di ${materia}${perChi === 'figlio' ? ` per ${chi}` : ''}.`
    : gruppo === null
      ? `Vorrei informazioni per ${perChi === 'figlio' ? `iscrivere ${chi}` : 'entrare'} nella Filarmonica.`
      : `${perChi === 'figlio' ? `Vorrei iscrivere ${chi}` : 'Vorrei entrare'} ${gruppo === 'Bandina' ? 'nella Bandina' : 'nella Filarmonica'}.`;

  const messaggio = (contatto: string) => [
    `Ciao${contatto ? ` ${contatto}` : ''}! ${richiesta}`,
    '',
    `Nome: ${nome.trim()} ${cognome.trim()}`.trim(),
    `Età: ${etaScritta ? etaNum : ''}`.trim(),
    mostraClasse && classe.trim() ? `Classe: ${classe.trim()}` : null,
    `Strumento: ${strumento}`,
    `Ha già suonato: ${esperienza}`,
    note.trim() ? `\n${note.trim()}` : null,
  ].filter(r => r !== null).join('\n');

  const segnaErrore = () => {
    setTentato(true);
    (nomeValido ? etaRef : nomeRef).current?.focus();
  };

  const anello = (c: Campo) => (evidenziato === c ? 'rounded-md ring-4 ring-gold ring-offset-4 ring-offset-bg' : '');
  const errNome = tentato && !nomeValido;
  const errEta = tentato && !etaValida;
  const testoErrEta = etaScritta ? ERRORE_ETA_FUORI : t.erroreEta;

  return (
    <div className="manifesto pannello shadow-[0_12px_32px_rgb(0_0_0/0.4)]">
      <p className="piccolo text-muted mb-5">I campi con * sono obbligatori.</p>

      <fieldset className={`mb-6 ${anello('perChi')}`} ref={el => { campiRef.current.perChi = el; }}>
        <legend className="modulo-label">Per chi è?</legend>
        <div className="flex flex-wrap gap-2">
          {([['me', 'Per me'], ['figlio', 'Per mio figlio o mia figlia']] as const).map(([v, l]) => (
            <Scelta key={v} name={`${id}-per-chi`} checked={perChi === v} onChange={() => setPerChi(v)}>{l}</Scelta>
          ))}
        </div>
      </fieldset>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor={`${id}-nome`} className="modulo-label">{t.nome}<Obbligatorio /></label>
          <input id={`${id}-nome`} ref={nomeRef} className="modulo-input" value={nome} onChange={e => setNome(e.target.value)}
            autoComplete={perChi === 'me' ? 'given-name' : 'off'} aria-required="true"
            aria-invalid={errNome} aria-describedby={errNome ? idErrNome : undefined} />
          {errNome && <p id={idErrNome} className="modulo-errore mt-2"><WarningCircle weight="fill" aria-hidden="true" />{t.erroreNome}</p>}
        </div>
        <div>
          <label htmlFor={`${id}-cognome`} className="modulo-label">{t.cognome}</label>
          <input id={`${id}-cognome`} className="modulo-input" value={cognome} onChange={e => setCognome(e.target.value)}
            autoComplete={perChi === 'me' ? 'family-name' : 'off'} />
        </div>
        <div>
          <label htmlFor={`${id}-eta`} className="modulo-label">Età<Obbligatorio /></label>
          <input id={`${id}-eta`} ref={etaRef} className="modulo-input" type="number" inputMode="numeric" min={3} max={109} value={eta}
            onChange={e => { setEta(e.target.value); setGruppoScelto(null); }} aria-required="true"
            aria-invalid={errEta} aria-describedby={errEta ? idErrEta : undefined} />
          {errEta && <p id={idErrEta} className="modulo-errore mt-2"><WarningCircle weight="fill" aria-hidden="true" />{testoErrEta}</p>}
        </div>
        {mostraClasse && (
          <div>
            <label htmlFor={`${id}-classe`} className="modulo-label">{t.classe}</label>
            <input id={`${id}-classe`} className="modulo-input" value={classe} onChange={e => setClasse(e.target.value)}
              placeholder="Es. 3ª elementare, 2ª media" />
          </div>
        )}
        <div className={anello('strumento')} ref={el => { campiRef.current.strumento = el; }}>
          <label htmlFor={`${id}-strumento`} className="modulo-label">{t.strumento}</label>
          <div className="modulo-select">
            <select id={`${id}-strumento`} className="modulo-input" value={strumento}
              onChange={e => { setStrumento(e.target.value); setGruppoScelto(null); }}>
              <option>Non so ancora</option>
              <optgroup label="Scuola di musica">
                {STRUMENTI.map(s => <option key={s}>{s}</option>)}
              </optgroup>
              <optgroup label="Altri strumenti della banda">
                {ALTRI_STRUMENTI_BANDA.map(s => <option key={s}>{s}</option>)}
              </optgroup>
              <option>{STRUMENTO_ALTRO}</option>
            </select>
            <CaretDown aria-hidden="true" />
          </div>
        </div>
        <div>
          <label htmlFor={`${id}-esperienza`} className="modulo-label">{t.esperienza}</label>
          <div className="modulo-select">
            <select id={`${id}-esperienza`} className="modulo-input" value={esperienza} onChange={e => setEsperienza(e.target.value)}>
              <option>No, mai</option>
              <option>Sì, un po’</option>
              <option>Sì, da qualche anno</option>
            </select>
            <CaretDown aria-hidden="true" />
          </div>
        </div>
      </div>

      <fieldset className={`mt-6 ${anello('gruppo')}`} ref={el => { campiRef.current.gruppo = el; }}>
        <legend className="modulo-label">{t.gruppo}</legend>
        <div className="flex flex-wrap gap-2">
          {([['Bandina', 'Nella Bandina (ragazzi)'], ['Filarmonica', 'Nella Filarmonica'], ['Lezioni', 'Solo lezioni']] as const).map(([g, l]) => (
            <Scelta key={g} name={`${id}-gruppo`} checked={gruppo === g} onChange={() => setGruppoScelto(g)}>{l}</Scelta>
          ))}
        </div>
        {(soloLezioni || etaScritta) && (
          <p className="piccolo text-muted mt-2">
            {soloLezioni ? `${NOME_LEZIONI[strumento] ?? strumento} non fa parte della banda: si studia con le lezioni della scuola di musica.`
              : gruppoConsigliato === 'Bandina' ? `Fino a ${ETA_MAX_BANDINA} anni di solito si parte dalla Bandina.` : t.eta}
          </p>
        )}
      </fieldset>

      <div className="mt-6">
        <label htmlFor={`${id}-note`} className="modulo-label">Vuoi aggiungere qualcosa?</label>
        <textarea id={`${id}-note`} className="modulo-input" rows={3} value={note} onChange={e => setNote(e.target.value)} />
      </div>

      {valido && (
        <div className="mt-6 rounded-md border-2 border-dashed border-cream/55 p-4">
          <p className="etichetta mb-2">Ecco il messaggio che manderai</p>
          <pre className="whitespace-pre-wrap break-words font-ui text-base">{messaggio('')}</pre>
          {contatti.length > 1 && <p className="piccolo text-muted mt-2">Nel saluto mettiamo il nome della persona che scegli.</p>}
        </div>
      )}

      <div className="mt-8">
        <p className="etichetta mb-3">A chi vuoi scrivere?</p>
        {contatti.length === 0 ? (
          <>
            <p id={idAiuto} className="piccolo text-muted mb-3">
              {valido ? 'Scrivici per email: il messaggio è già pronto.' : 'Scrivi nome ed età per preparare il messaggio.'}
            </p>
            <a href={`mailto:${EMAIL}?subject=${encodeURIComponent('Vorrei suonare')}&body=${encodeURIComponent(messaggio(''))}`}
              onClick={e => { if (!valido) { e.preventDefault(); segnaErrore(); } }}
              aria-describedby={idAiuto}
              className="btn-outline w-full sm:w-auto">
              <EnvelopeSimple size={20} weight="light" aria-hidden="true" />
              Scrivici per email
            </a>
          </>
        ) : (
          <>
            {!valido && <p id={idAiuto} className="piccolo text-muted mb-3">Scrivi nome ed età per preparare il messaggio.</p>}
            <div className="grid gap-3 sm:grid-cols-2">
              {contatti.map(c => {
                const primo = c.name.trim().split(/\s+/)[0] || c.name;
                return (
                  // Niente aria-disabled: il link resta attivo e, a modulo incompleto, porta al primo campo da sistemare.
                  // Spento = contorno neutro (testo notte al 70%: 5,97:1), mai opacità.
                  <a key={c.id} href={whatsappUrl(c.phone, messaggio(primo))}
                    target="_blank" rel="noopener noreferrer"
                    onClick={e => { if (!valido) { e.preventDefault(); segnaErrore(); } }}
                    aria-describedby={valido ? undefined : idAiuto}
                    // aria-label e non uno span sr-only: lo span assoluto fa leggere uno spazio prima della virgola
                    aria-label={`Scrivi a ${primo}${c.role ? `, ${c.role},` : ','} su WhatsApp, si apre in una nuova scheda`}
                    className={`btn-whatsapp w-full min-w-0 ${valido ? '' : 'border-dashed border-cream/55 bg-transparent text-cream/70 hover:bg-cream/5'}`}>
                    <WhatsappLogo size={20} weight="fill" aria-hidden="true" className={valido ? undefined : 'text-whatsapp'} />
                    <span className="truncate">Scrivi a {primo}</span>
                  </a>
                );
              })}
            </div>
          </>
        )}
        <p className="piccolo text-muted mt-4">
          Non salviamo niente: i dati servono solo a preparare il messaggio, che vedi e invii tu da {contatti.length === 0 ? 'email' : 'WhatsApp'}.
        </p>
      </div>
    </div>
  );
}
