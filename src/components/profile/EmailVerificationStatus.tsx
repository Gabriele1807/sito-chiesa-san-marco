"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { BadgeCheck, MailWarning, Loader2 } from "lucide-react";

/** Stato di verifica dell'email nel profilo, con reinvio del link. */
export default function EmailVerificationStatus({ verified }: { verified: boolean }) {
  const t = useTranslations("profilo");
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  if (verified) {
    return (
      <span className="flex items-center gap-1.5 text-success">
        <BadgeCheck className="h-4 w-4 shrink-0" aria-hidden />
        {t("emailVerificata")}
      </span>
    );
  }

  async function resend() {
    setSending(true);
    setMessage(null);
    try {
      const res = await fetch("/api/auth/verify-email/resend", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setMessage({ ok: true, text: t("verificaInviata") });
      } else if (data.error === "too_soon" && typeof data.retryAfter === "number") {
        setMessage({ ok: false, text: t("verificaAttendi", { seconds: data.retryAfter }) });
      } else {
        setMessage({ ok: false, text: t("verificaErrore") });
      }
    } catch {
      setMessage({ ok: false, text: t("verificaErrore") });
    } finally {
      setSending(false);
    }
  }

  return (
    <div>
      <p className="flex items-center gap-1.5 text-warning">
        <MailWarning className="h-4 w-4 shrink-0" aria-hidden />
        {t("emailNonVerificata")}
      </p>
      <p className="text-muted">{t("emailNonVerificataTesto")}</p>
      <button type="button" onClick={resend} disabled={sending} className="btn-link min-h-11">
        {sending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {t("inviaVerifica")}
      </button>
      {message && (
        <p role="status" className={message.ok ? "text-success" : "text-danger"}>
          {message.text}
        </p>
      )}
    </div>
  );
}
