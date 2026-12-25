"use client";

import { Errore } from "@/components/moduli/Campo";
import { useCallback, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Bell, BellOff, BellRing, Loader2 } from "lucide-react";
import { useInstallState } from "./install-store";
import IosInstallSteps from "./IosInstallSteps";
import {
  PushSaveError,
  VAPID_PUBLIC_KEY,
  subscribeToPush,
  unsubscribeFromPush,
} from "./push-client";

type Status = "checking" | "unsupported" | "ios-install" | "denied" | "off" | "on";

/**
 * Attiva/disattiva le notifiche degli avvisi su questo dispositivo.
 * Non compare se le chiavi VAPID non sono configurate.
 */
export default function PushToggle() {
  const t = useTranslations("pwa");
  const locale = useLocale();
  const install = useInstallState();
  const [status, setStatus] = useState<Status>("checking");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    if (
      !("serviceWorker" in navigator) ||
      !("PushManager" in window) ||
      !("Notification" in window)
    ) {
      // iOS < 16.4 o Safari non installato: su iPhone la risposta giusta è "installa l'app".
      setStatus(
        install.platform === "ios-safari" || install.platform === "ios-other"
          ? "ios-install"
          : "unsupported"
      );
      return;
    }
    if (Notification.permission === "denied") {
      setStatus("denied");
      return;
    }
    const registration = await navigator.serviceWorker.getRegistration();
    if (!registration) {
      setStatus("unsupported");
      return;
    }
    const subscription = await registration.pushManager.getSubscription();
    setStatus(subscription && Notification.permission === "granted" ? "on" : "off");
  }, [install.platform]);

  useEffect(() => {
    if (!VAPID_PUBLIC_KEY) return;
    refresh().catch(() => setStatus("unsupported"));
  }, [refresh]);

  if (!VAPID_PUBLIC_KEY || status === "checking") return null;

  async function enable() {
    setBusy(true);
    setError("");
    try {
      const permission = await subscribeToPush(locale);
      setStatus(permission === "granted" ? "on" : permission === "denied" ? "denied" : "off");
    } catch (err) {
      setError(
        err instanceof PushSaveError && err.code === "not_configured"
          ? t("pushNotConfigured")
          : t("pushError")
      );
      await refresh().catch(() => undefined);
    } finally {
      setBusy(false);
    }
  }

  async function disable() {
    setBusy(true);
    setError("");
    try {
      await unsubscribeFromPush();
      setStatus("off");
    } catch {
      setError(t("pushError"));
    } finally {
      setBusy(false);
    }
  }

  const Icon =
    status === "on" ? BellRing : status === "denied" || status === "unsupported" ? BellOff : Bell;

  return (
    <section aria-labelledby="push-toggle-title" className="velo rounded-page p-4 sm:p-5">
      <div className="space-y-2 text-base">
        <h2 id="push-toggle-title" className="section-title flex items-start gap-3">
          <Icon className="mt-1 h-5 w-5 shrink-0" aria-hidden />
          {t("pushTitle")}
        </h2>

        {status === "unsupported" && <p className="text-foreground">{t("pushUnsupported")}</p>}
        {status === "denied" && <p className="text-foreground">{t("pushDenied")}</p>}
        {status === "ios-install" && (
          <>
            <p className="text-foreground">{t("pushIosInstall")}</p>
            <IosInstallSteps notSafari={install.platform === "ios-other"} />
          </>
        )}
        {(status === "off" || status === "on") && (
          <>
            <p className="text-foreground">{status === "on" ? t("pushEnabled") : t("pushBody")}</p>
            <button
              type="button"
              onClick={status === "on" ? disable : enable}
              disabled={busy}
              className="btn-secondary"
            >
              {busy && <Loader2 className="h-5 w-5 animate-spin" aria-hidden />}
              {status === "on" ? t("pushDisable") : t("pushEnable")}
            </button>
          </>
        )}
        {error && <Errore>{error}</Errore>}
      </div>
    </section>
  );
}
