'use client';
import { useEffect, useMemo, useState } from 'react';
import { WhatsappLogo } from '@phosphor-icons/react/dist/ssr';
import type { BandinaContact } from '@/lib/types';
import { STRUMENTI } from './strumenti';
import { whatsappUrl } from '@/lib/whatsapp';

// shortcut: soglia fissa per consigliare Bandina o banda; se la Filarmonica ne usa un'altra va cambiata qui.
const ETA_MAX_BANDINA = 14;

type Gruppo = 'Bandina' | 'Filarmonica';

export default function ModuloIscrizione({ contatti }: { contatti: BandinaContact[] }) {
  const [perChi, setPerChi] = useState<'me' | 'figlio'>('me');
  const [nome, setNome] = useState('');
  const [cognome, setCognome] = useState('');
  const [eta, setEta] = useState('');
  const [classe, setClasse] = useState('');
  const [strumento, setStrumento] = useState('Non so ancora');
  const [esperienza, setEsperienza] = useState('No, mai');
  const [gruppoScelto, setGruppoScelto] = useState<Gruppo | null>(null);
  const [note, setNote] = useState('');
  const [tentato, setTentato] = useState(false);

  // Click su uno strumento nella sezione Scuola → lo preseleziona qui
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('[data-strumento]');
      if (el?.dataset.strumento) setStrumento(el.dataset.strumento);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  const etaNum = parseInt(eta, 10);
  const gruppoConsigliato: Gruppo = !isNaN(etaNum) && etaNum <= ETA_MAX_BANDINA ? 'Bandina' : 'Filarmonica';
  const gruppo = gruppoScelto ?? gruppoConsigliato;
  const valido = nome.trim().length > 0 && !isNaN(etaNum) && etaNum > 2 && etaNum < 110;
  const mostraClasse = isNaN(etaNum) || etaNum < 20;

  const messaggio = useMemo(() => (contatto: string) => {
    const righe = [
      `Ciao ${contatto}! ${perChi === 'figlio' ? 'Vorrei iscrivere mio figlio/mia figlia' : 'Vorrei entrare'} ${gruppo === 'Bandina' ? 'nella Bandina' : 'nella Filarmonica'}.`,
      '',
      `Nome: ${nome.trim()} ${cognome.trim()}`.trim(),
      `Età: ${etaNum}`,
      mostraClasse && classe.trim() ? `Classe: ${classe.trim()}` : null,
      `Strumento: ${strumento}`,
      `Ha già suonato: ${esperienza}`,
      note.trim() ? `\n${note.trim()}` : null,
    ];
    return righe.filter(r => r !== null).join('\n');
  }, [perChi, gruppo, nome, cognome, etaNum, mostraClasse, classe, strumento, esperienza, note]);

  return (
    <div className="modulo rounded-md border border-border bg-bg p-6 md:p-8">
      <fieldset className="mb-6">
        <legend className="modulo-label">Per chi è?</legend>
        <div className="flex flex-wrap gap-2">
          {([['me', 'Per me'], ['figlio', 'Per mio figlio o mia figlia']] as const).map(([v, l]) => (
            <button key={v} type="button" onClick={() => setPerChi(v)} className={`chip ${perChi === v ? 'chip-on' : ''}`} aria-pressed={perChi === v}>{l}</button>
          ))}
        </div>
      </fieldset>

      <div className="grid sm:grid-cols-2 gap-4">
        <label className="block">
          <span className="modulo-label">Nome *</span>
          <input className="modulo-input" value={nome} onChange={e => setNome(e.target.value)} autoComplete="given-name"
            aria-invalid={tentato && !nome.trim()} />
        </label>
        <label className="block">
          <span className="modulo-label">Cognome</span>
          <input className="modulo-input" value={cognome} onChange={e => setCognome(e.target.value)} autoComplete="family-name" />
        </label>
        <label className="block">
          <span className="modulo-label">Età *</span>
          <input className="modulo-input" type="number" inputMode="numeric" min={3} max={109} value={eta}
            onChange={e => { setEta(e.target.value); setGruppoScelto(null); }} aria-invalid={tentato && !valido} />
        </label>
        {mostraClasse && (
          <label className="block">
            <span className="modulo-label">Che classe fa?</span>
            <input className="modulo-input" value={classe} onChange={e => setClasse(e.target.value)} placeholder="Es. 3ª elementare, 2ª media" />
          </label>
        )}
        <label className="block">
          <span className="modulo-label">Strumento che ti piace</span>
          <select className="modulo-input" value={strumento} onChange={e => setStrumento(e.target.value)}>
            <option>Non so ancora</option>
            {STRUMENTI.map(s => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="modulo-label">Hai già suonato?</span>
          <select className="modulo-input" value={esperienza} onChange={e => setEsperienza(e.target.value)}>
            <option>No, mai</option>
            <option>Sì, un po’</option>
            <option>Sì, da qualche anno</option>
          </select>
        </label>
      </div>

      <fieldset className="mt-6">
        <legend className="modulo-label">Dove vuoi suonare?</legend>
        <div className="flex flex-wrap gap-2">
          {(['Bandina', 'Filarmonica'] as const).map(g => (
            <button key={g} type="button" onClick={() => setGruppoScelto(g)} className={`chip ${gruppo === g ? 'chip-on' : ''}`} aria-pressed={gruppo === g}>
              {g === 'Bandina' ? 'Nella Bandina (ragazzi)' : 'Nella Filarmonica'}
            </button>
          ))}
        </div>
        {!isNaN(etaNum) && (
          <p className="mt-2 text-muted" style={{ fontSize: '0.98rem' }}>
            {gruppoConsigliato === 'Bandina'
              ? `Fino a ${ETA_MAX_BANDINA} anni di solito si parte dalla Bandina.`
              : 'Alla tua età si entra direttamente nella Filarmonica.'}
          </p>
        )}
      </fieldset>

      <label className="block mt-6">
        <span className="modulo-label">Vuoi aggiungere qualcosa?</span>
        <textarea className="modulo-input resize-y" rows={3} value={note} onChange={e => setNote(e.target.value)} />
      </label>

      <div className="mt-8">
        <p className="modulo-label">Scegli a chi scrivere su WhatsApp</p>
        {contatti.length === 0 ? (
          <p className="text-muted">I contatti WhatsApp arrivano a breve. Nel frattempo scrivici su Facebook o Instagram.</p>
        ) : (
          <div className="flex flex-wrap gap-3">
            {contatti.map(c => {
              const primo = c.name.trim().split(/\s+/)[0] || c.name;
              return (
                <a key={c.id} href={valido ? whatsappUrl(c.phone, messaggio(primo)) : undefined}
                  target="_blank" rel="noopener noreferrer"
                  onClick={e => { if (!valido) { e.preventDefault(); setTentato(true); } }}
                  className="btn-whatsapp" aria-disabled={!valido}>
                  <WhatsappLogo size={22} weight="fill" />
                  Scrivi a {primo}
                </a>
              );
            })}
          </div>
        )}
        {tentato && !valido && (
          <p className="mt-3" role="alert" style={{ color: '#ff8a80' }}>Scrivi almeno nome ed età, così sanno chi sei.</p>
        )}
        <p className="mt-4 text-muted" style={{ fontSize: '0.95rem' }}>
          Non salviamo niente: i dati servono solo a preparare il messaggio, che vedi e invii tu da WhatsApp.
        </p>
      </div>
    </div>
  );
}
