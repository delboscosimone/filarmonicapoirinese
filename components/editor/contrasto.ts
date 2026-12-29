// Rapporto di contrasto WCAG 2.x: senza 'use client', così lo usano sia l'editor sia i blocchi resi sul server.
const HEX = /^#[0-9a-f]{6}$/i;
export const esadecimale = (c: unknown): c is string => typeof c === 'string' && HEX.test(c);

function luminanza(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(c => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Rapporto di contrasto WCAG tra due colori #RRGGBB (da 1 a 21). */
export function contrasto(a: string, b: string) {
  const [x, y] = [luminanza(a), luminanza(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
