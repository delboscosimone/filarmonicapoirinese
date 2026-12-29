'use client';
import { useState, useRef, useEffect } from 'react';
import { Check, PencilSimple, Plus, WarningCircle, X } from '@phosphor-icons/react/dist/ssr';

const ICONA_BTN = 'inline-flex items-center justify-center w-11 h-11 rounded-md text-muted hover:text-cream transition-colors';
/** Chiude con Esc senza chiudere anche la finestra della sezione sotto. */
function suEsc(chiudi: () => void) {
  return (e: React.KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); chiudi(); } };
}

interface Props {
  value: string;
  ratio: string;
  onChange: (url: string, ratio: string) => void;
}

interface CropRect { x: number; y: number; w: number; h: number; }

const RATIOS = [
  { label:'16:9', key:'16/9', ratio:16/9 },
  { label:'4:3',  key:'4/3',  ratio:4/3  },
  { label:'1:1',  key:'1/1',  ratio:1    },
  { label:'3:4',  key:'3/4',  ratio:3/4  },
  { label:'9:16', key:'9/16', ratio:9/16 },
];

export default function LinkImageUpload({ value, ratio, onChange }: Props) {
  const [showCrop, setShowCrop] = useState(false);
  const [imgSrc, setImgSrc] = useState('');
  const [ratioKey, setRatioKey] = useState(ratio || '4/3');
  const [displaySize, setDisplaySize] = useState({ w: 0, h: 0 });
  const [naturalSize, setNaturalSize] = useState({ w: 0, h: 0 });
  const [crop, setCrop] = useState<CropRect>({ x:0, y:0, w:100, h:75 });
  const [dragging, setDragging] = useState<'move'|'tl'|'tr'|'bl'|'br'|null>(null);
  const [dragOrigin, setDragOrigin] = useState({ mx:0, my:0, cx:0, cy:0, cw:0, ch:0 });
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const currentRatio = RATIOS.find(r => r.key === ratioKey)?.ratio ?? 4/3;
  const HANDLE = 22; // metà dell'area di presa (44px)

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => { setImgSrc(ev.target?.result as string); setShowCrop(true); setError(''); };
    reader.readAsDataURL(file);
    e.target.value = '';
  }

  function onImgLoad() {
    const img = imgRef.current, con = containerRef.current; if (!img || !con) return;
    const dw = con.clientWidth, scale = dw / img.naturalWidth, dh = img.naturalHeight * scale;
    setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
    setDisplaySize({ w: dw, h: dh });
  }

  useEffect(() => {
    if (!displaySize.w || !displaySize.h) return;
    const r = currentRatio, dw = displaySize.w, dh = displaySize.h;
    let cw: number, ch: number;
    if (r >= 1) { cw = Math.min(dw, dh * r); ch = cw / r; }
    else { ch = Math.min(dh, dw / r); cw = ch * r; }
    setCrop({ x: (dw-cw)/2, y: (dh-ch)/2, w: cw, h: ch });
  }, [displaySize, ratioKey]);

  function getPos(e: React.PointerEvent) {
    const r = containerRef.current!.getBoundingClientRect();
    return { mx: e.clientX - r.left, my: e.clientY - r.top };
  }
  function onPointerDown(e: React.PointerEvent, type: typeof dragging) {
    e.preventDefault(); (e.target as HTMLElement).setPointerCapture(e.pointerId);
    const { mx, my } = getPos(e);
    setDragging(type); setDragOrigin({ mx, my, cx:crop.x, cy:crop.y, cw:crop.w, ch:crop.h });
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!dragging) return;
    const { mx, my } = getPos(e), dx = mx-dragOrigin.mx, dy = my-dragOrigin.my;
    const dw = displaySize.w, dh = displaySize.h;
    let { cx, cy, cw, ch } = dragOrigin;
    const MIN = 30, r = currentRatio;
    if (dragging==='move') { cx=Math.max(0,Math.min(dw-cw,cx+dx)); cy=Math.max(0,Math.min(dh-ch,cy+dy)); }
    else {
      if (dragging==='br') { cw=Math.max(MIN,cw+dx); ch=cw/r; }
      if (dragging==='bl') { cw=Math.max(MIN,cw-dx); cx=dragOrigin.cx+dragOrigin.cw-cw; ch=cw/r; }
      if (dragging==='tr') { cw=Math.max(MIN,cw+dx); ch=cw/r; cy=dragOrigin.cy+dragOrigin.ch-ch; }
      if (dragging==='tl') { cw=Math.max(MIN,cw-dx); cx=dragOrigin.cx+dragOrigin.cw-cw; ch=cw/r; cy=dragOrigin.cy+dragOrigin.ch-ch; }
      cx=Math.max(0,Math.min(dw-cw,cx)); cy=Math.max(0,Math.min(dh-ch,cy));
    }
    setCrop({ x:cx, y:cy, w:cw, h:ch });
  }
  function onPointerUp() { setDragging(null); }

  // Live preview
  useEffect(() => {
    if (!showCrop||!imgSrc||!imgRef.current?.complete) return;
    const canvas = canvasRef.current; if (!canvas) return;
    const scale = naturalSize.w/displaySize.w, OUT_W=240, OUT_H=OUT_W/currentRatio;
    canvas.width=OUT_W; canvas.height=OUT_H;
    canvas.getContext('2d')!.drawImage(imgRef.current,crop.x*scale,crop.y*scale,crop.w*scale,crop.h*scale,0,0,OUT_W,OUT_H);
  }, [crop, showCrop, imgSrc, naturalSize, displaySize, currentRatio]);

  async function confirmCrop() {
    setUploading(true); setError('');
    try {
      const img = imgRef.current!, scale = naturalSize.w/displaySize.w;
      const outW = Math.min(900, crop.w*scale), outH = outW/currentRatio;
      const canvas = document.createElement('canvas');
      canvas.width=outW; canvas.height=outH;
      canvas.getContext('2d')!.drawImage(img,crop.x*scale,crop.y*scale,crop.w*scale,crop.h*scale,0,0,outW,outH);
      const blob = await new Promise<Blob>((res,rej)=>canvas.toBlob(b=>b?res(b):rej(new Error('Non riesco a preparare l’immagine.')),'image/jpeg',0.8));
      const fd = new FormData(); fd.append('file',blob,'preview.jpg');
      const r = await fetch('/api/upload',{method:'POST',body:fd});
      const json = await r.json();
      if (!r.ok) throw new Error(json.error??'Caricamento non riuscito. Riprova.');
      onChange(json.url, ratioKey);
      setShowCrop(false);
    } catch(e:unknown) { setError(e instanceof Error?e.message:'Caricamento non riuscito. Riprova.'); }
    setUploading(false);
  }

  const chiudi = () => setShowCrop(false);

  return (
    <div className="inline-flex flex-wrap items-center gap-2">
      {value && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="Anteprima del link" className="h-11 w-11 object-cover rounded-md border border-border" />
      )}

      <label className="btn-outline btn-piccolo cursor-pointer focus-within:outline focus-within:outline-[3px] focus-within:outline-gold focus-within:outline-offset-2">
        {value ? <><PencilSimple size={18} aria-hidden /> Cambia l’anteprima</> : <><Plus size={18} aria-hidden /> Aggiungi un’anteprima</>}
        <input type="file" accept="image/*" onChange={handleFile} className="sr-only" />
      </label>

      {showCrop && (
        <div className="fixed inset-0 z-[99999] bg-bg/95 flex items-start justify-center p-4 overflow-y-auto" onKeyDown={suEsc(chiudi)}>
          <div role="dialog" aria-modal="true" aria-labelledby="titolo-ritaglio-link" className="bg-surface border border-border rounded-md w-full max-w-[620px] m-auto">
            <div className="px-6 py-2 border-b border-border flex justify-between items-center gap-3">
              <h2 id="titolo-ritaglio-link" className="titolo-card">Anteprima del link alle foto</h2>
              <button type="button" onClick={chiudi} aria-label="Chiudi" autoFocus className={ICONA_BTN}><X size={22} aria-hidden /></button>
            </div>
            <div className="p-6">
              <div className="mb-4" role="group" aria-labelledby="formato-link">
                <p id="formato-link" className="modulo-label">Formato</p>
                <div className="flex gap-2 flex-wrap">
                  {RATIOS.map(r=>(
                    <button key={r.key} type="button" onClick={()=>setRatioKey(r.key)} className="chip" aria-pressed={ratioKey===r.key}>{r.label}</button>
                  ))}
                </div>
              </div>

              <p className="text-muted piccolo mb-3">Trascina il riquadro per spostarlo e usa gli angoli per ridimensionarlo.</p>

              <div ref={containerRef} className="relative w-full bg-bg rounded-md overflow-hidden touch-none"
                onPointerMove={onPointerMove} onPointerUp={onPointerUp}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img ref={imgRef} src={imgSrc} alt="Immagine da ritagliare" onLoad={onImgLoad}
                  className="block w-full h-auto select-none pointer-events-none" />
                <div className="absolute inset-0 bg-bg/60 pointer-events-none" />
                <div onPointerDown={e=>onPointerDown(e,'move')}
                  className={`absolute border-2 border-gold box-border ${dragging==='move'?'cursor-grabbing':'cursor-grab'}`}
                  style={{ left:crop.x, top:crop.y, width:crop.w, height:crop.h }}>
                  <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage:'linear-gradient(rgb(var(--c-oro) / 0.2) 1px,transparent 1px),linear-gradient(90deg,rgb(var(--c-oro) / 0.2) 1px,transparent 1px)', backgroundSize:`${crop.w/3}px ${crop.h/3}px` }} />
                  {(['tl','tr','bl','br'] as const).map(c=>(
                    // area da 44px per il dito, quadratino visibile da 16px
                    <div key={c} onPointerDown={e=>{e.stopPropagation();onPointerDown(e,c);}}
                      className={`absolute z-10 flex items-center justify-center ${c==='tl'||c==='br'?'cursor-nwse-resize':'cursor-nesw-resize'}`}
                      style={{ width:HANDLE*2, height:HANDLE*2, ...(c==='tl'?{top:-HANDLE,left:-HANDLE}:c==='tr'?{top:-HANDLE,right:-HANDLE}:c==='bl'?{bottom:-HANDLE,left:-HANDLE}:{bottom:-HANDLE,right:-HANDLE}) }}>
                      <span className="block w-4 h-4 bg-gold rounded-sm" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <p className="modulo-label">Anteprima</p>
                <canvas ref={canvasRef} aria-label="Anteprima del ritaglio" className="block border border-border rounded-md" style={{
                  width: currentRatio>=1 ? '180px' : `${120*currentRatio}px`,
                  height: currentRatio>=1 ? `${180/currentRatio}px` : '120px',
                }} />
              </div>

              {error && <p role="alert" className="manifesto modulo-errore rounded-md px-4 py-3 mt-4"><WarningCircle aria-hidden />{error}</p>}

              <div className="mt-6 flex gap-3 flex-wrap">
                <button type="button" onClick={confirmCrop} disabled={uploading} className="btn-red disabled:opacity-60">
                  {uploading?'Caricamento…':<><Check size={20} aria-hidden /> Conferma</>}
                </button>
                <button type="button" onClick={chiudi} className="btn-outline">Annulla</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
