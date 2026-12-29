'use client';
import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import {
  ArrowSquareOut, CaretDown, Check, Copy, DownloadSimple, FilmStrip, Images, MusicNotes,
  PencilSimple, Plus, QrCode, SignOut, Trash, WarningCircle, WhatsappLogo, X, ChatCircleDots,
} from '@phosphor-icons/react/dist/ssr';
import type { MediaSection, MediaLink, BandinaContact, SiteSettings } from '@/lib/types';
import { defaultSettings } from '@/lib/types';
import ImageCropUpload from '@/components/ImageCropUpload';
import LinkImageUpload from '@/components/LinkImageUpload';

/* ─── Helpers ───────────────────────────────── */
type LinkType = 'foto' | 'video' | 'altro';
type SectionType = 'foto' | 'video' | 'misto';

interface FormData {
  title: string; slug: string; description: string;
  type: SectionType; event_date: string; thumbnail_url: string;
  thumbnail_ratio: string;
  video_layout: 'large' | 'grid';
  is_published: boolean; links: MediaLink[];
}
const emptyForm: FormData = {
  title: '', slug: '', description: '', type: 'misto',
  event_date: '', thumbnail_url: '', thumbnail_ratio: '16/9', video_layout: 'large',
  is_published: true, links: [],
};

function slugify(s: string) {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .replace(/[^a-z0-9\s-]/g,'').replace(/\s+/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'');
}
function formatDate(d?: string) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'});
}
function whatsappUrl(phone: string, message: string) {
  const clean = phone.replace(/\D/g,'');
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}
function uid() { return Math.random().toString(36).slice(2,9); }
/** Chiude la finestra con Esc; stopPropagation evita di chiudere anche quella sotto. */
function suEsc(chiudi: () => void) {
  return (e: React.KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); chiudi(); } };
}

const TIPI: Record<SectionType, string> = { misto: 'Foto e video', foto: 'Solo foto', video: 'Solo video' };
const TIPI_LINK: Record<LinkType, string> = { foto: 'Foto', video: 'Video', altro: 'Altro' };
const ICONA_BTN = 'inline-flex items-center justify-center w-11 h-11 rounded-md text-muted hover:text-cream transition-colors';
const ERRORE = 'manifesto modulo-errore rounded-md px-4 py-3';
const FONDO_DIALOGO = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg/90 overflow-y-auto';

