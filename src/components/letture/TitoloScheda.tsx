"use client";

import { useLayoutEffect } from "react";

/**
 * Cambiando giorno Next può lasciare nella scheda il titolo di un'altra data,
 * presa da un precaricamento di `/letture`. Qui si tiene quello del giorno
 * mostrato, conservando la parte dopo il trattino (il nome della chiesa).
 */
export default function TitoloScheda({ titolo }: { titolo: string }) {
  useLayoutEffect(() => {
    const applica = () => {
      const i = document.title.indexOf(" – ");
      const giusto = titolo + (i < 0 ? "" : document.title.slice(i));
      if (document.title !== giusto) document.title = giusto;
    };
    applica();
    const osserva = new MutationObserver(applica);
    osserva.observe(document.head, { subtree: true, childList: true, characterData: true });
    return () => osserva.disconnect();
  }, [titolo]);
  return null;
}
