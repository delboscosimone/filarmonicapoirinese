'use client';
import { useState, useRef, useEffect } from 'react';
import { Check, Image as ImageIcon, LinkSimple, UploadSimple, WarningCircle, X } from '@phosphor-icons/react/dist/ssr';

const ICONA_BTN = 'inline-flex items-center justify-center w-11 h-11 rounded-md text-muted hover:text-cream transition-colors';
/** Chiude con Esc senza chiudere anche la finestra della sezione sotto. */
function suEsc(chiudi: () => void) {
  return (e: React.KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); chiudi(); } };
}

interface Props {
  value: string;
  onChange: (url: string) => void;
  onRatioChange?: (ratio: string) => void;
}

interface CropRect { x: number; y: number; w: number; h: number; }

const QUALITY = 0.78;
const MAX_W = 1200;

const RATIOS = [
  { label: '16:9',  key: '16/9',  ratio: 16/9,  desc: 'Orizzontale' },
  { label: '4:3',   key: '4/3',   ratio: 4/3,   desc: 'Classico'    },
  { label: '1:1',   key: '1/1',   ratio: 1,     desc: 'Quadrato'    },
  { label: '3:4',   key: '3/4',   ratio: 3/4,   desc: 'Verticale'   },
  { label: '9:16',  key: '9/16',  ratio: 9/16,  desc: 'Stories'     },
];

