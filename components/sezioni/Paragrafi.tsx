// Testo libero → paragrafi (riga vuota = nuovo paragrafo). **parola** = grassetto.
export function Paragrafi({ testo, className }: { testo: string; className?: string }) {
  return (
    <div className={`space-y-4 ${className ?? ''}`}>
      {testo.split(/\n\s*\n/).filter(Boolean).map((par, i) => (
        <p key={i}>
          {par.split(/(\*\*[^*]+\*\*)/g).map((pezzo, j) =>
            pezzo.startsWith('**') && pezzo.endsWith('**')
              ? <strong key={j} className="text-cream font-medium">{pezzo.slice(2, -2)}</strong>
              : pezzo,
          )}
        </p>
      ))}
    </div>
  );
}
