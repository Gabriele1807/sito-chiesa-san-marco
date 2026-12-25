"use client";

import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { WifiOff } from "lucide-react";

function ascoltaRete(avvisa: () => void) {
  window.addEventListener("online", avvisa);
  window.addEventListener("offline", avvisa);
  return () => {
    window.removeEventListener("online", avvisa);
    window.removeEventListener("offline", avvisa);
  };
}

/**
 * Senza rete si vede una copia salvata: orari e avvisi possono essere cambiati.
 * Sta in cima alla pagina, non sopra: un riquadro fisso copriva il titolo.
 */
export default function AvvisoOffline() {
  const t = useTranslations("pwa");
  const offline = useSyncExternalStore(
    ascoltaRete,
    () => !navigator.onLine,
    () => false
  );
  if (!offline) return null;
  return (
    <p
      role="status"
      className="border-control bg-surface text-foreground mt-3 flex items-center gap-3 rounded-command border px-4 py-2 text-base"
    >
      <WifiOff className="text-accent h-5 w-5 shrink-0" aria-hidden />
      {t("offline")}
    </p>
  );
}