export default function ImageCropUpload({ value, onChange, onRatioChange }: Props) {
  const [mode, setMode] = useState<'url'|'upload'>('url');
  const [showCrop, setShowCrop] = useState(false);
  const [imgDataUrl, setImgDataUrl] = useState('');
  const [naturalSize, setNaturalSize] = useState({ w: 0, h: 0 });
  const [displaySize, setDisplaySize] = useState({ w: 0, h: 0 });
  const [ratioKey, setRatioKey] = useState('16/9');
  const [crop, setCrop] = useState<CropRect>({ x: 0, y: 0, w: 100, h: 56.25 });
  const [dragging, setDragging] = useState<'move'|'tl'|'tr'|'bl'|'br'|null>(null);
  const [dragOrigin, setDragOrigin] = useState({ mx:0, my:0, cx:0, cy:0, cw:0, ch:0 });
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const currentRatio = RATIOS.find(r => r.key === ratioKey)?.ratio ?? 16/9;

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => { setImgDataUrl(ev.target?.result as string); setShowCrop(true); setError(''); };
    reader.readAsDataURL(file);
    e.target.value = '';
  }

  function initCrop(ratio: number) {
    const dw = displaySize.w, dh = displaySize.h;
    if (!dw || !dh) return;
    let cw: number, ch: number;
    if (ratio >= 1) { cw = Math.min(dw, dh * ratio); ch = cw / ratio; }
    else { ch = Math.min(dh, dw / ratio); cw = ch * ratio; }
    setCrop({ x: (dw-cw)/2, y: (dh-ch)/2, w: cw, h: ch });
  }

  function onImgLoad() {
    const img = imgRef.current, con = containerRef.current;
    if (!img || !con) return;
    const dw = con.clientWidth, scale = dw / img.naturalWidth, dh = img.naturalHeight * scale;
    setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
    setDisplaySize({ w: dw, h: dh });
  }

  useEffect(() => { if (displaySize.w && displaySize.h) initCrop(currentRatio); }, [displaySize, ratioKey]);

  const HANDLE = 22; // metà dell'area di presa (44px)
  function getPos(e: React.PointerEvent) {
    const r = containerRef.current!.getBoundingClientRect();
    return { mx: e.clientX - r.left, my: e.clientY - r.top };
  }
  function onPointerDown(e: React.PointerEvent, type: typeof dragging) {
    e.preventDefault(); (e.target as HTMLElement).setPointerCapture(e.pointerId);
    const { mx, my } = getPos(e);
    setDragging(type); setDragOrigin({ mx, my, cx: crop.x, cy: crop.y, cw: crop.w, ch: crop.h });
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!dragging) return;
    const { mx, my } = getPos(e), dx = mx-dragOrigin.mx, dy = my-dragOrigin.my;
    const dw = displaySize.w, dh = displaySize.h;
    let { cx, cy, cw, ch } = dragOrigin;
    const MIN = 30, ratio = currentRatio;
    if (dragging==='move') { cx=Math.max(0,Math.min(dw-cw,cx+dx)); cy=Math.max(0,Math.min(dh-ch,cy+dy)); }
    else {
      if (dragging==='br') { cw=Math.max(MIN,cw+dx); ch=cw/ratio; }
      if (dragging==='bl') { cw=Math.max(MIN,cw-dx); cx=dragOrigin.cx+dragOrigin.cw-cw; ch=cw/ratio; }
      if (dragging==='tr') { cw=Math.max(MIN,cw+dx); ch=cw/ratio; cy=dragOrigin.cy+dragOrigin.ch-ch; }
      if (dragging==='tl') { cw=Math.max(MIN,cw-dx); cx=dragOrigin.cx+dragOrigin.cw-cw; ch=cw/ratio; cy=dragOrigin.cy+dragOrigin.ch-ch; }
      cx=Math.max(0,Math.min(dw-cw,cx)); cy=Math.max(0,Math.min(dh-ch,cy));
    }
    setCrop({ x:cx, y:cy, w:cw, h:ch });
  }
  function onPointerUp() { setDragging(null); }

  useEffect(() => {
    if (!showCrop||!imgDataUrl||!imgRef.current?.complete) return;
    const canvas=canvasRef.current; if(!canvas) return;
    const scale=naturalSize.w/displaySize.w, OUT_W=300, OUT_H=OUT_W/currentRatio;
    canvas.width=OUT_W; canvas.height=OUT_H;
    canvas.getContext('2d')!.drawImage(imgRef.current,crop.x*scale,crop.y*scale,crop.w*scale,crop.h*scale,0,0,OUT_W,OUT_H);
  }, [crop, showCrop, imgDataUrl, naturalSize, displaySize, currentRatio]);

  async function confirmCrop() {
    setUploading(true); setError('');
    try {
      const img = imgRef.current!;
      const scale = naturalSize.w/displaySize.w;
      const outW = Math.min(MAX_W, crop.w*scale), outH = outW/currentRatio;
      const canvas = document.createElement('canvas');
      canvas.width=outW; canvas.height=outH;
      canvas.getContext('2d')!.drawImage(img,crop.x*scale,crop.y*scale,crop.w*scale,crop.h*scale,0,0,outW,outH);
      const blob = await new Promise<Blob>((res,rej)=>canvas.toBlob(b=>b?res(b):rej(new Error('Non riesco a preparare l’immagine.')),'image/jpeg',QUALITY));
      const fd = new FormData(); fd.append('file',blob,'thumbnail.jpg');
      const r = await fetch('/api/upload',{method:'POST',body:fd});
      const json = await r.json();
      if (!r.ok) throw new Error(json.error??'Caricamento non riuscito. Riprova.');
      onChange(json.url);
      onRatioChange?.(ratioKey);
      setShowCrop(false);
    } catch(e:unknown) { setError(e instanceof Error?e.message:'Caricamento non riuscito. Riprova.'); }
    setUploading(false);
  }

  const formato = RATIOS.find(r=>r.key===ratioKey);
  const chiudi = () => setShowCrop(false);

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-2" role="group" aria-label="Da dove prendere l’immagine">
        {(['url','upload'] as const).map(m=>(
          <button key={m} type="button" onClick={()=>setMode(m)} className="chip" aria-pressed={mode===m}>
            {m==='url'?<><LinkSimple size={18} aria-hidden /> Indirizzo</>:<><UploadSimple size={18} aria-hidden /> Carica un file</>}
          </button>
        ))}
      </div>

      {mode==='url'?(
        <input type="url" value={value} onChange={e=>onChange(e.target.value)} placeholder="https://…"
          aria-label="Indirizzo dell’immagine di copertina" className="modulo-input" />
      ):(
        <div>
          <label className="btn-outline btn-piccolo cursor-pointer focus-within:outline focus-within:outline-[3px] focus-within:outline-gold focus-within:outline-offset-2">
            <ImageIcon size={20} aria-hidden /> Scegli un’immagine (JPG, PNG, WebP)
            <input type="file" accept="image/*" onChange={handleFile} className="sr-only" />
          </label>
          {value&&(
            <div className="mt-2 flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={value} alt="Copertina caricata" className="w-[60px] h-[60px] object-contain bg-bg rounded-md border border-border" />
              <span className="piccolo text-muted inline-flex items-center gap-1"><Check size={16} aria-hidden /> Immagine caricata</span>
            </div>
          )}
        </div>
      )}

      {showCrop&&(
        <div className="fixed inset-0 z-[9999] bg-bg/95 flex items-start justify-center p-4 overflow-y-auto" onKeyDown={suEsc(chiudi)}>
          <div role="dialog" aria-modal="true" aria-labelledby="titolo-ritaglio-copertina" className="bg-surface border border-border rounded-md w-full max-w-[680px] m-auto">
            <div className="px-6 py-2 border-b border-border flex justify-between items-center gap-3">
              <h2 id="titolo-ritaglio-copertina" className="titolo-card">Ritaglia l’immagine</h2>
              <button type="button" onClick={chiudi} aria-label="Chiudi" autoFocus className={ICONA_BTN}><X size={22} aria-hidden /></button>
            </div>
            <div className="p-6">
              <div className="mb-4" role="group" aria-labelledby="formato-copertina">
                <p id="formato-copertina" className="modulo-label">Formato della card</p>
                <div className="flex gap-2 flex-wrap">
                  {RATIOS.map(r=>(
                    <button key={r.key} type="button" onClick={()=>setRatioKey(r.key)} className="chip" aria-pressed={ratioKey===r.key}>
                      {r.label} <span className="font-normal">{r.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <p className="text-muted piccolo mb-3">Trascina il riquadro per spostarlo e usa gli angoli per ridimensionarlo.</p>

              <div ref={containerRef} className="relative w-full bg-bg rounded-md overflow-hidden touch-none"
                onPointerMove={onPointerMove} onPointerUp={onPointerUp}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img ref={imgRef} src={imgDataUrl} alt="Immagine da ritagliare" onLoad={onImgLoad}
                  className="block w-full h-auto select-none pointer-events-none" />
                <div className="absolute inset-0 bg-bg/60 pointer-events-none" />
                <div onPointerDown={e=>onPointerDown(e,'move')}
                  className={`absolute border-2 border-gold box-border ${dragging==='move'?'cursor-grabbing':'cursor-grab'}`}
                  style={{left:crop.x,top:crop.y,width:crop.w,height:crop.h}}>
                  <div className="absolute inset-0 pointer-events-none" style={{backgroundImage:'linear-gradient(rgb(var(--c-oro) / 0.25) 1px,transparent 1px),linear-gradient(90deg,rgb(var(--c-oro) / 0.25) 1px,transparent 1px)',backgroundSize:`${crop.w/3}px ${crop.h/3}px`}} />
                  {(['tl','tr','bl','br'] as const).map(c=>(
                    // area da 44px per il dito, quadratino visibile da 16px
                    <div key={c} onPointerDown={e=>{e.stopPropagation();onPointerDown(e,c);}}
                      className={`absolute z-10 flex items-center justify-center ${c==='tl'||c==='br'?'cursor-nwse-resize':'cursor-nesw-resize'}`}
                      style={{width:HANDLE*2,height:HANDLE*2,...(c==='tl'?{top:-HANDLE,left:-HANDLE}:c==='tr'?{top:-HANDLE,right:-HANDLE}:c==='bl'?{bottom:-HANDLE,left:-HANDLE}:{bottom:-HANDLE,right:-HANDLE})}}>
                      <span className="block w-4 h-4 bg-gold rounded-sm" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex gap-4 items-start flex-wrap">
                <div>
                  <p className="modulo-label">Anteprima della card</p>
                  <canvas ref={canvasRef} aria-label="Anteprima del ritaglio" className="block border border-border rounded-md" style={{
                    width:currentRatio>=1?`${Math.min(200,200*currentRatio)}px`:`${Math.max(80,120*currentRatio)}px`,
                    height:currentRatio>=1?`${Math.min(200,200/currentRatio)}px`:'120px',
                  }} />
                </div>
                <p className="flex-1 pt-8 text-muted piccolo min-w-[160px]">
                  In galleria la card sarà <strong className="text-cream">{formato?.label}</strong> ({formato?.desc.toLowerCase()}).
                </p>
              </div>

              {error&&<p role="alert" className="manifesto modulo-errore rounded-md px-4 py-3 mt-4"><WarningCircle aria-hidden />{error}</p>}
              <div className="mt-6 flex gap-3 flex-wrap">
                <button type="button" onClick={confirmCrop} disabled={uploading} className="btn-red disabled:opacity-60">
                  {uploading?'Caricamento…':<><Check size={20} aria-hidden /> Conferma e carica</>}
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
