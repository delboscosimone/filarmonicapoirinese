'use client';
import { useState, useEffect } from 'react';
import { ShareNetwork, Copy, Check, QrCode } from '@phosphor-icons/react/dist/ssr';
import { temaDefault } from '@/lib/tema';

// La libreria del QR vuole esadecimali: inchiostro notte su calce, dal tema di default (15:1, si legge anche stampato).
const COLORI_QR = { dark: temaDefault.coloreSfondo, light: temaDefault.coloreTesto };

export default function QRShare({ url }: { url: string }) {
  const [qrImg, setQrImg] = useState('');
  const [puoCondividere, setPuoCondividere] = useState(false);
  const [copiato, setCopiato] = useState(false);
  const [copiaFallita, setCopiaFallita] = useState(false);

  useEffect(() => {
    setPuoCondividere(typeof navigator.share === 'function');
    import('qrcode')
      .then(QRCode => QRCode.default.toDataURL(url, { width: 640, margin: 4, color: COLORI_QR }))
      .then(setQrImg)
      .catch(() => {});
  }, [url]);

  async function copiaLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopiaFallita(false);
      setCopiato(true);
      setTimeout(() => setCopiato(false), 2000);
    } catch {
      setCopiaFallita(true);
    }
  }

  function scaricaQR() {
    if (!qrImg) return;
    const a = document.createElement('a');
    a.href = qrImg;
    a.download = `qr-${url.split('/').pop() || 'evento'}.png`;
    a.click();
  }

  return (
    <div className="flex flex-col-reverse gap-6 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h2 className="titolo-blocco">Fallo vedere a chi c’era</h2>
        <p className="testo-corrente mt-3">Manda il link a chi era in piazza, oppure mostra il QR dal telefono.</p>
        <div className="grid grid-cols-1 min-[400px]:grid-cols-2 sm:flex sm:flex-wrap gap-3 mt-6">
          {puoCondividere && (
            <button type="button" className="btn-scuro w-full sm:w-auto" onClick={() => navigator.share({ url }).catch(() => {})}>
              <ShareNetwork size={20} aria-hidden="true" /> Condividi
            </button>
          )}
          <button type="button" className="btn-outline w-full sm:w-auto" onClick={copiaLink}>
            {copiato ? <Check size={20} aria-hidden="true" /> : <Copy size={20} aria-hidden="true" />}
            {copiato ? 'Link copiato' : 'Copia link'}
          </button>
          {qrImg && (
            <button type="button" className="btn-outline w-full sm:w-auto" onClick={scaricaQR}>
              <QrCode size={20} aria-hidden="true" /> Scarica il QR
            </button>
          )}
        </div>
        <p aria-live="polite" className="sr-only">{copiato ? 'Link copiato' : ''}</p>
        {copiaFallita && (
          <div className="mt-4">
            <label htmlFor="link-evento" className="modulo-label">Non riesco a copiarlo: tieni premuto sul link e copialo tu.</label>
            <input id="link-evento" readOnly value={url} className="modulo-input" onFocus={e => e.currentTarget.select()} />
          </div>
        )}
      </div>
      {qrImg && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={qrImg} alt="Codice QR per aprire questa pagina" width={160} height={160}
          className="w-40 h-40 shrink-0 rounded-lg self-center" />
      )}
    </div>
  );
}
