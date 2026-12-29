'use client';
// Campi personalizzati dell'editor: colore, immagine (con caricamento), testo con limite di caratteri.
// Niente runtime di Puck qui: questo file lo carica anche la homepage (config.tsx). Il controllo di leggibilità sta in leggibilita.tsx.
// Stanno nel pannello di Puck (chiaro): i colori vengono dalle variabili --puck-color-* di Puck, non dal tema del sito.
import { useId, useRef, useState } from 'react';
export const BORDO = '1px solid var(--puck-color-grey-08)';
export const ROSSO = 'var(--puck-color-red-04)';
export const VERDE = 'var(--puck-color-green-04)';
export const TENUE = 'var(--puck-color-grey-04)';

export function CampoColore({ value = '', onChange, field }: { value?: string; onChange: (v: string) => void; field: { label?: string } }) {
  const valido = /^#[0-9a-f]{6}$/i.test(value);
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
      {/* senza un valore valido il selettore parte dal nero, ma il campo resta vuoto finché non si sceglie */}
      <input type="color" value={valido ? value : '#000000'} onChange={e => onChange(e.target.value)}
        style={{ width: 44, height: 32, border: BORDO, borderRadius: 6, padding: 2, background: 'var(--puck-color-white)' }} />
      <span style={{ flex: 1 }}>{field.label}</span>
      <code style={{ fontSize: 12, color: TENUE }}>{valido ? value.toUpperCase() : 'Non scelto'}</code>
    </label>
  );
}

// Testo dell'Apertura: oltre 105 caratteri, su un telefono 360×640 i pulsanti finiscono sotto la piega
const LIMITE_HERO = 105;
export function CampoTestoHero({ value = '', onChange, field }: { value?: string; onChange: (v: string) => void; field: { label?: string } }) {
  const troppi = value.length > LIMITE_HERO;
  const id = useId();
  return (
    <label style={{ display: 'grid', gap: 6, fontSize: 14 }}>
      <span>{field.label}</span>
      <textarea value={value} rows={4} onChange={e => onChange(e.target.value)} aria-describedby={id}
        style={{ padding: '6px 8px', border: troppi ? `2px solid ${ROSSO}` : BORDO, borderRadius: 6, font: 'inherit', resize: 'vertical' }} />
      <span id={id} style={{ color: troppi ? ROSSO : TENUE, fontWeight: troppi ? 600 : 400 }}>
        {value.length} su {LIMITE_HERO} caratteri{troppi ? ': sul telefono i pulsanti scendono sotto la piega, accorcia il testo.' : ''}
      </span>
    </label>
  );
}

// Ridimensiona e converte in JPEG nel browser: /api/upload salva sempre .jpg
async function inJpeg(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((ok, ko) => {
      const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = url;
    });
    const scala = Math.min(1, 2000 / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * scala); c.height = Math.round(img.height * scala);
    const ctx = c.getContext('2d')!;
    // Le parti trasparenti (PNG) diventano del colore di sfondo del sito
    ctx.fillStyle = `rgb(${getComputedStyle(document.documentElement).getPropertyValue('--c-sfondo').trim().replace(/ +/g, ',') || '0,0,0'})`;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return await new Promise<Blob>((ok, ko) => c.toBlob(b => (b ? ok(b) : ko(new Error('conversione'))), 'image/jpeg', 0.85));
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function CampoImmagine({ value, onChange, field }: { value: string; onChange: (v: string) => void; field: { label?: string } }) {
  const [stato, setStato] = useState<'' | 'carico' | 'errore'>('');
  const file = useRef<HTMLInputElement>(null);
  async function carica(f: File) {
    if (!f.type.startsWith('image/')) { setStato('errore'); return; }
    setStato('carico');
    try {
      const fd = new FormData();
      fd.append('file', await inJpeg(f), 'immagine.jpg');
      const r = await fetch('/api/upload', { method: 'POST', body: fd });
      const j = await r.json();
      if (!r.ok || !j.url) throw new Error(j.error);
      onChange(j.url); setStato('');
    } catch { setStato('errore'); }
  }
  const pulsante: React.CSSProperties = { minHeight: 44, padding: '8px 12px', borderRadius: 6, border: BORDO, cursor: 'pointer', background: 'var(--puck-color-grey-12)', font: 'inherit' };
  return (
    <div style={{ display: 'grid', gap: 8, fontSize: 14 }}>
      <span>{field.label}</span>
      {value && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="Immagine scelta" style={{ width: '100%', maxHeight: 140, objectFit: 'cover', borderRadius: 6, border: BORDO }} />
      )}
      {/* input nascosto, aperto da un pulsante vero: così si arriva anche da tastiera */}
      <button type="button" onClick={() => file.current?.click()} disabled={stato === 'carico'} style={pulsante}>
        {stato === 'carico' ? 'Caricamento…' : value ? 'Cambia immagine' : 'Carica un’immagine'}
      </button>
      <input ref={file} type="file" accept="image/*" hidden tabIndex={-1}
        onChange={e => { const f = e.target.files?.[0]; if (f) carica(f); e.target.value = ''; }} />
      {stato === 'errore' && <span role="alert" style={{ color: ROSSO }}>Caricamento non riuscito: riprova con un file JPG o PNG.</span>}
      <input type="url" aria-label={`Indirizzo dell’immagine: ${field.label ?? ''}`} placeholder="oppure incolla un indirizzo https://…" value={value ?? ''}
        onChange={e => onChange(e.target.value)} style={{ minHeight: 44, padding: '6px 8px', border: BORDO, borderRadius: 6, font: 'inherit' }} />
      {value && <button type="button" onClick={() => onChange('')} style={{ ...pulsante, justifySelf: 'start' }}>Togli immagine</button>}
    </div>
  );
}
