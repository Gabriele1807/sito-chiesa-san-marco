"use client";

import { useState, useEffect, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { AlertCircle, Check, ChevronDown, ChevronRight, LogOut, X } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/components/auth/AuthContext";
import { CHIESE_LIST } from "@/lib/churches";
import { validatePasswordRules } from "@/lib/auth/password-rules";
import LinkedAccountsSection from "@/components/profile/LinkedAccountsSection";
import { OAUTH_ERROR_KEYS } from "@/lib/oauth/error-messages";
import EmailVerificationStatus from "@/components/profile/EmailVerificationStatus";
import ElencoIscrizioni, { useIscrizioni } from "@/components/eventi/Iscrizioni";
import SectionHeading from "@/components/ornament/SectionHeading";
import Campo, { Regole } from "@/components/moduli/Campo";
import Testo from "@/components/Testo";
import { cifre } from "@/lib/cifre";

type Esito = { type: "success" | "error"; text: string } | null;

/** Esito di un'operazione, annunciato: icona, colore e testo. */
function Messaggio({ esito }: { esito: Esito }) {
  if (!esito) return null;
  const ok = esito.type === "success";
  const Icona = ok ? Check : AlertCircle;
  return (
    <p
      role={ok ? "status" : "alert"}
      className={`flex items-start gap-2 rounded-page border-s-4 px-3 py-2 text-base ${
        ok ? "border-success bg-success/10 text-success" : "border-danger bg-danger/10 text-danger"
      }`}
    >
      <Icona className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
      <span className="min-w-0">{esito.text}</span>
    </p>
  );
}

/** Riga che si apre: il modulo resta chiuso finché non serve. */
function Dischiudi({
  id,
  titolo,
  aperto,
  onCambia,
  children,
}: {
  id: string;
  titolo: string;
  aperto: boolean;
  onCambia: () => void;
  children: ReactNode;
}) {
  return (
    <div className="border-b border-border">
      <button
        type="button"
        onClick={onCambia}
        aria-expanded={aperto}
        aria-controls={id}
        className="flex min-h-12 w-full items-center justify-between gap-3 py-2 text-start text-base text-link underline underline-offset-4 hover:decoration-2"
      >
        {titolo}
        <ChevronDown className={`h-5 w-5 shrink-0 ${aperto ? "rotate-180" : ""}`} aria-hidden />
      </button>
      <div id={id} hidden={!aperto} className="pt-1 pb-5">
        {aperto && children}
      </div>
    </div>
  );
}

export default function ProfiloPage() {
  const t = useTranslations("profilo");
  const tAuth = useTranslations("auth");
  const router = useRouter();
  const locale = useLocale();
  const { type, loading, user, admin, setShowLoginModal, refresh, logout } = useAuth();

  // Refresh on mount so the profile always reflects the latest DB state
  useEffect(() => {
    refresh();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── OAuth linked-account success banner (?linked=<provider>) ── */
  const [linkedMessage, setLinkedMessage] = useState<Esito>(null);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const linkedProvider = params.get("linked");
    if (!linkedProvider) return;

    const providerLabel = linkedProvider.charAt(0).toUpperCase() + linkedProvider.slice(1);
    setLinkedMessage({ type: "success", text: t("linkedAccountsSuccess", { provider: providerLabel }) });

    const url = new URL(window.location.href);
    url.searchParams.delete("linked");
    window.history.replaceState({}, "", url.toString());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── OAuth link failure banner (?oauthError=<code>) ── */
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const code = params.get("oauthError");
    if (!code) return;

    const key = OAUTH_ERROR_KEYS[code] ?? "oauthErrorGeneric";
    setLinkedMessage({ type: "error", text: tAuth(key) });

    const url = new URL(window.location.href);
    url.searchParams.delete("oauthError");
    window.history.replaceState({}, "", url.toString());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── Invito a collegare Google/Facebook (solo utenti senza provider) ── */
  const OAUTH_NUDGE_DISMISS_KEY = "oauth_nudge_dismissed_until";
  const OAUTH_NUDGE_COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000; // 14 giorni
  const [hasLinkedProvider, setHasLinkedProvider] = useState<boolean | null>(null);
  const [oauthNudgeDismissed, setOauthNudgeDismissed] = useState(true);

  useEffect(() => {
    try {
      const until = Number(window.localStorage.getItem(OAUTH_NUDGE_DISMISS_KEY) ?? 0);
      setOauthNudgeDismissed(until > Date.now());
    } catch {
      setOauthNudgeDismissed(false);
    }
  }, []);

  function dismissOauthNudge() {
    setOauthNudgeDismissed(true);
    try {
      window.localStorage.setItem(OAUTH_NUDGE_DISMISS_KEY, String(Date.now() + OAUTH_NUDGE_COOLDOWN_MS));
    } catch {
      // localStorage non disponibile: il banner riapparirà al prossimo caricamento, non bloccante
    }
  }

  function scrollToLinkedAccounts() {
    document.getElementById("accessi-collegati")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const showOauthNudge = (type === "user" || type === "admin") && hasLinkedProvider === false && !oauthNudgeDismissed;

  /* ── Password change state ── */
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<Esito>(null);
  const [passwordErrors, setPasswordErrors] = useState<{ attuale?: string; nuova?: string; conferma?: string }>({});
  const passwordRules = validatePasswordRules(newPassword);
  const passwordRequirementItems = [
    { testo: tAuth("registerPasswordRuleLength"), ok: passwordRules.length },
    { testo: tAuth("registerPasswordRuleLowercase"), ok: passwordRules.lowercase },
    { testo: tAuth("registerPasswordRuleUppercase"), ok: passwordRules.uppercase },
    { testo: tAuth("registerPasswordRuleNumber"), ok: passwordRules.number },
    { testo: tAuth("registerPasswordRuleSpecial"), ok: passwordRules.special },
  ];

  /* ── Profile edit state (users and admins) ── */
  const [showEditSection, setShowEditSection] = useState(false);
  const [editForm, setEditForm] = useState({ nome: "", cognome: "", email: "", username: "", role: "", ageGroup: "", chiesa: "" });
  const [editLoading, setEditLoading] = useState(false);
  const [editMessage, setEditMessage] = useState<Esito>(null);
  const [editErrors, setEditErrors] = useState<{ email?: string; username?: string }>({});

  /* ── Admin request state ── */
  const [requestingAdmin, setRequestingAdmin] = useState(false);
  const [adminReqMessage, setAdminReqMessage] = useState<Esito>(null);

  const iscrizioni = useIscrizioni(!loading && type !== "guest");

  /* ── Sessione da verificare: niente invito ad accedere a chi è già dentro ── */
  if (loading) {
    return (
      <>
        <SectionHeading as="h1" testata={false} title={t("titolo")} />
        <p role="status" className="py-10 text-base text-muted">
          {t("caricamento")}
        </p>
      </>
    );
  }

  /* ── Guest ── */
  if (type === "guest") {
    return (
      <>
        <SectionHeading as="h1" testata={false} title={t("titolo")} />
        <section aria-labelledby="profilo-accesso" className="velo mt-6 max-w-[44rem] rounded-page p-4 sm:p-6">
          <h2 id="profilo-accesso" className="section-title">
            {t("titoloGuest")}
          </h2>
          <p className="mt-2 text-base text-foreground">{t("messaggioGuest")}</p>
          <button type="button" onClick={() => setShowLoginModal(true)} className="btn-primary mt-4 max-sm:w-full">
            {t("accedi")}
          </button>
        </section>
      </>
    );
  }

  /* ── Derived display values ── */
  const isAdmin = type === "admin";
  const isSuperAdmin = isAdmin && admin?.ruolo === "superadmin";
  const nome = isAdmin ? (admin?.nome ?? "") : (user?.nome ?? "");
  const cognome = isAdmin ? (admin?.cognome ?? "") : (user?.cognome ?? "");
  const fullName = [nome, cognome].filter(Boolean).join(" ");
  const username = isAdmin ? admin?.username : user?.username;
  const email = isAdmin ? null : user?.email;

  const roleLabels: Record<string, string> = {
    credente: t("ruoloCredente"),
    madre: t("ruoloMadre"),
    padre: t("ruoloPadre"),
    ospite_chiesa: t("ruoloOspite"),
    prete: t("ruoloPrete"),
    admin: t("ruoloAdmin"),
    superadmin: t("ruoloSuperAdmin"),
  };
  const roleDisplay = isAdmin
    ? roleLabels[admin?.ruolo ?? "admin"] ?? t("ruoloAdmin")
    : roleLabels[user?.role ?? ""] ?? user?.role ?? "";

  const siteQuickActions = [
    { href: "/eventi", label: t("azioneSitoEventi") },
    { href: "/icone", label: t("azioneSitoIcone") },
    { href: "/preghiere", label: t("azioneSitoPreghiere") },
    { href: "/libreria", label: t("azioneSitoLibreria") },
  ];

  const adminQuickActions = isSuperAdmin
    ? [
        { href: "/admin/gestione-admin", label: t("azioneSuperAdminGestioneAdmin") },
        { href: "/admin/utenti", label: t("azioneSuperAdminUtenti") },
        { href: "/admin/eventi", label: t("azioneAdminEvento") },
        { href: "/admin/icone", label: t("azioneAdminIcona") },
      ]
    : [
        { href: "/admin/eventi", label: t("azioneAdminEvento") },
        { href: "/admin/icone", label: t("azioneAdminIcona") },
        { href: "/admin/preghiere", label: t("azioneAdminPreghiera") },
        { href: "/admin/libreria", label: t("azioneAdminLibreria") },
      ];

  /* ── Open edit form (pre-fill) ── */
  function openEdit() {
    closePasswordSection();
    setEditForm({
      nome,
      cognome,
      email: user?.email ?? "",
      username: username ?? "",
      role: user?.role ?? "",
      ageGroup: user?.ageGroup ?? "",
      chiesa: user?.chiesa ?? "",
    });
    setEditMessage(null);
    setEditErrors({});
    setShowEditSection(true);
  }

  function closeEdit() {
    setShowEditSection(false);
    setEditMessage(null);
    setEditErrors({});
  }

  /** Il server risponde in italiano: qui il messaggio passa nella lingua del sito. */
  function translateServerError(error?: string): string {
    if (error?.startsWith("Sessione") || error === "Non autenticato") return t("erroreSessione");
    if (error === "Password attuale non corretta") return t("passwordAttualeErrata");
    return t("erroreGenerico");
  }

  /* ── Submit profile update ── */
  async function handleEditSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editLoading) return;
    setEditLoading(true);
    setEditMessage(null);
    setEditErrors({});
    try {
      const res = await fetch("/api/auth/update-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: editForm.nome,
          cognome: editForm.cognome,
          username: editForm.username,
          ...(isAdmin
            ? { email: editForm.email || undefined }
            : {
                email: editForm.email,
                role: editForm.role,
                ageGroup: editForm.ageGroup,
                chiesa: editForm.role === "ospite_chiesa" ? editForm.chiesa : undefined,
              }),
        }),
      });
      const data = await res.json();
      if (data.success) {
        // Aggiorna localStorage con i nuovi dati admin
        if (isAdmin && data.admin) {
          const stored = localStorage.getItem("admin_info");
          const prev = stored ? JSON.parse(stored) : {};
          localStorage.setItem("admin_info", JSON.stringify({ ...prev, ...data.admin }));
        }
        await refresh();
        setShowEditSection(false);
        setEditMessage({ type: "success", text: t("profiloAggiornato") });
        return;
      }
      const errore: string = data.error ?? "";
      if (errore === "Username già in uso da un altro account") setEditErrors({ username: t("usernameGiaUsato") });
      else if (errore.startsWith("Username non valido")) setEditErrors({ username: t("usernameHint") });
      else if (errore === "Email già in uso da un altro account") setEditErrors({ email: t("emailGiaUsata") });
      else if (errore === "Email non valida") setEditErrors({ email: tAuth("registerErrorEmailInvalid") });
      else setEditMessage({ type: "error", text: translateServerError(errore) });
    } catch {
      setEditMessage({ type: "error", text: t("erroreGenerico") });
    } finally {
      setEditLoading(false);
    }
  }

  /* ── Request admin ── */
  async function handleRequestAdmin() {
    setRequestingAdmin(true);
    setAdminReqMessage(null);
    try {
      const res = await fetch("/api/auth/update-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestAdmin: true }),
      });
      const data = await res.json();
      if (data.success) {
        setAdminReqMessage({ type: "success", text: t("richiestaAdminInviata") });
        await refresh();
      } else {
        setAdminReqMessage({ type: "error", text: translateServerError(data.error) });
      }
    } catch {
      setAdminReqMessage({ type: "error", text: t("erroreGenerico") });
    } finally {
      setRequestingAdmin(false);
    }
  }

  /* ── Password change ── */
  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault();
    if (passwordLoading) return;
    setPasswordMessage(null);
    const errori = {
      attuale: currentPassword ? undefined : t("passwordAttualeMancante"),
      nuova: Object.values(passwordRules).every(Boolean) ? undefined : t("passwordErrorRules"),
      conferma: newPassword === confirmPassword ? undefined : t("passwordNonCoincidono"),
    };
    setPasswordErrors(errori);
    if (errori.attuale || errori.nuova || errori.conferma) return;
    setPasswordLoading(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (data.success) {
        closePasswordSection();
        setPasswordMessage({ type: "success", text: t("passwordCambiata") });
      } else {
        const testo = translateServerError(data.error);
        if (data.error === "Password attuale non corretta") setPasswordErrors({ attuale: testo });
        else setPasswordMessage({ type: "error", text: testo });
      }
    } catch {
      setPasswordMessage({ type: "error", text: t("erroreGenerico") });
    } finally {
      setPasswordLoading(false);
    }
  }

  function closePasswordSection() {
    setShowPasswordSection(false);
    setPasswordMessage(null);
    setPasswordErrors({});
    setCurrentPassword(""); setNewPassword(""); setConfirmPassword("");
  }

  async function handleLogoutFromProfile() {
    await logout();
    router.push("/");
  }

  const etichettaSelect = "mb-1 block text-base text-foreground";
  const richiestaAdmin = user?.adminRequest ?? "none";

  /** Collegamenti in elenco: righe alte quanto un dito, con la freccia in fondo. */
  const collegamenti = (voci: { href: string; label: string }[]) => (
    <ul className="divide-y divide-border border-b border-border">
      {voci.map((voce) => (
        <li key={voce.href}>
          <Link
            href={voce.href}
            className="flex min-h-11 items-center justify-between gap-3 py-2 text-base text-foreground hover:underline"
          >
            {voce.label}
            <ChevronRight className="h-4 w-4 shrink-0 text-tono rtl:rotate-180" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );

  const dati: [string, ReactNode][] = [
    [t("username"), username && <bdi dir="ltr">{username}</bdi>],
    [
      t("email"),
      email && (
        <>
          <bdi dir="ltr">{email}</bdi>
          {user && <EmailVerificationStatus verified={user.emailVerificata === true} />}
        </>
      ),
    ],
    [t("ruolo"), roleDisplay],
    [t("fasciaEta"), !isAdmin && user?.ageGroup && <bdi>{cifre(user.ageGroup.replace("-", "–"), locale)}</bdi>],
    [
      t("chiesaProvenienza"),
      !isAdmin && user?.role === "ospite_chiesa" && user.chiesa && <Testo>{user.chiesa}</Testo>,
    ],
  ];

  /* ── Render ── */
  return (
    <>
      <SectionHeading
        as="h1"
        testata={false}
        title={<Testo>{fullName || username || t("titolo")}</Testo>}
        rubric={roleDisplay}
      />

      <div className="mt-4 space-y-3 empty:hidden">
        <Messaggio esito={linkedMessage} />
        {showOauthNudge && (
          <div className="velo flex items-start gap-3 rounded-page px-4 py-3 text-base">
            <div className="min-w-0 flex-1">
              <p className="text-foreground">{t("oauthNudgeText")}</p>
              <button type="button" onClick={scrollToLinkedAccounts} className="btn-link min-h-11">
                {t("oauthNudgeAction")}
              </button>
            </div>
            <button
              type="button"
              onClick={dismissOauthNudge}
              aria-label={t("oauthNudgeDismiss")}
              className="-me-2 -mt-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-command text-foreground hover:bg-surface-alt"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>
        )}
      </div>

      <div className="mt-6 grid items-start gap-x-10 gap-y-10 lg:grid-cols-2">
        <div className="min-w-0 space-y-10">
          {/* ── Dati e modulo di modifica ── */}
          <section aria-labelledby="profilo-dati">
            <SectionHeading id="profilo-dati" title={t("account")} />
            <dl className="divide-y divide-border border-b border-border text-base">
              {dati
                .filter((voce) => voce[1])
                .map(([nomeVoce, valore]) => (
                  <div key={nomeVoce} className="grid gap-x-4 py-2 sm:grid-cols-[11rem_minmax(0,1fr)]">
                    <dt className="text-muted">{nomeVoce}</dt>
                    <dd className="min-w-0 text-foreground [overflow-wrap:anywhere]">{valore}</dd>
                  </div>
                ))}
            </dl>

            <Dischiudi
              id="modifica-profilo"
              titolo={t("modificaProfilo")}
              aperto={showEditSection}
              onCambia={() => (showEditSection ? closeEdit() : openEdit())}
            >
              <form onSubmit={handleEditSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Campo
                    etichetta={t("nome")}
                    value={editForm.nome}
                    onChange={(e) => setEditForm({ ...editForm, nome: e.target.value })}
                    required
                    maxLength={100}
                    autoComplete="given-name"
                  />
                  <Campo
                    etichetta={t("cognome")}
                    value={editForm.cognome}
                    onChange={(e) => setEditForm({ ...editForm, cognome: e.target.value })}
                    required
                    maxLength={100}
                    autoComplete="family-name"
                  />
                </div>
                <Campo
                  etichetta={t("email")}
                  type="email"
                  dir="ltr"
                  value={editForm.email}
                  errore={editErrors.email}
                  aiuto={isAdmin ? t("emailPlaceholderAdmin") : undefined}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  required={!isAdmin}
                  autoComplete="email"
                />
                <Campo
                  etichetta={t("username")}
                  dir="ltr"
                  value={editForm.username}
                  errore={editErrors.username}
                  aiuto={t("usernameHint")}
                  onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
                  required
                  minLength={3}
                  maxLength={30}
                  pattern="[a-zA-Z0-9_.\-]+"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                />
                {!isAdmin && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="profilo-ruolo" className={etichettaSelect}>
                        {t("ruoloComunita")}
                      </label>
                      <select
                        id="profilo-ruolo"
                        value={editForm.role}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            role: e.target.value,
                            chiesa: e.target.value === "ospite_chiesa" ? editForm.chiesa : "",
                          })
                        }
                        className="input-field min-h-11"
                      >
                        <option value="credente">{t("ruoloCredente")}</option>
                        <option value="madre">{t("ruoloMadre")}</option>
                        <option value="padre">{t("ruoloPadre")}</option>
                        <option value="ospite_chiesa">{t("ruoloOspite")}</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="profilo-eta" className={etichettaSelect}>
                        {t("fasciaEta")}
                      </label>
                      <select
                        id="profilo-eta"
                        value={editForm.ageGroup}
                        onChange={(e) => setEditForm({ ...editForm, ageGroup: e.target.value })}
                        className="input-field min-h-11"
                      >
                        {["0-11", "12-18", "19-29", "30-45", "46-65", "65+"].map((eta) => (
                          <option key={eta} value={eta}>
                            {cifre(eta.replace("-", "–"), locale)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
                {!isAdmin && editForm.role === "ospite_chiesa" && (
                  <div>
                    <label htmlFor="profilo-chiesa" className={etichettaSelect}>
                      {t("chiesaProvenienza")}
                    </label>
                    <select
                      id="profilo-chiesa"
                      value={editForm.chiesa}
                      onChange={(e) => setEditForm({ ...editForm, chiesa: e.target.value })}
                      className="input-field min-h-11"
                    >
                      <option value="">{tAuth("registerChurchPlaceholder")}</option>
                      {CHIESE_LIST.map((chiesa) => (
                        <option key={chiesa} value={chiesa}>
                          {chiesa}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <Messaggio esito={editMessage} />
                <div className="flex flex-col gap-2 sm:flex-row">
                  <button type="submit" disabled={editLoading} className="btn-primary">
                    {editLoading ? t("salvataggioInCorso") : t("salvaModifiche")}
                  </button>
                  <button type="button" onClick={closeEdit} className="btn-secondary">
                    {t("annulla")}
                  </button>
                </div>
              </form>
            </Dischiudi>

            <Dischiudi
              id="cambia-password"
              titolo={t("cambiaPassword")}
              aperto={showPasswordSection}
              onCambia={() => {
                closePasswordSection();
                if (showPasswordSection) return;
                closeEdit();
                setShowPasswordSection(true);
              }}
            >
              <form onSubmit={handlePasswordChange} className="space-y-4" noValidate>
                <Campo
                  etichetta={t("passwordAttuale")}
                  type="password"
                  dir="ltr"
                  value={currentPassword}
                  errore={passwordErrors.attuale}
                  onChange={(e) => {
                    setCurrentPassword(e.target.value);
                    setPasswordErrors({});
                  }}
                  required
                  autoComplete="current-password"
                />
                <Campo
                  etichetta={t("nuovaPassword")}
                  type="password"
                  dir="ltr"
                  value={newPassword}
                  errore={passwordErrors.nuova}
                  aiuto={<Regole voci={passwordRequirementItems} />}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    setPasswordErrors({});
                  }}
                  required
                  autoComplete="new-password"
                />
                <Campo
                  etichetta={t("confermaPassword")}
                  type="password"
                  dir="ltr"
                  value={confirmPassword}
                  errore={passwordErrors.conferma}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setPasswordErrors({});
                  }}
                  required
                  autoComplete="new-password"
                />
                <Messaggio esito={passwordMessage} />
                <div className="flex flex-col gap-2 sm:flex-row">
                  <button type="submit" disabled={passwordLoading} className="btn-primary">
                    {passwordLoading ? t("salvataggioInCorso") : t("salvaPassword")}
                  </button>
                  <button type="button" onClick={closePasswordSection} className="btn-secondary">
                    {t("annulla")}
                  </button>
                </div>
              </form>
            </Dischiudi>

            {/* Gli esiti restano visibili anche dopo la chiusura del modulo. */}
            {(editMessage?.type === "success" || passwordMessage?.type === "success") && (
              <div className="mt-3 space-y-2">
                {editMessage?.type === "success" && <Messaggio esito={editMessage} />}
                {passwordMessage?.type === "success" && <Messaggio esito={passwordMessage} />}
              </div>
            )}
          </section>

          {/* ── Linked accounts section (regular users and admins) ── */}
          <LinkedAccountsSection onStatusChange={setHasLinkedProvider} />
        </div>

        <div className="min-w-0 space-y-10">
          {/* ── Iscrizioni section ── */}
          <section aria-labelledby="profilo-iscrizioni">
            <SectionHeading
              id="profilo-iscrizioni"
              title={t("leTueIscrizioni")}
              action={
                iscrizioni.stato === "pronto" && iscrizioni.iscrizioni.length > 0 ? (
                  <Link href="/iscrizioni" className="btn-link">
                    {t("vediTutte")}
                  </Link>
                ) : undefined
              }
            />
            {iscrizioni.stato === "attesa" ? (
              <p role="status" className="py-4 text-base text-muted">
                {t("loadingIscrizioni")}
              </p>
            ) : iscrizioni.stato === "errore" ? (
              <div className="pt-3">
                <Messaggio esito={{ type: "error", text: t("erroreIscrizioni") }} />
              </div>
            ) : iscrizioni.iscrizioni.length === 0 ? (
              <p className="py-4 text-base text-muted">{t("nessunaIscrizione")}</p>
            ) : (
              <ElencoIscrizioni iscrizioni={iscrizioni.iscrizioni} />
            )}
          </section>

          {isAdmin && (
            <section aria-labelledby="profilo-admin">
              <SectionHeading id="profilo-admin" title={t("pannelloAdmin")} />
              {collegamenti([{ href: "/admin", label: t("pannelloAdmin") }, ...adminQuickActions])}
            </section>
          )}

          <section aria-labelledby="profilo-rapide">
            <SectionHeading id="profilo-rapide" title={t("azioniRapide")} />
            {collegamenti(siteQuickActions)}
          </section>

          {/* ── Richiesta di accesso admin ── */}
          {!isAdmin && (
            <section aria-labelledby="profilo-richiesta">
              <SectionHeading id="profilo-richiesta" title={t("richiediAdmin")} />
              <div className="space-y-3 pt-3">
                <p className="text-base text-foreground">
                  {richiestaAdmin === "none"
                    ? t("richiediAdminDesc")
                    : t(`adminRequest_${richiestaAdmin}` as "adminRequest_approved" | "adminRequest_pending" | "adminRequest_rejected")}
                </p>
                {(richiestaAdmin === "none" || richiestaAdmin === "rejected") && (
                  <button type="button" onClick={handleRequestAdmin} disabled={requestingAdmin} className="btn-secondary">
                    {requestingAdmin ? t("salvataggioInCorso") : t("richiedi")}
                  </button>
                )}
                <Messaggio esito={adminReqMessage} />
              </div>
            </section>
          )}
        </div>
      </div>

      <button type="button" onClick={handleLogoutFromProfile} className="btn-secondary mt-10 sm:self-start">
        <LogOut className="h-5 w-5 rtl:rotate-180" aria-hidden />
        {tAuth("userMenuLogout")}
      </button>
    </>
  );
}
