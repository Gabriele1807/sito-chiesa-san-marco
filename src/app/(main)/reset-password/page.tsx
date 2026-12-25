"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { validatePasswordRules } from "@/lib/auth/password-rules";
import SectionHeading from "@/components/ornament/SectionHeading";
import Campo, { ErroreModulo, Regole } from "@/components/moduli/Campo";

function ResetPasswordForm() {
  const t = useTranslations("auth");
  const searchParams = useSearchParams();
  // Il token viene letto una sola volta e poi tolto dalla barra degli
  // indirizzi: non resta nella cronologia, nei segnalibri o negli screenshot.
  const [token] = useState(() => searchParams.get("token") ?? "");

  useEffect(() => {
    if (!token) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("token");
    window.history.replaceState(window.history.state, "", url.toString());
  }, [token]);

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [errori, setErrori] = useState<{ password?: string; confirm?: string }>({});

  const rules = validatePasswordRules(password);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (loading) return;
    if (!Object.values(rules).every(Boolean)) {
      setErrori({ password: t("resetPasswordRulesNotMet") });
      return;
    }
    if (password !== confirm) {
      setErrori({ confirm: t("resetPasswordMismatch") });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword: password }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        setError(
          res.status === 400 ? t("resetPasswordInvalidLink") : t("passwordResetGenericError")
        );
        return;
      }
      setSuccess(true);
    } catch {
      setError(t("passwordResetGenericError"));
    } finally {
      setLoading(false);
    }
  }

  if (!token) {
    return (
      <div className="space-y-4">
        <ErroreModulo>{t("resetPasswordInvalidLink")}</ErroreModulo>
        <Link href="/forgot-password" className="btn-primary max-sm:w-full">
          {t("resetPasswordRequestNewLink")}
        </Link>
      </div>
    );
  }

  if (success) {
    return (
      <div role="status" className="space-y-4">
        <p className="velo rounded-page px-4 py-3 text-base text-foreground">{t("resetPasswordSuccess")}</p>
        <Link href="/?login=1" className="btn-primary max-sm:w-full">
          {t("loginTitle")}
        </Link>
      </div>
    );
  }

  const ruleItems = [
    { ok: rules.length, testo: t("registerPasswordRuleLength") },
    { ok: rules.lowercase, testo: t("registerPasswordRuleLowercase") },
    { ok: rules.uppercase, testo: t("registerPasswordRuleUppercase") },
    { ok: rules.number, testo: t("registerPasswordRuleNumber") },
    { ok: rules.special, testo: t("registerPasswordRuleSpecial") },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Campo
        etichetta={t("resetPasswordNewLabel")}
        type="password"
        required
        autoComplete="new-password"
        dir="ltr"
        value={password}
        errore={errori.password}
        aiuto={<Regole voci={ruleItems} />}
        onChange={(e) => {
          setPassword(e.target.value);
          setErrori({});
        }}
      />
      <Campo
        etichetta={t("resetPasswordConfirmLabel")}
        type="password"
        required
        autoComplete="new-password"
        dir="ltr"
        value={confirm}
        errore={errori.confirm}
        onChange={(e) => {
          setConfirm(e.target.value);
          setErrori({});
        }}
      />
      {error && <ErroreModulo>{error}</ErroreModulo>}
      <button type="submit" disabled={loading} className="btn-primary max-sm:w-full">
        {loading ? t("resetPasswordSubmitting") : t("resetPasswordSubmit")}
      </button>
    </form>
  );
}

function ResetPasswordFallback() {
  const t = useTranslations("auth");
  return <p className="text-base text-muted">{t("resetPasswordLoading")}</p>;
}

export default function ResetPasswordPage() {
  const t = useTranslations("auth");
  return (
    <>
      <SectionHeading as="h1" testata={false} title={t("resetPasswordTitle")} />
      <div className="mt-6 max-w-lg">
        <Suspense fallback={<ResetPasswordFallback />}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </>
  );
}
