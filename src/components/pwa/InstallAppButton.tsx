"use client";

import Finestra from "@/components/Finestra";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Smartphone } from "lucide-react";
import { canOfferInstall, promptInstall, useInstallState } from "./install-store";
import IosInstallSteps from "./IosInstallSteps";

/**
 * Link "Installa l'app" sempre raggiungibile (footer), anche dopo aver
 * chiuso l'invito automatico. Non compare se il browser non permette
 * l'installazione o se l'app è già aperta come installata.
 */
export default function InstallAppButton({ className }: { className?: string }) {
  const t = useTranslations("pwa");
  const install = useInstallState();
  const [showIos, setShowIos] = useState(false);

  if (!canOfferInstall(install)) return null;

  const isIos = install.platform === "ios-safari" || install.platform === "ios-other";

  return (
    <>
      <button
        type="button"
        onClick={() => (isIos ? setShowIos(true) : promptInstall())}
        className={
          className ?? "hover:text-accent inline-flex items-center gap-1.5 transition-colors"
        }
      >
        <Smartphone className="h-4 w-4" aria-hidden />
        {t("installButton")}
      </button>
      {showIos && (
        <Finestra titolo={t("iosTitle")} onChiudi={() => setShowIos(false)} chiudiFuori larghezza="max-w-md">
          <IosInstallSteps notSafari={install.platform === "ios-other"} />
        </Finestra>
      )}
    </>
  );
}
