"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { RefreshCw, WifiOff } from "lucide-react";
import { initInstallStore, useInstallState } from "./install-store";
import InstallPrompt from "./InstallPrompt";
import NotificationPrompt from "./NotificationPrompt";

/**
 * Registra il service worker (/sw.js), segnala gli aggiornamenti e mostra
 * l'invito all'installazione. Montato una volta nel layout radice.
 *
 * In sviluppo il service worker è disattivato (la cache confonderebbe
 * l'hot reload) salvo NEXT_PUBLIC_ENABLE_SW_IN_DEV=1; se ne era rimasto uno
 * registrato viene rimosso.
 */
const SW_ENABLED =
  process.env.NODE_ENV === "production" || process.env.NEXT_PUBLIC_ENABLE_SW_IN_DEV === "1";
const UPDATE_CHECK_INTERVAL_MS = 60 * 60 * 1000;

function ascoltaRete(avvisa: () => void) {
  window.addEventListener("online", avvisa);
  window.addEventListener("offline", avvisa);
  return () => {
    window.removeEventListener("online", avvisa);
    window.removeEventListener("offline", avvisa);
  };
}

export default function PwaManager() {
  const t = useTranslations("pwa");
  const pathname = usePathname();
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);
  // Ricarica solo dopo che l'utente ha scelto "Aggiorna". Alla prima
  // installazione il service worker prende il controllo della pagina
  // (clients.claim) e scatena lo stesso evento: ricaricare lì farebbe
  // perdere a chi sta compilando un modulo quello che ha scritto.
  const updateRequested = useRef(false);
  const reloading = useRef(false);

  useEffect(() => {
    initInstallStore();
  }, []);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    if (!SW_ENABLED) {
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) => regs.forEach((reg) => reg.unregister()));
      return;
    }

    let registration: ServiceWorkerRegistration | undefined;
    let interval: ReturnType<typeof setInterval> | undefined;

    const trackInstalling = (worker: ServiceWorker | null) => {
      if (!worker) return;
      worker.addEventListener("statechange", () => {
        // "installed" con un controller già attivo = aggiornamento pronto;
        // senza controller è la prima installazione, nulla da segnalare.
        if (worker.state === "installed" && navigator.serviceWorker.controller) {
          setWaitingWorker(worker);
        }
      });
    };

    const checkForUpdate = () => {
      if (document.visibilityState === "visible") registration?.update().catch(() => undefined);
    };

    const onControllerChange = () => {
      if (!updateRequested.current || reloading.current) return;
      reloading.current = true;
      window.location.reload();
    };

    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .then((reg) => {
        registration = reg;
        if (reg.waiting && navigator.serviceWorker.controller) setWaitingWorker(reg.waiting);
        trackInstalling(reg.installing);
        reg.addEventListener("updatefound", () => trackInstalling(reg.installing));
        interval = setInterval(checkForUpdate, UPDATE_CHECK_INTERVAL_MS);
      })
      .catch((err) => console.error("[pwa] registrazione service worker fallita", err));

    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);
    document.addEventListener("visibilitychange", checkForUpdate);

    return () => {
      if (interval) clearInterval(interval);
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
      document.removeEventListener("visibilitychange", checkForUpdate);
    };
  }, []);

  // App installata: si tiene una copia della pagina aperta, una volta per sessione.
  const { standalone } = useInstallState();
  const savedPages = useRef(new Set<string>());
  useEffect(() => {
    if (!SW_ENABLED || !standalone || !pathname || savedPages.current.has(pathname)) return;
    const worker = navigator.serviceWorker?.controller;
    if (!worker) return;
    savedPages.current.add(pathname);
    worker.postMessage({ type: "SAVE_PAGE", url: window.location.href });
  }, [pathname, standalone]);

  const offline = useSyncExternalStore(
    ascoltaRete,
    () => !navigator.onLine,
    () => false
  );

  const isAdmin = pathname?.startsWith("/admin");

  return (
    <>
      {/* Senza rete si vede una copia salvata: orari e avvisi possono essere cambiati. */}
      {offline && (
        <p
          role="status"
          className="border-control bg-background text-foreground fixed inset-x-3 top-[4.25rem] z-[79] mx-auto flex max-w-md items-center gap-3 rounded-command border px-4 py-3 text-base"
        >
          <WifiOff className="text-accent h-5 w-5 shrink-0" aria-hidden />
          {t("offline")}
        </p>
      )}
      {waitingWorker && (
        <div
          role="status"
          className="border-control bg-background fixed inset-x-3 top-[4.25rem] z-[80] mx-auto flex max-w-md items-center gap-3 rounded-command border px-4 py-3 text-base"
        >
          <RefreshCw className="text-accent h-4 w-4 shrink-0" aria-hidden />
          <span className="text-foreground flex-1">{t("updateAvailable")}</span>
          <button
            type="button"
            onClick={() => {
              updateRequested.current = true;
              waitingWorker.postMessage({ type: "SKIP_WAITING" });
            }}
            className="btn-primary"
          >
            {t("updateNow")}
          </button>
        </div>
      )}
      {!isAdmin && (
        <>
          <InstallPrompt />
          <NotificationPrompt />
        </>
      )}
    </>
  );
}
