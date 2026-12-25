"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { CheckCircle2, Loader2 } from "lucide-react";
import SectionHeading from "@/components/ornament/SectionHeading";
import { ErroreModulo } from "@/components/moduli/Campo";
import { useAuth } from "@/components/auth/AuthContext";

const KNOWN_ERRORS = ["invalid_token", "email_changed", "rate_limit"];

/**
 * Conferma dell'email con un clic esplicito (non all'apertura della pagina):
 * i sistemi antispam aprono i link delle email in automatico e
 * consumerebbero il token prima dell'utente.
 */
export default function VerifyEmailPanel({ token }: { token: string }) {
  const t = useTranslations("verificaEmail");
  const { type, refresh } = useAuth();
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    token ? "idle" : "error"
  );
  const [error, setError] = useState(token ? "" : t("linkMancante"));

  async function confirm() {
    setStatus("loading");
    try {
      const res = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      if (res.ok) {
        setStatus("done");
        await refresh().catch(() => undefined);
        return;
      }
      const data = await res.json().catch(() => ({}));
      setError(
        KNOWN_ERRORS.includes(data.error) ? t(`errore_${data.error}`) : t("errore_generico")
      );
      setStatus("error");
    } catch {
      setError(t("errore_generico"));
      setStatus("error");
    }
  }

  const profilo = type === "user";
  const uscita = (
    <Link href={profilo ? "/profilo" : "/"} className={status === "done" ? "btn-primary" : "btn-secondary"}>
      {profilo ? t("vaiProfilo") : t("vaiHome")}
    </Link>
  );

  return (
    <>
      <SectionHeading as="h1" testata={false} title={status === "done" ? t("successoTitolo") : t("titolo")} />
      <div className="mt-6 max-w-lg space-y-4">
        {status === "done" ? (
          <>
            <p role="status" className="flex items-start gap-2 text-base text-success">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
              {t("successoTesto")}
            </p>
            {uscita}
          </>
        ) : status === "error" ? (
          <>
            <ErroreModulo>{error}</ErroreModulo>
            {uscita}
          </>
        ) : (
          <>
            <p className="text-base text-foreground">{t("intro")}</p>
            <button type="button" onClick={confirm} disabled={status === "loading"} className="btn-primary">
              {status === "loading" && <Loader2 className="h-5 w-5 animate-spin" aria-hidden />}
              {status === "loading" ? t("confermaInCorso") : t("conferma")}
            </button>
          </>
        )}
      </div>
    </>
  );
}
