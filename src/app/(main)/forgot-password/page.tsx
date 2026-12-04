"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import SectionHeading from "@/components/ornament/SectionHeading";

export default function ForgotPasswordPage() {
  const t = useTranslations("auth");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.status === 400) {
        setError(t("forgotPasswordInvalidEmail"));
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
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col justify-center px-4 py-16">
      <SectionHeading as="h1" title={t("loginForgotPassword")} rubric={t("passwordResetEyebrow")} className="mb-6" />

      {submitted ? (
        <div
          role="status"
          className="border-border bg-surface text-foreground/80 rounded-[2px] border p-4 text-sm"
        >
          {t("forgotPasswordSent")}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-foreground/70 text-[0.9375rem] leading-relaxed">{t("forgotPasswordIntro")}</p>
          <div>
            <label htmlFor="email" className="text-foreground/75 mb-1.5 block text-sm font-medium">
              {t("forgotPasswordEmailLabel")}
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
            />
          </div>
          {error && (
            <p role="alert" className="badge-danger">
              {error}
            </p>
          )}
          <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
            {loading ? t("forgotPasswordSubmitting") : t("forgotPasswordSubmit")}
          </button>
        </form>
      )}

      <Link
        href="/?login=1"
        className="text-accent decoration-accent/30 hover:decoration-accent mt-6 text-center text-[0.9375rem] underline underline-offset-4"
      >
        {t("passwordResetBackToLogin")}
      </Link>
    </div>
  );
}
