"use client";

import { useEffect, useState, useCallback } from "react";
import { useLocale, useTranslations } from "next-intl";
import SectionHeading from "@/components/ornament/SectionHeading";
import { Errore } from "@/components/moduli/Campo";
import { formattaDataEvento } from "@/lib/events/date";
import { GoogleIcon, FacebookIcon } from "@/components/auth/ProviderIcons";

type Provider = "google" | "facebook";

interface Status {
  hasPassword: boolean;
  identities: { provider: Provider; linkedAt: string; providerEmail?: string }[];
}

const PROVIDERS: { id: Provider; label: string; Icon: typeof GoogleIcon }[] = [
  { id: "google", label: "Google", Icon: GoogleIcon },
  { id: "facebook", label: "Facebook", Icon: FacebookIcon },
];

export default function LinkedAccountsSection({
  onStatusChange,
}: {
  /** Chiamato dopo ogni caricamento riuscito, con true se almeno un
   * provider è collegato — permette al genitore (es. il banner di invito
   * nella pagina profilo) di riflettere lo stato senza una fetch duplicata. */
  onStatusChange?: (hasLinkedProvider: boolean) => void;
}) {
  const t = useTranslations("profilo");
  const locale = useLocale();
  const [status, setStatus] = useState<Status | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<Provider | null>(null);
  const [confirmingUnlink, setConfirmingUnlink] = useState<Provider | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/oauth/status");
      const data = await res.json();
      if (data.success) {
        setStatus(data);
        onStatusChange?.(data.identities.length > 0);
      }
    } catch {
      // silenzioso: la sezione mostra semplicemente "non disponibile"
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function handleConnect(provider: Provider) {
    setActionLoading(provider);
    window.location.href = `/api/auth/oauth/${provider}/start?intent=link&returnTo=/profilo`;
  }

  async function handleUnlink(provider: Provider) {
    setActionLoading(provider);
    setError("");
    try {
      const res = await fetch("/api/auth/oauth/unlink", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider }),
      });
      const data = await res.json();
      if (data.success) {
        await load();
      } else {
        // 400: è rimasto un solo modo di entrare, il server non lo toglie.
        setError(t(res.status === 400 ? "linkedAccountsLastMethod" : "linkedAccountsError"));
      }
    } catch {
      setError(t("linkedAccountsError"));
    } finally {
      setActionLoading(null);
      setConfirmingUnlink(null);
    }
  }

  const totalMethods = (status?.hasPassword ? 1 : 0) + (status?.identities.length ?? 0);

  return (
    <section
      id="accessi-collegati"
      aria-labelledby="accessi-collegati-titolo"
      className="scroll-mt-[calc(var(--topbar-height)+16px)]"
    >
      <SectionHeading
        id="accessi-collegati-titolo"
        title={t("linkedAccountsTitle")}
        description={t("linkedAccountsSubtitle")}
      />
      {error && <Errore>{error}</Errore>}

      <ul className="divide-y divide-border border-b border-border">
        {PROVIDERS.map(({ id, label, Icon }) => {
          const identity = status?.identities.find((i) => i.provider === id);
          const isLast = Boolean(identity) && totalMethods <= 1;
          const occupato = loading || actionLoading !== null;

          return (
            <li key={id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <Icon className="h-6 w-6 shrink-0" />
                <div className="min-w-0 text-base">
                  <p className="text-foreground">{label}</p>
                  {/* Lo spazio dello stato è già occupato mentre si carica. */}
                  <p className={identity ? "text-success" : "text-muted"}>
                    {loading
                      ? t("caricamento")
                      : identity
                        ? t("linkedAccountsLinkedOn", {
                            date: formattaDataEvento(identity.linkedAt, locale, {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            }),
                          })
                        : t("linkedAccountsNotConnected")}
                  </p>
                </div>
              </div>

              {identity && confirmingUnlink === id ? (
                <div className="flex w-full flex-wrap items-center gap-2">
                  <p className="w-full text-base text-foreground">{t("linkedAccountsConfirmUnlink")}</p>
                  <button type="button" onClick={() => handleUnlink(id)} disabled={occupato} className="btn-secondary text-danger">
                    {t("linkedAccountsDisconnect")}
                  </button>
                  <button type="button" onClick={() => setConfirmingUnlink(null)} className="btn-link min-h-11 px-2">
                    {t("annulla")}
                  </button>
                </div>
              ) : identity ? (
                <button
                  type="button"
                  onClick={() => (isLast ? setError(t("linkedAccountsLastMethod")) : setConfirmingUnlink(id))}
                  disabled={occupato}
                  className="btn-secondary"
                >
                  {t("linkedAccountsDisconnect")}
                  <span className="sr-only"> {label}</span>
                </button>
              ) : (
                <button type="button" onClick={() => handleConnect(id)} disabled={occupato} className="btn-secondary">
                  {t("linkedAccountsConnect")}
                  <span className="sr-only"> {label}</span>
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
