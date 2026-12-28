'use client';
// Campi personalizzati dell'editor: colore e immagine (con caricamento).
import { useState } from 'react';

export function CampoColore({ value, onChange, field }: { value: string; onChange: (v: string) => void; field: { label?: string } }) {
  const v = /^#[0-9a-f]{6}$/i.test(value ?? '') ? value : '#000000';
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
      <input type="color" value={v} onChange={e => onChange(e.target.value)}
        style={{ width: 44, height: 32, border: '1px solid #ccc', borderRadius: 6, padding: 2, background: '#fff' }} />
      <span style={{ flex: 1 }}>{field.label}</span>
      <code style={{ fontSize: 12, opacity: 0.7 }}>{v.toUpperCase()}</code>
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
    ctx.fillStyle = '#080808'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return await new Promise<Blob>((ok, ko) => c.toBlob(b => (b ? ok(b) : ko(new Error('conversione'))), 'image/jpeg', 0.85));
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function CampoImmagine({ value, onChange, field }: { value: string; onChange: (v: string) => void; field: { label?: string } }) {
  const [stato, setStato] = useState<'' | 'carico' | 'errore'>('');
  async function carica(file: File) {
    if (!file.type.startsWith('image/')) { setStato('errore'); return; }
    setStato('carico');
    try {
      const fd = new FormData();
      fd.append('file', await inJpeg(file), 'immagine.jpg');
      const r = await fetch('/api/upload', { method: 'POST', body: fd });
      const j = await r.json();
      if (!r.ok || !j.url) throw new Error(j.error);
      onChange(j.url); setStato('');
    } catch { setStato('errore'); }
  }
  return (
    <div style={{ display: 'grid', gap: 8, fontSize: 14 }}>
      <span>{field.label}</span>
      {value && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="" style={{ width: '100%', maxHeight: 140, objectFit: 'cover', borderRadius: 6, border: '1px solid #ddd' }} />
      )}
      <label style={{ display: 'inline-block', textAlign: 'center', padding: '8px 12px', borderRadius: 6, border: '1px solid #bbb', cursor: 'pointer', background: '#fafafa' }}>
        {stato === 'carico' ? 'Caricamento…' : value ? 'Cambia immagine' : 'Carica un’immagine'}
        <input type="file" accept="image/*" hidden onChange={e => { const f = e.target.files?.[0]; if (f) carica(f); e.target.value = ''; }} />
      </label>
      {stato === 'errore' && <span style={{ color: '#b00' }}>Caricamento non riuscito: riprova con un file JPG o PNG.</span>}
      <input type="url" placeholder="oppure incolla un indirizzo https://…" value={value ?? ''} onChange={e => onChange(e.target.value)}
        style={{ padding: '6px 8px', border: '1px solid #ccc', borderRadius: 6 }} />
      {value && <button type="button" onClick={() => onChange('')} style={{ justifySelf: 'start', fontSize: 13, textDecoration: 'underline' }}>Togli immagine</button>}
    </div>
  );
}
