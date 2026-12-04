/**
 * Ornamenti del mondo «Rubrica».
 *
 * - CopticCross: la croce copta con i bracci a trifoglio (tre punte per braccio,
 *   dodici in tutto), disegnata in SVG, nel colore del testo.
 * - SealStamp: il sigillo di San Marco impresso (maschera del logo trasparente)
 *   nel colore corrente: oro sulla legatura, inchiostro sulla carta.
 * - RuleCross: filetto con la croce al centro, separatore tra le parti di una pagina.
 *
 * Tutti decorativi: aria-hidden.
 */

type SvgProps = { className?: string };

export function CopticCross({ className = "h-4 w-4" }: SvgProps) {
  // Croce a bracci uguali in un quadrato 32x32; ogni braccio termina in un trifoglio.
  const lobes: Array<[number, number]> = [
    // alto
    [16, 3.4], [13.4, 5.9], [18.6, 5.9],
    // basso
    [16, 28.6], [13.4, 26.1], [18.6, 26.1],
    // sinistra
    [3.4, 16], [5.9, 13.4], [5.9, 18.6],
    // destra
    [28.6, 16], [26.1, 13.4], [26.1, 18.6],
  ];
  return (
    <svg viewBox="0 0 32 32" className={className} fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M14.2 6.5h3.6v7.7h7.7v3.6h-7.7v7.7h-3.6v-7.7H6.5v-3.6h7.7z" />
      {lobes.map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={2.15} />
      ))}
      <circle cx={16} cy={16} r={1.1} fill="var(--cross-eye, transparent)" />
    </svg>
  );
}

export function SealStamp({ className = "h-24 w-24", bold = false }: SvgProps & { bold?: boolean }) {
  return <span aria-hidden="true" className={`seal-stamp ${bold ? "seal-stamp-bold" : ""} block ${className}`} />;
}

export function RuleCross({ className = "text-border" }: SvgProps) {
  return (
    <div aria-hidden="true" className={`flex items-center gap-3 ${className}`}>
      <span className="h-px flex-1 bg-current" />
      <CopticCross className="h-3.5 w-3.5 text-accent/80" />
      <span className="h-px flex-1 bg-current" />
    </div>
  );
}
