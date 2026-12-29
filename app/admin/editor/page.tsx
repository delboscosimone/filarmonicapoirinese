'use client';
// Editor visuale del sito (stile WordPress): blocchi a sinistra, pagina al centro, impostazioni a destra.
// ?modo=naviga apre il sito a tutta pagina: si clicca un elemento e lo si modifica nel pannello a destra.
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Puck, createUsePuck, type Data } from '@puckeditor/core';
import '@puckeditor/core/puck.css';
import { config as configSito, datiIniziali, type DatiSito } from '@/components/editor/config';
import { CampoLeggibilita } from '@/components/editor/leggibilita';
import { dizionario } from '@/components/editor/dizionario';
import type { BandinaContact, MediaSection } from '@/lib/types';
import { defaultSettings } from '@/lib/types';
import { CHIAVE_BOZZA, CHIAVE_PAGINA } from '@/lib/pagina-chiavi';
import { migraPagina } from '@/lib/pagina';

// Il controllo di leggibilità si aggiunge solo qui: usa il runtime di Puck, che la homepage non deve scaricare
const config: typeof configSito = {
  ...configSito,
  root: {
    ...configSito.root,
    fields: Object.fromEntries(Object.entries(configSito.root?.fields ?? {}).flatMap(([k, v]) => k === 'coloreBandina'
      ? [[k, v], ['leggibilita', { type: 'custom', label: 'Controllo leggibilità', render: CampoLeggibilita }]]
      : [[k, v]])) as NonNullable<typeof configSito.root>['fields'],
  },
};

const usePuckEditor = createUsePuck<typeof config>();

const DISPOSITIVI = [
  { width: 1366, height: 'auto' as const, label: 'PC', icon: 'Monitor' as const },
  { width: 820, height: 1180, label: 'Tablet', icon: 'Tablet' as const },
  { width: 390, height: 844, label: 'Telefono', icon: 'Smartphone' as const },
  // Il telefono più piccolo comune: qui si vede se i pulsanti dell'Apertura restano nel primo schermo
  { width: 360, height: 640, label: 'Telefono piccolo', icon: 'Smartphone' as const },
];

type StatoSalvataggio = 'pronto' | 'modificato' | 'salvo' | 'salvato' | 'errore';

async function salva(valori: Record<string, unknown>) {
  const r = await fetch('/api/settings', {
    method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(valori),
  });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? `Errore ${r.status}`);
}

// Cornice del dispositivo attorno all'anteprima (telefono e tablet)
function Cornice({ children }: { children: React.ReactNode }) {
  const larghezza = usePuckEditor(s => s.appState.ui.viewports.current.width);
  const tipo = larghezza === '100%' || larghezza > 1000 ? 'pc' : larghezza < 600 ? 'telefono' : 'tablet';
  return <div className={`cornice cornice-${tipo}`}>{children}</div>;
}

