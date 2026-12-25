"use client";

import { separatore } from "@/lib/cifre";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Cookie, X } from "lucide-react";
import { onOpenConsentPreferences, saveConsent, useConsent } from "@/lib/consent";

/**
 * Banner di consenso ai contenuti di terze parti.
 *
 * - Accetta e Rifiuta hanno lo stesso peso visivo (requisito del Garante).
 * - Nessuna casella pre-selezionata; chiudere con la X equivale a rifiutare.
 * - Si riapre dal link «Gestisci cookie» nel footer.
 */
export default function CookieBanner() {
  const t = useTranslations("cookieBanner");
  const locale = useLocale();
  const pathname = usePathname();
  const consent = useConsent();

  const [reopened, setReopened] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [thirdParty, setThirdParty] = useState(false);

  useEffect(
    () =>
      onOpenConsentPreferences(() => {
        setThirdParty(consent.thirdParty);
        setShowDetails(true);
        setReopened(true);
      }),
    [consent.thirdParty]
  );

  // L'area admin usa solo cookie tecnici: niente banner.
  if (pathname?.startsWith("/admin")) return null;
  if (consent.status === "unknown") return null;
  if (consent.status === "decided" && !reopened) return null;

  const decide = (value: boolean) => {
    saveConsent({ thirdParty: value });
    setReopened(false);
    setShowDetails(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-banner-title"
      dir={locale === "ar" ? "rtl" : "ltr"}
      className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-[100] mx-auto max-w-3xl rounded-command border border-control bg-background max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain p-4 text-foreground sm:bottom-5 sm:p-5"
    >
      <div className="flex items-start gap-3">
        <Cookie className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden />
        <div className="min-w-0 flex-1">
          <h2 id="cookie-banner-title" className="font-display text-voce">
            {t("title")}
          </h2>
          <p className="mt-1 text-base text-foreground">
            {t("text")}{" "}
            <Link href="/cookie-policy" className="text-link underline underline-offset-2">
              {t("policyLink")}
            </Link>
            {separatore(locale)}
            <Link href="/privacy" className="text-link underline underline-offset-2">
              {t("privacyLink")}
            </Link>
          </p>
        </div>
        <button
          type="button"
          onClick={() => decide(false)}
          aria-label={t("close")}
          className="-me-2 -mt-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-command text-foreground hover:bg-surface-alt"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>

      {showDetails && (
        <div className="mt-4 space-y-3 border-t border-border pt-4 text-base">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-semibold">{t("necessaryTitle")}</p>
              <p className="text-muted">{t("necessaryDesc")}</p>
            </div>
            <input
              type="checkbox"
              checked
              disabled
              aria-label={t("necessaryTitle")}
              className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-accent)]"
            />
          </div>
          <div className="flex items-start justify-between gap-4">
            <label htmlFor="consent-third-party" className="cursor-pointer">
              <span className="block font-semibold">{t("thirdPartyTitle")}</span>
              <span className="text-muted">{t("thirdPartyDesc")}</span>
            </label>
            <input
              id="consent-third-party"
              type="checkbox"
              checked={thirdParty}
              onChange={(e) => setThirdParty(e.target.checked)}
              className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-accent)]"
            />
          </div>
        </div>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <button type="button" onClick={() => decide(false)} className="btn-secondary">
          {t("reject")}
        </button>
        {showDetails ? (
          <button type="button" onClick={() => decide(thirdParty)} className="btn-secondary max-sm:order-last max-sm:col-span-2">
            {t("save")}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setThirdParty(consent.thirdParty);
              setShowDetails(true);
            }}
            className="btn-secondary max-sm:order-last max-sm:col-span-2"
          >
            {t("customize")}
          </button>
        )}
        <button type="button" onClick={() => decide(true)} className="btn-secondary">
          {t("accept")}
        </button>
      </div>
    </div>
  );
}
