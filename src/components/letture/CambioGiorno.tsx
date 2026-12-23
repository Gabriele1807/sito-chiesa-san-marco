"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { isoKeyOfJdn } from "@/lib/calendario/jdn";
import { localJdn } from "@/lib/calendario/tz";

const MINUTO = 60_000;
/** Dopo un'ora lontano dalla pagina nessuno sta più leggendo: si può sostituire. */
const ASSENZA = 60 * MINUTO;
const RIPROVA = 15 * MINUTO;

/**
 * La pagina «di oggi» rimasta aperta passa alle letture nuove da sola solo se
 * viene riaperta dopo un'ora o più. Se a mezzanotte qualcuno sta leggendo (le
 * ore della Settimana Santa si pregano di notte) il testo resta dov'è e compare
 * un avviso. Il giorno lo conferma il server: l'orologio del telefono può essere
 * sbagliato e senza rete la pagina aperta non va persa. Con la data nell'indirizzo
 * (`fisso`) il giorno è stato scelto: c'è l'avviso, ma la pagina non cambia da sola.
 */
export default function CambioGiorno({
  iso,
  timeZone,
  fisso,
}: {
  iso: string;
  timeZone: string;
  fisso: boolean;
}) {
  const t = useTranslations("letture");
  const router = useRouter();
  const [nuovo, setNuovo] = useState<{ da: string } | null>(null);

  useEffect(() => {
    let nascostaDa = 0;
    let ultimaProva = -Infinity;
    let attivo = true;
    const giornoDi = (ms: number) => isoKeyOfJdn(localJdn(ms, timeZone));

    const controlla = async (assente: boolean) => {
      if (giornoDi(Date.now()) === iso) return;
      if (!assente && Date.now() - ultimaProva < RIPROVA) return;
      ultimaProva = Date.now();
      try {
        const res = await fetch(`/api/letture?data=${iso}`, { method: "HEAD", cache: "no-store" });
        const ora = Date.parse(res.headers.get("date") ?? "");
        if (!attivo || !res.ok || Number.isNaN(ora) || giornoDi(ora) === iso) return;
        if (assente && !fisso) router.refresh();
        else setNuovo({ da: iso });
      } catch {
        // senza rete resta la pagina aperta
      }
    };

    const visibilita = () => {
      if (document.visibilityState === "hidden") nascostaDa = Date.now();
      else void controlla(nascostaDa > 0 && Date.now() - nascostaDa >= ASSENZA);
    };
    document.addEventListener("visibilitychange", visibilita);
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void controlla(false);
    }, MINUTO);
    return () => {
      attivo = false;
      document.removeEventListener("visibilitychange", visibilita);
      clearInterval(timer);
    };
  }, [iso, timeZone, fisso, router]);

  return (
    <div role="status">
      {nuovo?.da === iso && (
        <p className="text-foreground/80 flex flex-wrap items-center gap-x-3 pt-3">
          {t("nuovoGiorno")}
          <button
            type="button"
            className="btn-link inline-flex min-h-11 items-center"
            onClick={() => (fisso ? router.push("/letture") : router.refresh())}
          >
            {t("nuovoGiornoVai")}
          </button>
        </p>
      )}
    </div>
  );
}
