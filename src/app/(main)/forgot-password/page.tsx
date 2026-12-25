"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import SectionHeading from "@/components/ornament/SectionHeading";
import Campo, { ErroreModulo } from "@/components/moduli/Campo";

export default function ForgotPasswordPage() {
  const t = useTranslations("auth");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [erroreEmail, setErroreEmail] = useState<string>();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErroreEmail(t("forgotPasswordInvalidEmail"));
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.status === 400) {
        setErroreEmail(t("forgotPasswordInvalidEmail"));
        return;
      }
      if (!res.ok) {
        setError(t("passwordResetGenericError"));
        return;
      }
      setSubmitted(true);
    } catch {
      setError(t("passwordResetGenericError"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <SectionHeading as="h1" testata={false} title={t("loginForgotPassword")} />
      <div className="mt-6 max-w-lg">
        {submitted ? (
          <p role="status" className="velo rounded-page px-4 py-3 text-base text-foreground">
            {t("forgotPasswordSent")}
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <p className="text-base text-foreground">{t("forgotPasswordIntro")}</p>
            <Campo
              etichetta={t("forgotPasswordEmailLabel")}
              type="email"
              required
              autoComplete="email"
              dir="ltr"
              value={email}
              errore={erroreEmail}
              onChange={(e) => {
                setEmail(e.target.value);
                setErroreEmail(undefined);
              }}
            />
            {error && <ErroreModulo>{error}</ErroreModulo>}
            <button type="submit" disabled={loading} className="btn-primary max-sm:w-full">
              {loading ? t("forgotPasswordSubmitting") : t("forgotPasswordSubmit")}
            </button>
          </form>
        )}
        <Link href="/?login=1" className="btn-link mt-4 min-h-11">
          {t("passwordResetBackToLogin")}
        </Link>
      </div>
    </>
  );
}