function Editor() {
  const naviga = useSearchParams().get('modo') === 'naviga';
  const [stato, setStato] = useState<'carico' | 'login' | 'pronto' | 'errore'>('carico');
  const [dati, setDati] = useState<Data>(datiIniziali as Data);
  // Tema attuale della bozza, passato ai blocchi in metadata (la Sezione «Colore a scelta» sceglie il testo leggibile)
  const [tema, setTema] = useState<Record<string, unknown> | undefined>(datiIniziali.root.props as Record<string, unknown>);
  const [pubblicata, setPubblicata] = useState<Data | null>(null);
  const [dSito, setDSito] = useState<DatiSito>({ eventi: [], contatti: [], direttore: defaultSettings.direttore });
  const [salvataggio, setSalvataggio] = useState<StatoSalvataggio>('pronto');
  const [avviso, setAvviso] = useState('');
  const [chiave, setChiave] = useState(0); // rimonta l'editor quando si scarta la bozza
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const ultimi = useRef<Data | null>(null);
  // Oggetto stabile: se cambia a ogni render l'editor torna alla vista iniziale
  const ui = useMemo(() => ({
    leftSideBarVisible: !naviga,
    rightSideBarVisible: true,
    viewports: { current: { width: naviga ? '100%' as const : 1366, height: 'auto' as const }, controlsVisible: true, options: [] },
  }), [naviga]);

  useEffect(() => {
    (async () => {
      try {
        const auth = await fetch('/api/auth/check').then(r => r.json());
        if (!auth.authenticated) { setStato('login'); return; }
        const [s, media] = await Promise.all([
          fetch('/api/settings').then(r => r.json()),
          fetch('/api/media').then(r => r.json()),
        ]);
        const eventi = (Array.isArray(media) ? media as MediaSection[] : [])
          .filter(e => e.is_published)
          .sort((a, b) => (b.event_date ?? '').localeCompare(a.event_date ?? ''))
          .slice(0, 3);
        setDSito({ eventi, contatti: (s.bandina_contacts as BandinaContact[]) ?? [], direttore: s.direttore ?? defaultSettings.direttore });
        // Pagine salvate prima del rebranding: testi, ordine e tema di partenza diventano quelli nuovi
        const pub = s[CHIAVE_PAGINA]?.content ? migraPagina(s[CHIAVE_PAGINA] as Data) : null;
        setPubblicata(pub);
        const iniziale = s[CHIAVE_BOZZA]?.content ? migraPagina(s[CHIAVE_BOZZA] as Data) : pub ?? (datiIniziali as Data);
        setDati(iniziale); setTema(iniziale.root?.props);
        setStato('pronto');
      } catch {
        setStato('errore');
      }
    })();
  }, []);

  // Salvataggio automatico della bozza (non cambia il sito pubblico)
  const salvaBozza = useCallback(async (d: Data) => {
    setSalvataggio('salvo');
    try { await salva({ [CHIAVE_BOZZA]: d }); setSalvataggio('salvato'); }
    catch { setSalvataggio('errore'); }
  }, []);

  const onChange = useCallback((d: Data) => {
    ultimi.current = d;
    setTema(t => (JSON.stringify(t) === JSON.stringify(d.root?.props) ? t : d.root?.props));
    setSalvataggio('modificato');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => salvaBozza(d), 1500);
  }, [salvaBozza]);

  // Avvisa se si chiude la pagina con modifiche non ancora salvate
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (salvataggio === 'modificato' || salvataggio === 'salvo') e.preventDefault(); };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [salvataggio]);

  async function pubblica(d: Data) {
    clearTimeout(timer.current);
    setAvviso('Pubblicazione in corso…');
    try {
      await salva({ [CHIAVE_PAGINA]: d, [CHIAVE_BOZZA]: d });
      setPubblicata(d);
      setSalvataggio('salvato');
      setAvviso('Pubblicato: il sito è già aggiornato.');
    } catch (e) {
      setAvviso(`Non pubblicato: ${e instanceof Error ? e.message : 'errore'}. Riprova.`);
    }
    setTimeout(() => setAvviso(''), 5000);
  }

  async function scartaBozza() {
    if (!confirm('Vuoi buttare le modifiche non pubblicate e tornare al sito com’è adesso?')) return;
    const base = pubblicata ?? (datiIniziali as Data);
    clearTimeout(timer.current);
    try {
      await salva({ [CHIAVE_BOZZA]: base });
      setDati(base); setTema(base.root?.props); setChiave(k => k + 1); setSalvataggio('pronto');
    } catch {
      setAvviso('Non sono riuscito a scartare la bozza. Riprova.');
    }
  }

  if (stato === 'carico') return <Messaggio>Caricamento dell’editor…</Messaggio>;
  if (stato === 'login') return <Messaggio>Devi prima accedere. <a href="/admin" className="underline">Vai al login</a></Messaggio>;
  if (stato === 'errore') return <Messaggio>Non riesco a caricare i dati del sito. Ricarica la pagina.</Messaggio>;

  const etichettaStato: Record<StatoSalvataggio, string> = {
    pronto: '', modificato: 'Modifiche non salvate', salvo: 'Salvo la bozza…',
    salvato: 'Bozza salvata', errore: 'Bozza NON salvata',
  };

  return (
    <div className="editor-ui">
      <Puck
        key={chiave}
        config={config}
        data={dati}
        metadata={{ ...dSito, tema } as unknown as Record<string, unknown>}
        onChange={onChange}
        onPublish={pubblica}
        dictionary={dizionario}
        headerTitle={naviga ? 'Naviga e modifica' : 'Modifica il sito'}
        viewports={DISPOSITIVI}
        iframe={{ enabled: true, waitForStyles: true }}
        ui={ui}
        overrides={{
          preview: ({ children }) => <Cornice>{children}</Cornice>,
          headerActions: ({ children }) => (
            <div className="flex items-center gap-2 flex-wrap">
              {etichettaStato[salvataggio] && (
                <span className={`text-sm ${salvataggio === 'errore' ? 'text-red-600 font-semibold' : 'text-gray-500'}`} role="status">
                  {etichettaStato[salvataggio]}
                </span>
              )}
              <a href="/admin" className="editor-btn">Pannello</a>
              <a href={naviga ? '/admin/editor' : '/admin/editor?modo=naviga'} className="editor-btn">
                {naviga ? 'Vista completa' : 'Naviga e modifica'}
              </a>
              <a href="/" target="_blank" rel="noopener noreferrer" className="editor-btn">Apri il sito</a>
              <button type="button" onClick={scartaBozza} className="editor-btn">Scarta modifiche</button>
              {children}
            </div>
          ),
        }}
      />
      {avviso && (
        <div role="status" className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[9999] rounded-lg bg-gray-900 text-white px-5 py-3 shadow-lg text-base">
          {avviso}
        </div>
      )}
    </div>
  );
}

function Messaggio({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen flex items-center justify-center text-cream text-lg px-6 text-center">{children}</div>;
}

export default function PaginaEditor() {
  return <Suspense fallback={<Messaggio>Caricamento…</Messaggio>}><Editor /></Suspense>;
}
