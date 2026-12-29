// Icone disegnate su misura per gli strumenti che Phosphor non ha: tratto 1.125 su 24 = peso «light» di Phosphor.
type P = { size?: number; className?: string };

function Base({ size = 32, className, children }: P & { children: React.ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={1.125} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {children}
    </svg>
  );
}

export function IconaTromba(p: P) {
  return (
    <Base {...p}>
      <path d="M2 10.8v2.4M2 12h13" />
      <path d="M15 10.5 22 7.5v9l-7-3z" />
      <path d="M8 12V8.2M10.5 12V8.2M13 12V8.2M7.2 8.2h1.6M9.7 8.2h1.6M12.2 8.2h1.6" />
      <path d="M5.5 12v3.5H14V12" />
    </Base>
  );
}

export function IconaSax(p: P) {
  return (
    <Base {...p}>
      <path d="M6.5 2.5 10 4.5v10a4.5 4.5 0 0 0 9 0v-3.5" />
      <path d="M16.5 11h4.5" />
      <circle cx="12.2" cy="7.5" r=".7" fill="currentColor" />
      <circle cx="12.2" cy="10.5" r=".7" fill="currentColor" />
      <circle cx="12.2" cy="13.5" r=".7" fill="currentColor" />
    </Base>
  );
}

export function IconaFlauto(p: P) {
  return (
    <Base {...p}>
      <g transform="rotate(-35 12 12)">
        <rect x="1" y="10.5" width="22" height="3" rx="1.5" />
        <circle cx="4.5" cy="12" r=".7" fill="currentColor" />
        <circle cx="10" cy="12" r=".55" fill="currentColor" />
        <circle cx="13" cy="12" r=".55" fill="currentColor" />
        <circle cx="16" cy="12" r=".55" fill="currentColor" />
        <circle cx="19" cy="12" r=".55" fill="currentColor" />
      </g>
    </Base>
  );
}

export function IconaClarinetto(p: P) {
  return (
    <Base {...p}>
      <path d="M11 2h2" />
      <rect x="10.5" y="3.5" width="3" height="14.5" rx="1" />
      <path d="M10.5 18 8.5 22h7l-2-4" />
      <circle cx="12" cy="7" r=".55" fill="currentColor" />
      <circle cx="12" cy="10" r=".55" fill="currentColor" />
      <circle cx="12" cy="13" r=".55" fill="currentColor" />
    </Base>
  );
}

export function IconaPercussioni(p: P) {
  return (
    <Base {...p}>
      <ellipse cx="12" cy="11" rx="8" ry="3" />
      <path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" />
      <path d="M4 14l4 5M20 14l-4 5M12 14v6" />
      <path d="M8 2.5l3.5 7M16.5 2.5 13 9.5" />
    </Base>
  );
}
