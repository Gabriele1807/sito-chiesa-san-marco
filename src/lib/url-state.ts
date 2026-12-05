/**
 * Piccoli helper puri per aggiornare l'indirizzo della pagina senza
 * perdere il resto (parametri e frammento). Restituiscono sempre un
 * indirizzo relativo ("/percorso?x=1#id"), adatto a `history.replaceState`.
 */

function relative(url: URL): string {
  return `${url.pathname}${url.search}${url.hash}`;
}

/** Imposta (o, con `null`, toglie) un parametro di ricerca. */
export function withSearchParam(href: string, key: string, value: string | null): string {
  const url = new URL(href);
  if (value === null) url.searchParams.delete(key);
  else url.searchParams.set(key, value);
  return relative(url);
}

/** Imposta (o, con `null`, toglie) il frammento, senza il "#". */
export function withHash(href: string, hash: string | null): string {
  const url = new URL(href);
  url.hash = hash ?? "";
  return relative(url);
}
