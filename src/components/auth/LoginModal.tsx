"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { cifre } from "@/lib/cifre";
import { useAuth } from "./AuthContext";
import Provider from "./Provider";
import Finestra from "@/components/Finestra";
import Campo, { ErroreModulo } from "@/components/moduli/Campo";
import { OAUTH_ERROR_KEYS } from "@/lib/oauth/error-messages";

export default function LoginModal() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const { showLoginModal, setShowLoginModal, setShowRegisterModal, setIsExplicitGuest, refresh } = useAuth();
  const pathname = usePathname();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<"google" | "facebook" | null>(null);
  // Errore OAuth arrivato col redirect: sopravvive al reset del form che
  // scatta proprio quando il modale viene aperto per mostrarlo.
  const pendingOauthErrorRef = useRef("");

  function startOAuth(provider: "google" | "facebook") {
    setOauthLoading(provider);
    const returnTo = encodeURIComponent(pathname || "/");
    window.location.href = `/api/auth/oauth/${provider}/start?intent=login&returnTo=${returnTo}`;
  }

  const errorMap: Record<string, string> = {
    "Credenziali non valide": t("loginErrorInvalid"),
    "Credenziali obbligatorie": t("loginErrorRequired"),
    "Troppi tentativi. Riprova tra 15 minuti.": t("loginErrorRateLimit"),
    "Errore del server": t("loginErrorServer"),
    "Account admin disattivato. Contatta il superadmin.": t("loginErrorAdminDisabled"),
    "Account disattivato.": t("loginErrorUserDisabled"),
  };

  function formatError(errorText?: string, remaining?: number) {
    const base = errorText && errorMap[errorText] ? errorMap[errorText] : t("loginErrorGeneric");
    if (remaining !== undefined && remaining > 0) {
      return `${base} ${t("loginAttemptsRemaining", { count: cifre(remaining, locale) })}`;
    }
    return base;
  }

  // Reset form quando si apre
  useEffect(() => {
    if (showLoginModal) {
      setIdentifier("");
      setPassword("");
      setRememberMe(false);
      setError(pendingOauthErrorRef.current);
      pendingOauthErrorRef.current = "";
      setLoading(false);
      setOauthLoading(null);
    }
  }, [showLoginModal]);

  // Apre il login quando richiesto da un link (?login=1), es. dopo il reset
  // password. Dipende da pathname: il modale vive nel layout radice e non si
  // rimonta con la navigazione client-side, quindi un effetto solo-al-mount
  // non vedrebbe il parametro arrivando da un'altra pagina del sito.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("login") !== "1") return;
    setShowLoginModal(true);
    url.searchParams.delete("login");
    window.history.replaceState(window.history.state, "", url.toString());
  }, [pathname, setShowLoginModal]);

  // Mostra errori OAuth provenienti dal redirect (?oauthError=<code>)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const code = params.get("oauthError");
    if (!code) return;
    if (pathname === "/profilo") return;
    const key = OAUTH_ERROR_KEYS[code] ?? "oauthErrorGeneric";
    pendingOauthErrorRef.current = t(key);
    setError(t(key));
    setShowLoginModal(true);
    const url = new URL(window.location.href);
    url.searchParams.delete("oauthError");
    window.history.replaceState({}, "", url.toString());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!showLoginModal) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    if (!identifier.trim() || !password) {
      setError(t("loginErrorRequired"));
      return;
    }
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password, rememberMe }),
      });

      const data = await res.json();

      if (data.success) {
        if (data.type === "admin" && data.user) {
          // Salva info admin in localStorage per la sidebar admin
          localStorage.setItem("admin_info", JSON.stringify(data.user));
        }
        if (data.type === "user" && data.user) {
          localStorage.setItem("user_info", JSON.stringify(data.user));
        }

        setShowLoginModal(false);
        await refresh();
      } else {
        setError(formatError(data.error, data.remaining));
      }
    } catch {
      setError(t("loginErrorConnection"));
    } finally {
      setLoading(false);
    }
  }

  function handleSwitchToRegister() {
    setShowLoginModal(false);
    setShowRegisterModal(true);
  }

  return (
    <Finestra
      titolo={t("loginTitle")}
      onChiudi={() => setShowLoginModal(false)}
      chiudiFuori
      larghezza="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error && <ErroreModulo>{error}</ErroreModulo>}

        <Campo
          etichetta={t("loginIdentifierLabel")}
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          required
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          dir="ltr"
        />
        <Campo
          etichetta={t("loginPasswordLabel")}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
          dir="ltr"
        />

        <div className="flex flex-wrap items-center justify-between gap-x-4">
          <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-base text-foreground">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-5 w-5 shrink-0 accent-accent"
            />
            {t("loginRemember")}
          </label>
          <Link href="/forgot-password" onClick={() => setShowLoginModal(false)} className="btn-link min-h-11">
            {t("loginForgotPassword")}
          </Link>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? t("loginLoading") : t("loginButton")}
        </button>
      </form>

      <Provider
        inCorso={oauthLoading}
        onScegli={startOAuth}
      />

      <div className="mt-5 flex flex-wrap items-center gap-x-2 border-t border-border pt-3 text-base">
        <span className="text-foreground">{t("loginNoAccount")}</span>
        <button type="button" onClick={handleSwitchToRegister} className="btn-link min-h-11">
          {t("loginRegisterAction")}
        </button>
        <button
          type="button"
          onClick={() => {
            setIsExplicitGuest(true);
            setShowLoginModal(false);
          }}
          className="btn-link min-h-11 sm:ms-auto"
        >
          {t("loginGuest")}
        </button>
      </div>
    </Finestra>
  );
}
