/** Dimensione del testo scelta dal lettore, ricordata sul dispositivo. */

export const CORPI = ["1.0625rem", "1.1875rem", "1.3125rem", "1.5rem", "1.75rem", "2.125rem"] as const;
export const CORPO_PREDEFINITO = 1;
const CHIAVE = "letture:corpo";

/**
 * Script inline del layout radice (come DOCK_COMPACT_SCRIPT): la dimensione vale già
 * al primo disegno, così il testo non salta e i collegamenti `#` arrivano a segno.
 */
export const CORPO_SCRIPT = `try{var c=${JSON.stringify(CORPI)}[localStorage.getItem(${JSON.stringify(
  CHIAVE
)})];if(c)document.documentElement.style.setProperty("--letture-corpo",c)}catch(e){}`;

/** Ultima scelta di questa visita: vale anche se il browser non lascia salvare. */
let scelto: number | null = null;

const ascoltatori = new Set<() => void>();

export function leggiCorpo(): number {
  if (scelto !== null) return scelto;
  try {
    const n = Number(localStorage.getItem(CHIAVE) ?? CORPO_PREDEFINITO);
    return Number.isInteger(n) && n >= 0 && n < CORPI.length ? n : CORPO_PREDEFINITO;
  } catch {
    return CORPO_PREDEFINITO; // memoria del browser bloccata
  }
}

export function salvaCorpo(n: number) {
  scelto = n;
  try {
    localStorage.setItem(CHIAVE, String(n));
  } catch {
    // resta valido per questa visita
  }
  applicaCorpo(n);
  ascoltatori.forEach((f) => f());
}

export function applicaCorpo(n: number) {
  document.documentElement.style.setProperty("--letture-corpo", CORPI[n]);
}

export function ascoltaCorpo(f: () => void) {
  ascoltatori.add(f);
  return () => void ascoltatori.delete(f);
}
