"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { eLettura, tonoDaPercorso } from "@/lib/sezioni";

/**
 * Il fondo di ogni pagina, con il colore della sezione e l'unico margine
 * laterale del sito.
 *
 * - Consultazione (orari, calendario, eventi, elenchi): foglio liscio da bordo
 *   a bordo. Il titolo sta nella fascia di SectionHeading.
 * - Lettura (letture, preghiere, testi): resta il tavolo con la trama e la
 *   pagina ci mette sopra il suo foglio.
 */
export default function Pagina({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div
      data-tono={tonoDaPercorso(pathname)}
      className={`flex flex-1 flex-col pb-12 sm:pb-16 ${eLettura(pathname) ? "pagina-lettura" : "pagina"}`}
    >
      {children}
    </div>
  );
}
