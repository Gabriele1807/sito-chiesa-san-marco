/**
 * Preferenza "dock compatto", letta prima che React disegni la pagina.
 *
 * Lo script inline (incluso nel layout radice) copia il valore salvato in
 * `html[data-dock="compact"]`: larghezza del dock, padding del contenuto ed
 * etichette dipendono solo da quell'attributo (vedi globals.css), quindi il
 * primo paint è già quello giusto e non c'è nessun salto all'idratazione.
 * File separato (non "use client") perché il layout server deve importarne
 * il valore.
 */
export const DOCK_COMPACT_KEY = "dock_compact";

export const DOCK_COMPACT_SCRIPT = `try{if(localStorage.getItem(${JSON.stringify(
  DOCK_COMPACT_KEY
)})==="true")document.documentElement.dataset.dock="compact"}catch(e){}`;
