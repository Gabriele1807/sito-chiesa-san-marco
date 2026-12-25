"use client";

import { useState, useEffect, useRef } from "react";
import { ChevronRight, ChevronLeft, CheckCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useAuth } from "./AuthContext";
import type { UserRole, AgeGroup } from "@/types";
import { CHIESE_LIST } from "@/lib/churches";
import { validatePasswordRules } from "@/lib/auth/password-rules";
import Provider from "./Provider";
import Finestra from "@/components/Finestra";
import Campo, { Errore, ErroreModulo, Regole } from "@/components/moduli/Campo";

type Step = "credentials" | "quiz" | "confirm";

type RegisterFieldName =
  | "nome"
  | "cognome"
  | "email"
  | "username"
  | "password"
  | "confirmPassword"
  | "role"
  | "ageGroup"
  | "chiesa"
  | "terms";

export default function RegisterModal() {
  const t = useTranslations("auth");
  const tLegal = useTranslations("legal");
  const { showRegisterModal, setShowRegisterModal, setShowLoginModal, refresh } = useAuth();

  const [step, setStep] = useState<Step>("credentials");

  // Step 1: credenziali
  const [nome, setNome] = useState("");
  const [cognome, setCognome] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<RegisterFieldName, string>>>({});
  const passwordRules = validatePasswordRules(password);
  const trimmedUsername = username.trim();
  const usernameRules = {
    noSpaces: trimmedUsername.length > 0 && !/\s/.test(trimmedUsername),
    notEmail: trimmedUsername.length > 0 && trimmedUsername.toLowerCase() !== email.trim().toLowerCase(),
    length: trimmedUsername.length >= 3 && trimmedUsername.length <= 20,
    characters: trimmedUsername.length > 0 && /^[a-zA-Z0-9_-]+$/.test(trimmedUsername),
  };
  const passwordRequirementItems = [
    { testo: t("registerPasswordRuleLength"), ok: passwordRules.length },
    { testo: t("registerPasswordRuleLowercase"), ok: passwordRules.lowercase },
    { testo: t("registerPasswordRuleUppercase"), ok: passwordRules.uppercase },
    { testo: t("registerPasswordRuleNumber"), ok: passwordRules.number },
    { testo: t("registerPasswordRuleSpecial"), ok: passwordRules.special },
  ];
  const usernameRequirementItems = [
    { testo: t("registerUsernameRuleNoSpaces"), ok: usernameRules.noSpaces },
    { testo: t("registerUsernameRuleNotEmail"), ok: usernameRules.notEmail },
    { testo: t("registerUsernameRuleLength"), ok: usernameRules.length },
    { testo: t("registerUsernameRuleCharacters"), ok: usernameRules.characters },
  ];

  // Step 2: quiz
  const [role, setRole] = useState<UserRole | "">("");
  const [ageGroup, setAgeGroup] = useState<AgeGroup | "">("");
  const [chiesa, setChiesa] = useState("");
  const [requestAdmin, setRequestAdmin] = useState(false);

  const [oauthPending, setOauthPending] = useState<{
    provider: "google" | "facebook";
    nome?: string;
    cognome?: string;
    providerEmail?: string;
  } | null>(null);
  const [oauthManualEmail, setOauthManualEmail] = useState("");
  const [oauthLoading, setOauthLoading] = useState<"google" | "facebook" | null>(null);
  // true quando l'apertura del modale in corso è stata causata dal flusso di
  // completamento registrazione OAuth: l'effetto di reset del form (sotto)
  // deve saltare il proprio reset in quel caso, altrimenti sovrascrive lo
  // step "quiz" e nome/cognome appena precompilati con lo stato iniziale.
  const openedViaOAuthRef = useRef(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  // Indirizzo a cui è partito il link di conferma: finché è impostato la
  // finestra resta aperta con le istruzioni, invece di chiudersi da sola.
  const [verifyEmail, setVerifyEmail] = useState<string | null>(null);
  const modalScrollRef = useRef<HTMLDivElement | null>(null);
  const [daMostrare, setDaMostrare] = useState<Partial<Record<RegisterFieldName, string>> | null>(null);

  const roles: { value: UserRole; label: string; description: string }[] = [
    { value: "credente", label: t("registerRoleCredente"), description: t("registerRoleCredenteDesc") },
    { value: "madre", label: t("registerRoleMadre"), description: t("registerRoleMadreDesc") },
    { value: "padre", label: t("registerRolePadre"), description: t("registerRolePadreDesc") },
    { value: "ospite_chiesa", label: t("registerRoleOspite"), description: t("registerRoleOspiteDesc") },
  ];

  const ageGroups: { value: AgeGroup; label: string }[] = [
    { value: "0-11", label: t("registerAge_0_11") },
    { value: "12-18", label: t("registerAge_12_18") },
    { value: "19-29", label: t("registerAge_19_29") },
    { value: "30-45", label: t("registerAge_30_45") },
    { value: "46-65", label: t("registerAge_46_65") },
    { value: "65+", label: t("registerAge_65_plus") },
  ];

  const errorMap: Record<string, string> = {
    "Tutti i campi obbligatori devono essere compilati": t("registerErrorFillAll"),
    "Email non valida": t("registerErrorEmailInvalid"),
    "Username non valido (3-20 caratteri, solo lettere, numeri, _ -)": t("registerErrorUsernameInvalid"),
    "La password deve essere tra 8 e 128 caratteri": t("registerErrorPasswordRange"),
    "La password deve contenere almeno una lettera maiuscola, una lettera minuscola, un numero e un carattere speciale": t("registerErrorPasswordRules"),
    "Ruolo non valido": t("registerErrorRoleInvalid"),
    "Fascia d'età non valida": t("registerErrorAgeInvalid"),
    "Nome non valido": t("registerErrorNameInvalid"),
    "Cognome non valido": t("registerErrorSurnameInvalid"),
    "Email già registrata": t("registerErrorEmailTaken"),
    "Username già in uso": t("registerErrorUsernameTaken"),
    "Email o username già in uso": t("registerErrorDuplicate"),
    "Errore del server": t("registerErrorServer"),
  };

  function mapRegisterError(errorText?: string) {
    if (!errorText) return "";
    return errorMap[errorText] ?? "";
  }

  function clearFieldError(field: RegisterFieldName) {
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function scrollToFirstError(errorsToHandle: Partial<Record<RegisterFieldName, string>>) {
    const fieldOrder: RegisterFieldName[] = ["nome", "cognome", "email", "username", "password", "confirmPassword", "role", "ageGroup", "chiesa", "terms"];
    const firstErrorField = fieldOrder.find((field) => errorsToHandle[field]);
    if (!firstErrorField) return;

    const el = modalScrollRef.current?.querySelector(`[name="${firstErrorField}"]`) as HTMLElement | null;
    if (!el) return;

    el.scrollIntoView({ block: "center" });
    el.focus({ preventScroll: true });
  }

  // Dopo un errore del server che riporta al primo passaggio, i campi vanno
  // prima disegnati e poi messi a fuoco.
  useEffect(() => {
    if (!daMostrare) return;
    scrollToFirstError(daMostrare);
    setDaMostrare(null);
  }, [daMostrare]);

  // Reset form quando si apre
  useEffect(() => {
    if (showRegisterModal) {
      if (openedViaOAuthRef.current) {
        // L'apertura è stata guidata dal flusso di completamento OAuth
        // (vedi l'effetto sotto): step "quiz" e nome/cognome sono già stati
        // impostati intenzionalmente, non vanno azzerati qui.
        openedViaOAuthRef.current = false;
        return;
      }
      setStep("credentials");
      setNome("");
      setCognome("");
      setEmail("");
      setUsername("");
      setPassword("");
      setConfirmPassword("");
      setRole("");
      setAgeGroup("");
      setChiesa("");
      setRequestAdmin(false);
      setAcceptedTerms(false);
      if (!oauthPending) {
        setOauthManualEmail("");
      }
      setError("");
      setFieldErrors({});
      setLoading(false);
      setSuccess(false);
      setVerifyEmail(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showRegisterModal]);

  // Rilevamento completamento registrazione OAuth (?completeRegistration=1)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("completeRegistration") !== "1") return;

    (async () => {
      try {
        const res = await fetch("/api/auth/oauth/pending");
        const data = await res.json();
        if (data.success && data.pending) {
          openedViaOAuthRef.current = true;
          setOauthPending(data.pending);
          setNome(data.pending.nome ?? "");
          setCognome(data.pending.cognome ?? "");
          setShowRegisterModal(true);
          setStep("quiz");
        } else {
          setError(t("registerOauthExpired"));
          setShowRegisterModal(true);
        }
      } catch {
        // rete non disponibile: nessuna azione, l'utente può riprovare manualmente
      } finally {
        const url = new URL(window.location.href);
        url.searchParams.delete("completeRegistration");
        window.history.replaceState({}, "", url.toString());
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!showRegisterModal) return null;

  function handleNextToQuiz(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const nextFieldErrors: Partial<Record<RegisterFieldName, string>> = {};

    // Un errore per ogni campo vuoto, e solo per quelli.
    const campi = { nome, cognome, email, username, password, confirmPassword };
    for (const [campo, valore] of Object.entries(campi)) {
      if (!valore.trim()) nextFieldErrors[campo as RegisterFieldName] = t("campoObbligatorio");
    }
    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      scrollToFirstError(nextFieldErrors);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextFieldErrors.email = t("registerErrorEmailInvalid");
      setFieldErrors(nextFieldErrors);
      scrollToFirstError(nextFieldErrors);
      return;
    }
    const trimmedUsername = username.trim();
    if (trimmedUsername.length < 3 || trimmedUsername.length > 20 || !/^[a-zA-Z0-9_-]+$/.test(trimmedUsername)) {
      nextFieldErrors.username = t("registerErrorUsernameInvalid");
      setFieldErrors(nextFieldErrors);
      scrollToFirstError(nextFieldErrors);
      return;
    }
    if (password.length < 8) {
      nextFieldErrors.password = t("registerErrorPasswordLength");
      setFieldErrors(nextFieldErrors);
      scrollToFirstError(nextFieldErrors);
      return;
    }
    if (Object.values(passwordRules).some((rule) => !rule)) {
      nextFieldErrors.password = t("registerErrorPasswordRules");
      setFieldErrors(nextFieldErrors);
      scrollToFirstError(nextFieldErrors);
      return;
    }
    if (password !== confirmPassword) {
      nextFieldErrors.confirmPassword = t("registerErrorPasswordMismatch");
      setFieldErrors(nextFieldErrors);
      scrollToFirstError(nextFieldErrors);
      return;
    }

    setFieldErrors({});
    setStep("quiz");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError("");
    const nextFieldErrors: Partial<Record<RegisterFieldName, string>> = {};

    if (!role || !ageGroup) {
      if (!role) nextFieldErrors.role = t("registerErrorRole");
      if (!ageGroup) nextFieldErrors.ageGroup = t("registerErrorAge");
      setFieldErrors(nextFieldErrors);
      scrollToFirstError(nextFieldErrors);
      return;
    }
    if (role === "ospite_chiesa" && !chiesa) {
      nextFieldErrors.chiesa = t("registerErrorChurch");
      setFieldErrors(nextFieldErrors);
      scrollToFirstError(nextFieldErrors);
      return;
    }

    if (!acceptedTerms) {
      setFieldErrors({ terms: t("registerErrorTerms") });
      scrollToFirstError({ terms: t("registerErrorTerms") });
      return;
    }

    if (oauthPending) {
      if (!oauthPending.providerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(oauthManualEmail)) {
        setFieldErrors({ email: t("registerErrorEmailInvalid") });
        scrollToFirstError({ email: t("registerErrorEmailInvalid") });
        return;
      }
      setLoading(true);
      try {
        const res = await fetch("/api/auth/oauth/complete-registration", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            role,
            ageGroup,
            chiesa: role === "ospite_chiesa" ? chiesa : undefined,
            email: oauthPending.providerEmail ? undefined : oauthManualEmail.trim().toLowerCase(),
          }),
        });
        const data = await res.json();
        if (data.success) {
          setSuccess(true);
          await refresh();
          // Email scritta a mano o non verificata dal provider: è partito il link di conferma.
          if (data.user?.emailVerificata === false && data.user?.email) {
            setVerifyEmail(data.user.email);
          } else {
            setTimeout(() => setShowRegisterModal(false), 1500);
          }
        } else {
          setError(mapRegisterError(data.error) || data.error || t("registerErrorGeneric"));
        }
      } catch {
        setError(t("registerErrorConnection"));
      } finally {
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: nome.trim(),
          cognome: cognome.trim(),
          email: email.trim().toLowerCase(),
          username: username.trim(),
          password,
          role,
          ageGroup,
          chiesa: role === "ospite_chiesa" ? chiesa : undefined,
          requestAdmin,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setSuccess(true);
        // Auto-login dopo registrazione
        const loginRes = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            identifier: email.trim().toLowerCase(),
            password,
            rememberMe: false,
          }),
        });
        const loginData = await loginRes.json();
        if (loginData.success && loginData.user) {
          localStorage.setItem("user_info", JSON.stringify(loginData.user));
        }
        await refresh();
        // Resta aperta con le istruzioni per confermare l'email (vedi verifyEmail).
        setVerifyEmail(email.trim().toLowerCase());
      } else {
        const mapped = mapRegisterError(data.error);
        if (data.error === "Email già registrata") {
          nextFieldErrors.email = t("registerErrorEmailTaken");
        } else if (data.error === "Username già in uso") {
          nextFieldErrors.username = t("registerErrorUsernameTaken");
        } else if (data.error === "Email o username già in uso") {
          nextFieldErrors.email = t("registerErrorEmailTaken");
          nextFieldErrors.username = t("registerErrorUsernameTaken");
        }
        if (Object.keys(nextFieldErrors).length > 0) {
          setFieldErrors(nextFieldErrors);
          // Email e nome utente stanno nel primo passaggio.
          setStep("credentials");
          setDaMostrare(nextFieldErrors);
        } else {
          setError(mapped || t("registerErrorGeneric"));
        }
      }
    } catch {
      setError(t("registerErrorConnection"));
    } finally {
      setLoading(false);
    }
  }

  function handleSwitchToLogin() {
    setShowRegisterModal(false);
    setShowLoginModal(true);
  }

  const testoTitolo = success
    ? t("registerTitleSuccess")
    : step === "credentials"
      ? t("registerTitle")
      : t("registerTitleComplete");
  const scelta = (attiva: boolean) =>
    `min-h-11 rounded-command border px-3 py-2 text-start text-base ${
      attiva
        ? "border-2 border-tono bg-tono-velo text-foreground"
        : "border-control bg-surface text-foreground hover:border-foreground"
    }`;
  const casella = "mt-0.5 h-5 w-5 shrink-0 accent-accent";

  return (
    <Finestra
      titolo={testoTitolo}
      sottotitolo={success || oauthPending ? undefined : step === "credentials" ? t("registerStep1") : t("registerStep2")}
      onChiudi={() => setShowRegisterModal(false)}
      contenitoreRef={modalScrollRef}
    >
      {success && (
        <div role="status" className="space-y-3">
          <p className="flex items-center gap-2 text-voce text-success">
            <CheckCircle className="h-5 w-5 shrink-0" aria-hidden />
            {t("registerSuccess")}
          </p>
          {verifyEmail && (
            <>
              <p className="font-bold text-foreground">{t("registerVerifyTitle")}</p>
              <p className="text-base text-foreground [overflow-wrap:anywhere]">
                {t("registerVerifyBody", { email: verifyEmail })}
              </p>
              <button type="button" onClick={() => setShowRegisterModal(false)} className="btn-primary w-full">
                {t("registerVerifyContinue")}
              </button>
            </>
          )}
        </div>
      )}

      {/* Passaggio 1: chi sei e come entri */}
      {step === "credentials" && !success && (
        <>
          <form onSubmit={handleNextToQuiz} className="space-y-4" noValidate>
            {error && <ErroreModulo>{error}</ErroreModulo>}
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo
                etichetta={t("registerFieldNome")}
                name="nome"
                value={nome}
                errore={fieldErrors.nome}
                onChange={(e) => {
                  setNome(e.target.value);
                  clearFieldError("nome");
                }}
                required
                maxLength={100}
                autoComplete="given-name"
              />
              <Campo
                etichetta={t("registerFieldCognome")}
                name="cognome"
                value={cognome}
                errore={fieldErrors.cognome}
                onChange={(e) => {
                  setCognome(e.target.value);
                  clearFieldError("cognome");
                }}
                required
                maxLength={100}
                autoComplete="family-name"
              />
            </div>
            <Campo
              etichetta={t("registerFieldEmail")}
              name="email"
              type="email"
              value={email}
              errore={fieldErrors.email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearFieldError("email");
              }}
              required
              autoComplete="email"
              dir="ltr"
            />
            <Campo
              etichetta={t("registerFieldUsername")}
              name="username"
              value={username}
              errore={fieldErrors.username}
              onChange={(e) => {
                setUsername(e.target.value);
                clearFieldError("username");
              }}
              required
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              dir="ltr"
              aiuto={
                <>
                  <p className="mb-1">{t("registerUsernameHintText")}</p>
                  <Regole voci={usernameRequirementItems} />
                </>
              }
            />
            <Campo
              etichetta={t("registerFieldPassword")}
              name="password"
              type="password"
              value={password}
              errore={fieldErrors.password}
              onChange={(e) => {
                setPassword(e.target.value);
                clearFieldError("password");
              }}
              required
              autoComplete="new-password"
              dir="ltr"
              aiuto={
                <>
                  <Regole voci={passwordRequirementItems} />
                  <p className="mt-1">{t("registerPasswordHintSpecial")}</p>
                </>
              }
            />
            <Campo
              etichetta={t("registerFieldPasswordConfirm")}
              name="confirmPassword"
              type="password"
              value={confirmPassword}
              errore={fieldErrors.confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                clearFieldError("confirmPassword");
              }}
              required
              autoComplete="new-password"
              dir="ltr"
            />
            <button type="submit" className="btn-primary w-full">
              {t("registerContinue")}
              <ChevronRight className="h-5 w-5 rtl:rotate-180" aria-hidden />
            </button>
          </form>

          {!oauthPending && (
            <Provider
              inCorso={oauthLoading}
              onScegli={(provider) => {
                setOauthLoading(provider);
                window.location.href = `/api/auth/oauth/${provider}/start?intent=register`;
              }}
            />
          )}
        </>
      )}

      {/* Passaggio 2: ruolo, età, consenso */}
      {step === "quiz" && !success && (
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {error && <ErroreModulo>{error}</ErroreModulo>}
          {oauthPending && (
            <p className="text-base text-foreground">
              {t("registerOauthBanner", {
                nome: oauthPending.nome || "",
                provider: oauthPending.provider === "google" ? "Google" : "Facebook",
              })}
            </p>
          )}
          {oauthPending && !oauthPending.providerEmail && (
            <Campo
              etichetta={t("registerFieldEmail")}
              name="email"
              type="email"
              value={oauthManualEmail}
              errore={fieldErrors.email}
              aiuto={t("registerOauthEmailMissing")}
              onChange={(e) => {
                setOauthManualEmail(e.target.value);
                clearFieldError("email");
              }}
              required
              autoComplete="email"
              dir="ltr"
            />
          )}

          <fieldset>
            <legend className="mb-1.5 text-voce text-foreground">{t("registerRoleTitle")}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {roles.map((r) => (
                <button
                  key={r.value}
                  type="button"
                  name="role"
                  aria-pressed={role === r.value}
                  onClick={() => {
                    setRole(r.value);
                    if (r.value !== "ospite_chiesa") setChiesa("");
                    clearFieldError("role");
                  }}
                  className={scelta(role === r.value)}
                >
                  <span className="block font-bold">{r.label}</span>
                  <span className="block text-muted">{r.description}</span>
                </button>
              ))}
            </div>
            {fieldErrors.role && <Errore>{fieldErrors.role}</Errore>}
          </fieldset>

          {role === "ospite_chiesa" && (
            <div>
              <label htmlFor="reg-chiesa" className="mb-1 block text-base text-foreground">
                {t("registerChurchLabel")}
              </label>
              <select
                id="reg-chiesa"
                name="chiesa"
                value={chiesa}
                aria-invalid={fieldErrors.chiesa ? true : undefined}
                aria-describedby={fieldErrors.chiesa ? "reg-chiesa-errore" : undefined}
                onChange={(e) => {
                  setChiesa(e.target.value);
                  clearFieldError("chiesa");
                }}
                className="input-field min-h-11"
              >
                <option value="">{t("registerChurchPlaceholder")}</option>
                {CHIESE_LIST.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {fieldErrors.chiesa && <Errore id="reg-chiesa-errore">{fieldErrors.chiesa}</Errore>}
            </div>
          )}

          <fieldset>
            <legend className="mb-1.5 text-voce text-foreground">{t("registerAgeTitle")}</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {ageGroups.map((ag) => (
                <button
                  key={ag.value}
                  type="button"
                  name="ageGroup"
                  aria-pressed={ageGroup === ag.value}
                  onClick={() => {
                    setAgeGroup(ag.value);
                    clearFieldError("ageGroup");
                  }}
                  className={scelta(ageGroup === ag.value)}
                >
                  {ag.label}
                </button>
              ))}
            </div>
            {fieldErrors.ageGroup && <Errore>{fieldErrors.ageGroup}</Errore>}
          </fieldset>

          <div className="space-y-3 border-t border-border pt-4">
            <label className="flex min-h-11 cursor-pointer items-start gap-3 text-base text-foreground">
              <input
                type="checkbox"
                checked={requestAdmin}
                onChange={(e) => setRequestAdmin(e.target.checked)}
                aria-describedby="reg-request-admin-help"
                className={casella}
              />
              <span>
                {t("registerRequestAdmin")}
                <span id="reg-request-admin-help" className="block text-sm text-muted">
                  {t("registerRequestAdminHelp")}
                </span>
              </span>
            </label>

            {/* Consenso: obbligatorio per procedere */}
            <div>
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id="reg-accept-terms"
                  name="terms"
                  checked={acceptedTerms}
                  onChange={(e) => {
                    setAcceptedTerms(e.target.checked);
                    if (e.target.checked) clearFieldError("terms");
                  }}
                  required
                  aria-required="true"
                  aria-invalid={fieldErrors.terms ? true : undefined}
                  aria-describedby={fieldErrors.terms ? "reg-accept-terms-error" : undefined}
                  className={`${casella} cursor-pointer`}
                />
                <label htmlFor="reg-accept-terms" className="cursor-pointer text-base text-foreground">
                  {tLegal.rich("registerConsent", {
                    terms: (chunks) => (
                      <a href="/termini" target="_blank" rel="noopener noreferrer" className="text-link underline underline-offset-4">
                        {chunks}
                      </a>
                    ),
                    privacy: (chunks) => (
                      <a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-link underline underline-offset-4">
                        {chunks}
                      </a>
                    ),
                  })}
                </label>
              </div>
              {fieldErrors.terms && <Errore id="reg-accept-terms-error">{fieldErrors.terms}</Errore>}
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            {!oauthPending && (
              <button type="button" onClick={() => setStep("credentials")} className="btn-secondary sm:flex-1">
                <ChevronLeft className="h-5 w-5 rtl:rotate-180" aria-hidden />
                {t("registerBack")}
              </button>
            )}
            <button type="submit" disabled={loading} className="btn-primary sm:flex-1">
              {loading ? t("registerLoading") : t("registerButton")}
            </button>
          </div>
        </form>
      )}

      {!success && (
        <p className="mt-5 flex flex-wrap items-center gap-x-2 border-t border-border pt-3 text-base text-foreground">
          {t("registerHaveAccount")}
          <button type="button" onClick={handleSwitchToLogin} className="btn-link min-h-11">
            {t("registerLoginAction")}
          </button>
        </p>
      )}
    </Finestra>
  );
}
