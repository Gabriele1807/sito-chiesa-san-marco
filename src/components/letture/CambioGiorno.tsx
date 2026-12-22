"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { isoKeyOfJdn } from "@/lib/calendario/jdn";
import { localJdn } from "@/lib/calendario/tz";

/**
 * La pagina «di oggi» lasciata aperta (o l'app riaperta il giorno dopo) deve
 * passare da sola alle letture nuove: si controlla quando torna in primo
 * piano e una volta al minuto.
 */
export default function CambioGiorno({ iso, timeZone }: { iso: string; timeZone: string }) {
  const router = useRouter();
  useEffect(() => {
    const controlla = () => {
      if (document.visibilityState !== "visible") return;
      if (isoKeyOfJdn(localJdn(Date.now(), timeZone)) !== iso) router.refresh();
    };
    document.addEventListener("visibilitychange", controlla);
    const timer = setInterval(controlla, 60_000);
    return () => {
      document.removeEventListener("visibilitychange", controlla);
      clearInterval(timer);
    };
  }, [iso, timeZone, router]);
  return null;
}
