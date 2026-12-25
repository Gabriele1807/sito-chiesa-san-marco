import Image from "next/image";
import { EMBLEMI, type EmblemaId } from "./emblemi";

/**
 * Ornamenti del design system Saint Mark, dai file originali.
 *
 * - CopticCross: la croce a punte, nel colore del testo. Segna la voce attiva
 *   e le voci di un elenco.
 * - Filetto: due righe con tre losanghe in ocra, separa le parti di un foglio.
 * - Testata: vite, colombe e croce sopra il titolo, nelle pagine di lettura.
 * - TestataPiccola: la stessa vite senza colombe, nella fascia delle pagine di
 *   consultazione. Una sola testata per pagina.
 * - Emblema: disegno a penna di una sezione (home).
 *
 * Tutti decorativi: nascosti ai lettori di schermo.
 */

type SvgProps = { className?: string };

const CROCE =
  "M-12 -12L-12 -49L-38 -77L-17 -81L0 -102L17 -81L38 -77L12 -49L12 -12L49 -12L77 -38L81 -17L102 0L81 17L77 38L49 12L12 12L12 49L38 77L17 81L0 102L-17 81L-38 77L-12 49L-12 12L-49 12L-77 38L-81 17L-102 0L-81 -17L-77 -38L-49 -12Z";

export function CopticCross({ className = "h-4 w-4" }: SvgProps) {
  return (
    <svg viewBox="-104 -104 208 208" className={className} fill="currentColor" aria-hidden="true" focusable="false">
      <path d={CROCE} />
    </svg>
  );
}

export function Filetto({ className = "" }: SvgProps) {
  return (
    <div aria-hidden="true" className={`flex items-center gap-3 ${className}`}>
      <span className="h-px flex-1 bg-border" />
      <svg viewBox="0 0 34 8" className="h-2 w-[34px] fill-gilt" focusable="false">
        <path d="M5 1L8 4L5 7L2 4ZM17 0L21 4L17 8L13 4ZM29 1L32 4L29 7L26 4Z" />
      </svg>
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

export function Testata({ className = "" }: SvgProps) {
  return (
    <Image
      src="/ornamenti/testata.webp"
      alt=""
      width={560}
      height={80}
      unoptimized
      loading="eager"
      className={`mx-auto h-auto w-full max-w-[35rem] ${className}`}
    />
  );
}

/** Testata senza colombe, per le pagine di consultazione: al massimo 300px. */
export function TestataPiccola({ className = "" }: SvgProps) {
  return (
    <Image
      src="/ornamenti/testata-piccola.webp"
      alt=""
      width={300}
      height={71}
      unoptimized
      loading="eager"
      className={`h-auto w-[18.75rem] ${className}`}
    />
  );
}

export function Emblema({ id, className = "h-9 w-9 sm:h-[46px] sm:w-[46px]" }: SvgProps & { id: EmblemaId }) {
  return (
    <svg viewBox="0 0 100 100" className={`shrink-0 fill-tono ${className}`} aria-hidden="true" focusable="false">
      {EMBLEMI[id].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