/* ─── Main Component ────────────────────────── */
export default function AdminPage() {
  const [authState, setAuthState] = useState<'loading'|'unauth'|'auth'>('loading');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [tab, setTab] = useState<'media'|'settings'>('media');

  /* Media state */
  const [sections, setSections] = useState<MediaSection[]>([]);
  const [loadingSections, setLoadingSections] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string|null>(null);
  const [form, setForm] = useState<FormData>(emptyForm);
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [autoSlug, setAutoSlug] = useState(true);
  const [qrSection, setQrSection] = useState<MediaSection|null>(null);
  const [deleteId, setDeleteId] = useState<string|null>(null);
  const [qrImg, setQrImg] = useState('');
  const [copied, setCopied] = useState(false);

  /* Settings state */
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings);
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [settingsError, setSettingsError] = useState('');

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.filarmonicapoirinese.it';

  /* Auth check */
  useEffect(() => {
    fetch('/api/auth/check').then(r=>r.json()).then(d=>setAuthState(d.authenticated?'auth':'unauth')).catch(()=>setAuthState('unauth'));
  }, []);

  /* Load sections */
  const loadSections = useCallback(async () => {
    setLoadingSections(true);
    try { const r=await fetch('/api/media'); const d=await r.json(); setSections(Array.isArray(d)?d:[]); } catch{/**/}
    setLoadingSections(false);
  }, []);

  /* Load settings */
  const loadSettings = useCallback(async () => {
    try {
      const r = await fetch('/api/settings');
      const d = await r.json();
      setSettings({
        direttore: d.direttore ?? defaultSettings.direttore,
        bandina_contacts: d.bandina_contacts ?? [],
      });
    } catch{/**/}
  }, []);

  useEffect(() => {
    if (authState === 'auth') { loadSections(); loadSettings(); }
  }, [authState, loadSections, loadSettings]);

  /* QR generation */
  useEffect(() => {
    if (!qrSection) { setQrImg(''); return; }
    const url = `${siteUrl}/media/${qrSection.slug}`;
    import('qrcode').then(QRCode => {
      // nero su bianco con margine 4: il QR si stampa e deve leggersi con ogni fotocamera
      QRCode.default.toDataURL(url,{width:512,margin:4,color:{dark:'#000000',light:'#FFFFFF'}})
        .then((d:string)=>setQrImg(d)).catch(()=>setQrImg(''));
    }).catch(()=>setQrImg(''));
  }, [qrSection, siteUrl]);

  /* ── Login ── */
  async function handleLogin(e: React.FormEvent) {
    e.preventDefault(); setLoginLoading(true); setLoginError('');
    try {
      const r = await fetch('/api/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password})});
      const d = await r.json();
      if (r.ok) setAuthState('auth'); else setLoginError(d.error??'Errore');
    } catch { setLoginError('Errore di rete'); }
    setLoginLoading(false);
  }

  async function handleLogout() {
    await fetch('/api/logout',{method:'POST'});
    setAuthState('unauth'); setSections([]);
  }

  /* ── Media form helpers ── */
  function openCreate() { setForm(emptyForm); setEditId(null); setFormError(''); setAutoSlug(true); setShowForm(true); }
  function openEdit(s: MediaSection) {
    setForm({ title:s.title, slug:s.slug, description:s.description??'', type:s.type as SectionType,
      event_date:s.event_date??'', thumbnail_url:s.thumbnail_url??'',
      thumbnail_ratio:s.thumbnail_ratio??'16/9',
      video_layout:(s.video_layout??'large') as 'large'|'grid',
      is_published:s.is_published, links:Array.isArray(s.links)?[...s.links]:[] });
    setEditId(s.id); setFormError(''); setAutoSlug(false); setShowForm(true);
  }
  function updateField(k: keyof FormData, v: unknown) {
    if (k==='title' && autoSlug) { setForm(f=>({...f, title:v as string, slug:slugify(v as string)})); return; }
    setForm(f=>({...f,[k]:v}));
  }
  function addLink() { setForm(f=>({...f, links:[...f.links,{label:'',url:'',type:'altro' as LinkType}]})); }
  function updateLink(i:number, field:keyof MediaLink, val:string) {
    setForm(f=>{const links=[...f.links]; links[i]={...links[i],[field]:val}; return {...f,links};});
  }
  function removeLink(i:number) { setForm(f=>({...f,links:f.links.filter((_,idx)=>idx!==i)})); }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setFormLoading(true); setFormError('');
    try {
      const url = editId?`/api/media/${editId}`:'/api/media';
      const body:{[k:string]:unknown} = {...form};
      if (!body.event_date) body.event_date=null;
      if (!body.thumbnail_url) body.thumbnail_url=null;
      if (!body.description) body.description=null;
      const r = await fetch(url,{method:editId?'PUT':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      const d = await r.json();
      if (r.ok) { setShowForm(false); loadSections(); } else setFormError(d.error??'Errore');
    } catch { setFormError('Errore di rete'); }
    setFormLoading(false);
  }

  async function handleDelete() {
    if (!deleteId) return;
    await fetch(`/api/media/${deleteId}`,{method:'DELETE'});
    setDeleteId(null); loadSections();
  }

  /* ── QR ── */
  function downloadQR() {
    if (!qrImg||!qrSection) return;
    const a=document.createElement('a'); a.href=qrImg; a.download=`qr-${qrSection.slug}.png`; a.click();
  }
  function copyUrl() {
    if (!qrSection) return;
    navigator.clipboard.writeText(`${siteUrl}/media/${qrSection.slug}`)
      .then(()=>{ setCopied(true); setTimeout(()=>setCopied(false),2000); })
      .catch(()=>{});
  }

  /* ── Settings ── */
  function addContact() {
    setSettings(s=>({...s, bandina_contacts:[...s.bandina_contacts,{id:uid(),name:'',role:'',phone:'',message:'Ciao! Vorrei informazioni sulla Bandina Poirinese.'}]}));
  }
  function updateContact(id:string, field:keyof BandinaContact, val:string) {
    setSettings(s=>({...s, bandina_contacts:s.bandina_contacts.map(c=>c.id===id?{...c,[field]:val}:c)}));
  }
  function removeContact(id:string) {
    setSettings(s=>({...s, bandina_contacts:s.bandina_contacts.filter(c=>c.id!==id)}));
  }

  async function saveSettings() {
    setSettingsLoading(true); setSettingsSaved(false); setSettingsError('');
    try {
      const r = await fetch('/api/settings',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(settings)});
      if (r.ok) { setSettingsSaved(true); setTimeout(()=>setSettingsSaved(false),3000); }
      else {
        const d = await r.json().catch(()=>({}));
        setSettingsError(d.error ?? 'Non sono riuscito a salvare. Riprova.');
      }
    } catch { setSettingsError('Errore di rete: le impostazioni non sono state salvate.'); }
    setSettingsLoading(false);
  }

  /* ── Loading ── */
  if (authState==='loading') return (
    <div className="min-h-screen bg-bg flex items-center justify-center">
      <p role="status" className="text-muted">Caricamento…</p>
    </div>
  );

  /* ════ LOGIN ════ */
  if (authState==='unauth') return (
    <main className="min-h-screen bg-bg flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-10 text-center">
          <Image src="/logo-filarmonica-trasparente.png" alt="" width={66} height={72} className="mb-4" />
          <h1 className="titolo-card">Area riservata</h1>
          <p className="text-muted mt-1">Filarmonica Poirinese</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label htmlFor="pwd" className="modulo-label">Password</label>
            <input id="pwd" type="password" autoComplete="current-password" value={password}
              onChange={e=>setPassword(e.target.value)} className="modulo-input" autoFocus
              aria-invalid={loginError ? true : undefined} aria-describedby={loginError ? 'errore-login' : undefined} />
          </div>
          {loginError && <p id="errore-login" role="alert" className={ERRORE}><WarningCircle aria-hidden />{loginError}</p>}
          <button type="submit" disabled={loginLoading} className="btn-red w-full disabled:opacity-60">
            {loginLoading?'Accesso in corso…':'Accedi'}
          </button>
        </form>
      </div>
    </main>
  );

  /* ════ DASHBOARD ════ */
  return (
    <div className="min-h-screen bg-bg">
      {/* Header */}
      <header className="bg-surface border-b border-border sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 min-h-14 py-1 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Image src="/logo-filarmonica-trasparente.png" alt="" width={26} height={28} />
            <h1 className="etichetta truncate">Pannello admin</h1>
          </div>
          <div className="flex items-center gap-1">
            <a href="/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 min-h-11 px-3 rounded-md text-muted hover:text-cream transition-colors piccolo">
              Vedi il sito <ArrowSquareOut size={16} aria-hidden /><span className="sr-only">(si apre in una nuova scheda)</span>
            </a>
            <button type="button" onClick={handleLogout} className="inline-flex items-center gap-1.5 min-h-11 px-3 rounded-md text-muted hover:text-cream transition-colors piccolo">
              <SignOut size={16} aria-hidden /> Esci
            </button>
          </div>
        </div>
      </header>

      <main id="contenuto" className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        {/* Editor visuale */}
        <div className="mb-10 rounded-md border-2 border-gold/50 bg-surface p-6 flex flex-col md:flex-row md:items-center gap-5 justify-between">
          <div>
            <h2 className="titolo-card">Modifica la homepage</h2>
            <p className="text-muted mt-1">Testi, sezioni, colori e caratteri. Le modifiche restano in bozza finché non premi Pubblica.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href="/admin/editor" className="btn-red">Apri l’editor</a>
            <a href="/admin/editor?modo=naviga" className="btn-outline">Naviga e modifica</a>
          </div>
        </div>

        {/* Schede */}
        <div className="flex flex-wrap gap-2 mb-10" role="group" aria-label="Sezione del pannello">
          {[{key:'media',label:'Sezioni media'},{key:'settings',label:'Impostazioni del sito'}].map(t=>(
            <button key={t.key} type="button" onClick={()=>setTab(t.key as 'media'|'settings')}
              className="chip" aria-pressed={tab===t.key}>{t.label}</button>
          ))}
        </div>

        {/* ═══ TAB: MEDIA ═══ */}
        {tab==='media' && (
          <>
            <dl className="grid grid-cols-3 gap-3 sm:gap-4 mb-10">
              {[
                {label:'Sezioni totali',value:sections.length},
                {label:'Pubblicate',value:sections.filter(s=>s.is_published).length},
                {label:'Nascoste',value:sections.filter(s=>!s.is_published).length},
              ].map(stat=>(
                <div key={stat.label} className="bg-surface border border-border rounded-md p-4 sm:p-5 text-center flex flex-col-reverse">
                  <dt className="text-muted piccolo mt-1">{stat.label}</dt>
                  <dd className="font-display font-black text-4xl text-cream">{stat.value}</dd>
                </div>
              ))}
            </dl>

            <div className="flex items-center justify-between gap-3 flex-wrap mb-6">
              <h2 className="titolo-blocco">Sezioni media</h2>
              <button type="button" onClick={openCreate} className="btn-red"><Plus size={20} aria-hidden /> Nuova sezione</button>
            </div>

            {loadingSections ? (
              <p role="status" className="text-center py-16 text-muted">Caricamento…</p>
            ) : sections.length===0 ? (
              <div className="text-center py-16 px-4 border-2 border-dashed border-cream/30 rounded-md">
                <MusicNotes size={48} weight="light" className="text-gold mx-auto mb-4" aria-hidden />
                <p className="text-muted mb-6">Non hai ancora creato nessuna sezione.</p>
                <button type="button" onClick={openCreate} className="btn-red">Crea la prima sezione</button>
              </div>
            ) : (
              <ul className="space-y-3">
                {sections.map(s=>(
                  <li key={s.id} className={`bg-surface border border-border border-l-4 ${s.is_published?'border-l-red':'border-l-muted'} rounded-md p-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4`}>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1 flex-wrap">
                        <h3 className="etichetta text-lg break-words">{s.title}</h3>
                        {!s.is_published&&<span className="piccolo px-2 py-0.5 rounded-md border border-cream/55 text-muted">Nascosta</span>}
                      </div>
                      <div className="flex items-center gap-x-3 gap-y-1 piccolo text-muted flex-wrap">
                        <span className="break-all">/{s.slug}</span>
                        <span aria-hidden>·</span>
                        <span className="inline-flex items-center gap-1 text-cream">
                          {s.type!=='video' && <Images size={16} aria-hidden />}
                          {s.type!=='foto' && <FilmStrip size={16} aria-hidden />}
                          {TIPI[s.type as SectionType] ?? s.type}
                        </span>
                        {s.event_date&&<><span aria-hidden>·</span><span>{formatDate(s.event_date)}</span></>}
                        <span aria-hidden>·</span><span>{(s.links??[]).length===1?'1 link':`${(s.links??[]).length} link`}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0 -ml-2 sm:ml-0">
                      <button type="button" onClick={()=>setQrSection(s)} aria-label={`QR code di ${s.title}`} title="QR code" className={ICONA_BTN}>
                        <QrCode size={22} aria-hidden />
                      </button>
                      <a href={`/media/${s.slug}`} target="_blank" rel="noopener noreferrer" aria-label={`Apri ${s.title} (nuova scheda)`} title="Apri" className={ICONA_BTN}>
                        <ArrowSquareOut size={22} aria-hidden />
                      </a>
                      <button type="button" onClick={()=>openEdit(s)} aria-label={`Modifica ${s.title}`} title="Modifica" className={ICONA_BTN}>
                        <PencilSimple size={22} aria-hidden />
                      </button>
                      <button type="button" onClick={()=>setDeleteId(s.id)} aria-label={`Elimina ${s.title}`} title="Elimina" className={ICONA_BTN}>
                        <Trash size={22} aria-hidden />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        {/* ═══ TAB: SETTINGS ═══ */}
        {tab==='settings' && (
          <div className="max-w-2xl">
            <h2 className="titolo-blocco mb-6">Impostazioni del sito</h2>

            {/* Direttore */}
            <div className="bg-surface border border-border rounded-md p-6 mb-6">
              <label htmlFor="direttore" className="modulo-label">Direttore artistico</label>
              <input
                id="direttore"
                type="text"
                value={settings.direttore}
                onChange={e=>setSettings(s=>({...s,direttore:e.target.value}))}
                placeholder="Nome e cognome"
                aria-describedby="direttore-aiuto"
                className="modulo-input"
              />
              <p id="direttore-aiuto" className="text-muted piccolo mt-2">
                Compare nella sezione «Chi siamo» e nella card del direttore.
              </p>
            </div>

            {/* Contatti Bandina */}
            <div className="bg-surface border border-border rounded-md p-6">
              <div className="flex items-start justify-between gap-3 flex-wrap mb-6">
                <div>
                  <h3 className="etichetta mb-1">Contatti della Bandina (WhatsApp)</h3>
                  <p className="text-muted piccolo">Compaiono nella sezione dei contatti come pulsanti WhatsApp.</p>
                </div>
                <button type="button" onClick={addContact} className="btn-outline btn-piccolo"><Plus size={18} aria-hidden /> Aggiungi</button>
              </div>

              {settings.bandina_contacts.length===0 ? (
                <div className="text-center py-8 px-4 border-2 border-dashed border-cream/30 rounded-md">
                  <ChatCircleDots size={40} weight="light" className="text-gold mx-auto mb-3" aria-hidden />
                  <p className="text-muted">Nessun contatto. Aggiungine uno per mostrare i pulsanti WhatsApp nel sito.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {settings.bandina_contacts.map(c=>(
                    <fieldset key={c.id} className="border border-border rounded-md p-4 relative">
                      <legend className="sr-only">Contatto {c.name || 'senza nome'}</legend>
                      <button
                        type="button"
                        onClick={()=>removeContact(c.id)}
                        aria-label={`Togli il contatto ${c.name || 'senza nome'}`}
                        className={`${ICONA_BTN} absolute top-1 right-1`}
                      >
                        <X size={20} aria-hidden />
                      </button>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3 pr-10 sm:pr-12">
                        <div>
                          <label htmlFor={`${c.id}-nome`} className="modulo-label">Nome</label>
                          <input id={`${c.id}-nome`} type="text" value={c.name} onChange={e=>updateContact(c.id,'name',e.target.value)}
                            placeholder="Nome e cognome" className="modulo-input" />
                        </div>
                        <div>
                          <label htmlFor={`${c.id}-ruolo`} className="modulo-label">Ruolo</label>
                          <input id={`${c.id}-ruolo`} type="text" value={c.role} onChange={e=>updateContact(c.id,'role',e.target.value)}
                            placeholder="Es: Responsabile della Bandina" className="modulo-input" />
                        </div>
                      </div>
                      <div className="mb-3">
                        <label htmlFor={`${c.id}-tel`} className="modulo-label">Numero di telefono</label>
                        <input id={`${c.id}-tel`} type="tel" value={c.phone} onChange={e=>updateContact(c.id,'phone',e.target.value)}
                          placeholder="+39…" aria-describedby={`${c.id}-tel-aiuto`} className="modulo-input" />
                        <p id={`${c.id}-tel-aiuto`} className="text-muted piccolo mt-1">
                          Scrivilo con il prefisso internazionale (+39 per l’Italia).
                        </p>
                      </div>
                      <div className="mb-3">
                        <label htmlFor={`${c.id}-msg`} className="modulo-label">Messaggio già scritto su WhatsApp</label>
                        <textarea id={`${c.id}-msg`} value={c.message} onChange={e=>updateContact(c.id,'message',e.target.value)}
                          rows={3} placeholder="Es: Ciao! Vorrei informazioni sulla Bandina Poirinese."
                          className="modulo-input" />
                      </div>
                      {c.phone && (
                        <a href={whatsappUrl(c.phone, c.message)} target="_blank" rel="noopener noreferrer" className="btn-whatsapp btn-piccolo">
                          <WhatsappLogo size={20} weight="fill" aria-hidden /> Prova il link WhatsApp
                          <span className="sr-only">(si apre in una nuova scheda)</span>
                        </a>
                      )}
                    </fieldset>
                  ))}
                </div>
              )}
            </div>

            {/* Salva */}
            <div className="mt-8 flex items-center gap-4 flex-wrap">
              <button type="button" onClick={saveSettings} disabled={settingsLoading} className="btn-red disabled:opacity-60">
                {settingsLoading ? 'Salvataggio…' : 'Salva le impostazioni'}
              </button>
              <p role="status" className="inline-flex items-center gap-1.5 text-cream font-bold">
                {settingsSaved && <><Check size={20} weight="bold" aria-hidden /> Salvato</>}
              </p>
            </div>
            {settingsError && <p role="alert" className={`${ERRORE} mt-4`}><WarningCircle aria-hidden />{settingsError}</p>}
          </div>
        )}
      </main>

      {/* ════ FORM MODAL ════ */}
      {showForm && (
        <div className={FONDO_DIALOGO} onKeyDown={suEsc(()=>setShowForm(false))}>
          <div role="dialog" aria-modal="true" aria-labelledby="titolo-form"
            className="w-full max-w-[620px] max-h-[88vh] overflow-y-auto bg-surface border border-border rounded-md flex-shrink-0">
            <div className="sticky top-0 z-10 bg-surface border-b border-border px-6 py-2 flex items-center justify-between gap-3">
              <h2 id="titolo-form" className="titolo-card">{editId?'Modifica la sezione':'Nuova sezione'}</h2>
              <button type="button" onClick={()=>setShowForm(false)} aria-label="Chiudi" autoFocus className={ICONA_BTN}>
                <X size={22} aria-hidden />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div>
                <label htmlFor="f-titolo" className="modulo-label">Titolo (obbligatorio)</label>
                <input id="f-titolo" type="text" value={form.title} onChange={e=>updateField('title',e.target.value)}
                  placeholder="Es: Maggio Poirinese 2026" required className="modulo-input" />
              </div>
              <div>
                <label htmlFor="f-slug" className="modulo-label">Indirizzo della pagina (obbligatorio)</label>
                <div className="flex items-stretch">
                  <span aria-hidden className="flex items-center px-3 border-2 border-r-0 border-cream/55 rounded-l-md text-muted piccolo bg-bg">/media/</span>
                  <input id="f-slug" type="text" value={form.slug}
                    onChange={e=>{setAutoSlug(false); updateField('slug',e.target.value.toLowerCase().replace(/[^a-z0-9-]/g,'-'));}}
                    placeholder="maggio-poirinese-2026" required pattern="[a-z0-9-]+" aria-describedby="f-slug-aiuto"
                    className="modulo-input flex-1 min-w-0 !rounded-l-none" />
                </div>
                <p id="f-slug-aiuto" className="text-muted piccolo mt-1">Solo lettere minuscole, numeri e trattini. La pagina sarà /media/{form.slug || '…'}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="f-tipo" className="modulo-label">Tipo</label>
                  <div className="modulo-select">
                    <select id="f-tipo" value={form.type} onChange={e=>updateField('type',e.target.value)} className="modulo-input">
                      {(Object.keys(TIPI) as SectionType[]).map(t=><option key={t} value={t}>{TIPI[t]}</option>)}
                    </select>
                    <CaretDown aria-hidden />
                  </div>
                </div>
                <div>
                  <label htmlFor="f-data" className="modulo-label">Data dell’evento</label>
                  <input id="f-data" type="date" value={form.event_date} onChange={e=>updateField('event_date',e.target.value)} className="modulo-input" />
                </div>
              </div>
              <div>
                <label htmlFor="f-descrizione" className="modulo-label">Descrizione</label>
                <textarea id="f-descrizione" value={form.description} onChange={e=>updateField('description',e.target.value)}
                  rows={2} placeholder="Due righe sull’evento" className="modulo-input" />
              </div>
              <div role="group" aria-labelledby="f-copertina">
                <p id="f-copertina" className="modulo-label">Immagine di copertina</p>
                <ImageCropUpload value={form.thumbnail_url} onChange={v => updateField('thumbnail_url', v)} onRatioChange={r => updateField('thumbnail_ratio', r)} />
              </div>
              <div role="group" aria-labelledby="f-layout" aria-describedby="f-layout-aiuto">
                <p id="f-layout" className="modulo-label">Come mostrare i video</p>
                <div className="flex flex-wrap gap-2">
                  {(['large','grid'] as const).map(v=>(
                    <button key={v} type="button" onClick={()=>updateField('video_layout',v)} className="chip" aria-pressed={form.video_layout===v}>
                      {v==='large'?'Grandi':'In griglia'}
                    </button>
                  ))}
                </div>
                <p id="f-layout-aiuto" className="text-muted piccolo mt-2">
                  Grandi: un video per riga. In griglia: miniature da toccare, comode quando i video sono tanti.
                </p>
              </div>
              <div>
                <div className="flex items-center justify-between gap-3 flex-wrap mb-3">
                  <h3 className="modulo-label !mb-0">Link a foto e video</h3>
                  <button type="button" onClick={addLink} className="btn-outline btn-piccolo"><Plus size={18} aria-hidden /> Aggiungi un link</button>
                </div>
                <ul className="space-y-4">
                  {form.links.map((link,i)=>(
                    <li key={i} className="flex gap-2 items-start flex-wrap">
                      <div className="modulo-select w-[120px] flex-shrink-0">
                        <select aria-label={`Tipo del link ${i+1}`} value={link.type} onChange={e=>updateLink(i,'type',e.target.value)} className="modulo-input">
                          {(Object.keys(TIPI_LINK) as LinkType[]).map(t=><option key={t} value={t}>{TIPI_LINK[t]}</option>)}
                        </select>
                        <CaretDown aria-hidden />
                      </div>
                      <input type="text" aria-label={`Etichetta del link ${i+1}`} value={link.label} onChange={e=>updateLink(i,'label',e.target.value)}
                        placeholder="Etichetta" className="modulo-input flex-1 min-w-[120px]" />
                      <input type="url" aria-label={`Indirizzo del link ${i+1}`} value={link.url} onChange={e=>updateLink(i,'url',e.target.value)}
                        placeholder="https://…" className="modulo-input flex-1 min-w-[140px]" />
                      <button type="button" onClick={()=>removeLink(i)} aria-label={`Togli il link ${i+1}`} className={`${ICONA_BTN} flex-shrink-0 mt-1`}>
                        <X size={20} aria-hidden />
                      </button>
                      {link.type==='foto' && (
                        <div className="w-full pt-1">
                          <LinkImageUpload
                            value={link.preview_url??''}
                            ratio={link.preview_ratio??'4/3'}
                            onChange={(url,ratio)=>{
                              setForm(f=>{const links=[...f.links]; links[i]={...links[i],preview_url:url,preview_ratio:ratio}; return {...f,links};});
                            }}
                          />
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
                {form.links.length===0 && (
                  <p className="text-muted text-center py-4 px-3 border-2 border-dashed border-cream/30 rounded-md">
                    Aggiungi i link a YouTube, Google Foto o Google Drive.
                  </p>
                )}
              </div>
              <div className="flex items-center gap-3 min-h-11">
                <input type="checkbox" id="is_published" checked={form.is_published}
                  onChange={e=>updateField('is_published',e.target.checked)} className="w-6 h-6 accent-red flex-shrink-0" />
                <label htmlFor="is_published" className="text-cream">Pubblicata (visibile nel sito)</label>
              </div>
              {formError && <p role="alert" className={ERRORE}><WarningCircle aria-hidden />{formError}</p>}
              <div className="flex gap-3 pt-2 flex-wrap">
                <button type="submit" disabled={formLoading} className="btn-red flex-1 disabled:opacity-60">
                  {formLoading?'Salvataggio…':(editId?'Salva le modifiche':'Crea la sezione')}
                </button>
                <button type="button" onClick={()=>setShowForm(false)} className="btn-outline">Annulla</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ════ QR MODAL ════ */}
      {qrSection && (
        <div className={FONDO_DIALOGO} onKeyDown={suEsc(()=>setQrSection(null))}>
          <div role="dialog" aria-modal="true" aria-labelledby="titolo-qr" className="bg-surface border border-border rounded-md w-full max-w-md p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 id="titolo-qr" className="titolo-card">QR code</h2>
              <button type="button" onClick={()=>setQrSection(null)} aria-label="Chiudi" autoFocus className={ICONA_BTN}>
                <X size={22} aria-hidden />
              </button>
            </div>
            <p className="text-muted mb-6 break-words">{qrSection.title}</p>
            <div className="flex justify-center mb-6">
              {qrImg
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={qrImg} alt={`QR code della pagina ${qrSection.title}`} className="w-48 h-48 rounded-md" />
                : <div className="w-48 h-48 bg-bg rounded-md flex items-center justify-center"><span role="status" className="text-muted piccolo">Sto creando il QR…</span></div>
              }
            </div>
            <div className="bg-bg border border-border rounded-md pl-3 mb-6 flex items-center gap-2">
              <code className="text-cream piccolo flex-1 truncate">{siteUrl}/media/{qrSection.slug}</code>
              <button type="button" onClick={copyUrl} className="inline-flex items-center gap-1.5 min-h-11 px-3 text-muted hover:text-cream transition-colors piccolo flex-shrink-0">
                {copied ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}
                <span aria-live="polite">{copied?'Copiato':'Copia'}</span>
              </button>
            </div>
            <div className="flex gap-3 flex-wrap">
              <button type="button" onClick={downloadQR} disabled={!qrImg} className="btn-red flex-1 disabled:opacity-60">
                <DownloadSimple size={20} aria-hidden /> Scarica il PNG
              </button>
              <a href={`/media/${qrSection.slug}`} target="_blank" rel="noopener noreferrer" className="btn-outline">
                Apri <ArrowSquareOut size={18} aria-hidden /><span className="sr-only">(si apre in una nuova scheda)</span>
              </a>
            </div>
            <p className="text-muted piccolo text-center mt-4">
              Stampalo e mettilo vicino al palco: chi c’era trova subito foto e video.
            </p>
          </div>
        </div>
      )}

      {/* ════ DELETE CONFIRM ════ */}
      {deleteId && (
        <div className={FONDO_DIALOGO} onKeyDown={suEsc(()=>setDeleteId(null))}>
          <div role="alertdialog" aria-modal="true" aria-labelledby="titolo-elimina" aria-describedby="testo-elimina"
            className="bg-surface border-2 border-red rounded-md w-full max-w-sm p-6 sm:p-8 text-center">
            <WarningCircle size={44} weight="light" className="text-cream mx-auto mb-4" aria-hidden />
            <h2 id="titolo-elimina" className="titolo-card mb-3">Eliminare questa sezione?</h2>
            <p id="testo-elimina" className="text-muted mb-8">Non si può annullare: la pagina sparisce e il suo QR code smette di funzionare.</p>
            <div className="flex gap-3 flex-wrap">
              <button type="button" onClick={handleDelete} className="btn-red flex-1"><Trash size={20} aria-hidden /> Elimina</button>
              <button type="button" onClick={()=>setDeleteId(null)} autoFocus className="btn-outline flex-1">Annulla</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
