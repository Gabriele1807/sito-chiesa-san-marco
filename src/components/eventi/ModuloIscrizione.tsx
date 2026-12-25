"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight, Plus, Trash2 } from "lucide-react";
import Finestra from "@/components/Finestra";
import Testo from "@/components/Testo";
import Campo, { Errore, ErroreModulo } from "@/components/moduli/Campo";
import { useAuth } from "@/components/auth/AuthContext";
import { MAX_FAMILY_MEMBERS } from "@/lib/events/limits";
import { formattaDataEvento } from "@/lib/events/date";
import { cifre, cifreOccidentali } from "@/lib/cifre";
import type { Evento, RaccoglimentoPoint } from "@/types";

type Ruolo = "madre" | "padre" | "figlio";
type PerChi = "self" | "other" | "family";
interface Membro {
  /** Solo per React: l'indice cambia quando si toglie un membro. */
  chiave: number;
  role: Ruolo;
  fullName: string;
}

const RUOLI: Ruolo[] = ["madre", "padre", "figlio"];
const ATTESA_MASSIMA = 30_000;

/** «Mario Rossi» → «Rossi»: il cognome proposto per gli altri membri. */
function cognomeDa(nomeCompleto: string): string {
  const parti = nomeCompleto.trim().split(/\s+/);
  return parti.length > 1 ? parti.slice(1).join(" ") : parti[0];
}

const soloCifre = (telefono: string) => cifreOccidentali(telefono).replace(/\s/g, "");

/**
 * Iscrizione a un evento: prima per chi, poi i dati. Il componente si monta a
 * ogni apertura, quindi parte sempre vuoto.
 */
export default function ModuloIscrizione({
  evento,
  onChiudi,
  onIscritto,
}: {
  evento: Evento;
  onChiudi: () => void;
  onIscritto: () => void;
}) {
  const t = useTranslations("eventi");
  const tLegal = useTranslations("legal");
  const locale = useLocale();
  const { user, admin } = useAuth();
  const profilo = user ?? admin;

  const [perChi, setPerChi] = useState<PerChi | null>(null);
  const [dati, setDati] = useState({
    nome: "",
    cognome: "",
    padreNome: "",
    padreCognome: "",
    telefono: "",
    email: "",
    note: "",
  });
  const [membri, setMembri] = useState<Membro[]>([{ chiave: 0, role: "figlio", fullName: "" }]);
  const [punto, setPunto] = useState<RaccoglimentoPoint | null>(null);
  const [errori, setErrori] = useState<Record<string, string>>({});
  const [erroreInvio, setErroreInvio] = useState<string | null>(null);
  const [invio, setInvio] = useState(false);
  const [esito, setEsito] = useState<{ stessaFamiglia: boolean } | null>(null);
  const moduloRef = useRef<HTMLFormElement>(null);
  const invioInCorso = useRef(false);
  const prossimaChiave = useRef(1);

  const famiglia = perChi === "family";
  const padreTraMembri = famiglia ? membri.find((m) => m.role === "padre") : undefined;
  const punti = evento.showRaccoglimento ? (evento.raccoglimento ?? []) : [];

  function togliErrore(campo: string) {
    setErrori((prima) => {
      if (!(campo in prima)) return prima;
      const dopo = { ...prima };
      delete dopo[campo];
      return dopo;
    });
  }

  const campo = (nome: keyof typeof dati) => ({
    name: nome,
    value: dati[nome],
    errore: errori[nome],
    onChange: (e: { target: { value: string } }) => {
      setDati((prima) => ({ ...prima, [nome]: e.target.value }));
      togliErrore(nome);
    },
  });

  function scegli(tipo: PerChi) {
    setPerChi(tipo);
    setErrori({});
    setErroreInvio(null);
    setDati((prima) => ({
      ...prima,
      nome: tipo === "self" ? (profilo?.nome ?? "") : "",
      cognome: tipo === "self" ? (profilo?.cognome ?? "") : "",
    }));
  }

  function valida(): Record<string, string> {
    const trovati: Record<string, string> = {};
    if (!famiglia) {
      if (!dati.nome.trim()) trovati.nome = t("erroreNome");
      if (!dati.cognome.trim()) trovati.cognome = t("erroreCognome");
    }
    if (!padreTraMembri) {
      if (!dati.padreNome.trim()) trovati.padreNome = t("errorePadreNome");
      if (!dati.padreCognome.trim()) trovati.padreCognome = t("errorePadreCognome");
    }
    if (famiglia) {
      if (membri.length === 0) trovati.membri = t("erroreMembriFamiglia");
      for (const m of membri) {
        if (!m.fullName.trim()) trovati[`membro-${m.chiave}`] = t("erroreMembroNome");
      }
    }
    if (punti.length > 0 && !punto) trovati.punto = t("errorePuntoRaccolta");
    if (!dati.telefono.trim()) trovati.telefono = t("erroreTelefono");
    else if (!/^\+?[0-9]+$/.test(soloCifre(dati.telefono))) trovati.telefono = t("erroreTelefonoFormato");
    if (dati.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dati.email.trim())) {
      trovati.email = t("erroreEmailFormato");
    }
    return trovati;
  }

  async function invia(e: React.FormEvent) {
    e.preventDefault();
    if (invioInCorso.current) return;
    setErroreInvio(null);
    const trovati = valida();
    setErrori(trovati);
    if (Object.keys(trovati).length > 0) {
      // Il primo campo da correggere, dopo che gli errori sono in pagina.
      requestAnimationFrame(() => {
        const primo = moduloRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-errore] input');
        primo?.scrollIntoView({ block: "center" });
        primo?.focus({ preventScroll: true });
      });
      return;
    }

    invioInCorso.current = true;
    setInvio(true);
    const padreNome = padreTraMembri ? "" : dati.padreNome;
    const padreCognome = padreTraMembri ? "" : dati.padreCognome;
    try {
      const res = await fetch("/api/eventi/iscrizione", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(ATTESA_MASSIMA),
        body: JSON.stringify({
          eventoId: evento.id,
          nome: famiglia ? "" : dati.nome,
          cognome: famiglia ? "" : dati.cognome,
          padreNome,
          padreCognome,
          fatherName: padreNome,
          fatherSurname: padreCognome,
          telefono: soloCifre(dati.telefono),
          email: dati.email.trim() || undefined,
          note: dati.note || undefined,
          registrationType: perChi,
          familyMembers: famiglia ? membri.map(({ role, fullName }) => ({ role, fullName })) : undefined,
          raccoglimentoPunto: punto || undefined,
        }),
      });
      const risposta = await res.json().catch(() => ({}));
      if (res.ok) {
        setEsito({ stessaFamiglia: Boolean(risposta?.sameFamily) });
        onIscritto();
        return;
      }
      const messaggi: Record<string, string> = {
        duplicate: t("erroreDuplicato"),
        full: t("erroreEsaurito"),
        past: t("errorePassato"),
        rate_limit: t("erroreLimite"),
        unauthenticated: t("erroreSessione"),
        validation: t("erroreDati"),
      };
      setErroreInvio(messaggi[risposta?.errorCode] ?? t("erroreGenerico"));
    } catch {
      setErroreInvio(t("erroreRete"));
    } finally {
      invioInCorso.current = false;
      setInvio(false);
    }
  }

  function aggiungiMembro() {
    const cognome = padreTraMembri ? cognomeDa(padreTraMembri.fullName) : dati.padreCognome.trim();
    const chiave = prossimaChiave.current++;
    setMembri((prima) => [...prima, { chiave, role: "figlio", fullName: cognome }]);
    togliErrore("membri");
  }

  const etichettaRuolo = (r: Ruolo) =>
    r === "madre" ? t("ruoloMadre") : r === "padre" ? t("ruoloPadre") : t("ruoloFiglio");

  if (esito) {
    return (
      <Finestra key="esito" titolo={t("successMessage")} onChiudi={onChiudi}>
        <div role="status" className="space-y-1 text-base text-foreground">
          <p className="text-voce">
            <Testo>{evento.titolo}</Testo>
          </p>
          <p>{formattaDataEvento(evento.data, locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
          {esito.stessaFamiglia && <p className="text-muted">{t("successFamiglia")}</p>}
        </div>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Link href="/iscrizioni" onClick={onChiudi} className="btn-primary sm:flex-1">
            {t("vediMieIscrizioni")}
          </Link>
          <button type="button" onClick={onChiudi} className="btn-secondary sm:flex-1">
            {t("chiudi")}
          </button>
        </div>
      </Finestra>
    );
  }

  const passaggio = t("stepIndicator", { current: cifre(perChi ? 2 : 1, locale), total: cifre(2, locale) });

  return (
    <Finestra
      titolo={t("formTitolo")}
      sottotitolo={
        <span className="line-clamp-2">
          <Testo>{evento.titolo}</Testo>
        </span>
      }
      onChiudi={onChiudi}
    >
      {perChi === null ? (
        <>
          <p className="text-base text-muted">{passaggio}</p>
          <h3 className="font-display mb-3 text-voce text-foreground">{t("perChiIscrizione")}</h3>
          <ul className="space-y-2">
            {(
              [
                ["self", t("perMe"), t("perMeDesc")],
                ["other", t("perAltro"), t("perAltroDesc")],
                ["family", t("perFamiglia"), t("perFamigliaDesc")],
              ] as const
            ).map(([tipo, nome, spiegazione]) => (
              <li key={tipo}>
                <button
                  type="button"
                  onClick={() => scegli(tipo)}
                  className="btn-option-card flex w-full items-center gap-3 px-4 py-3 text-start"
                >
                  <span className="min-w-0 flex-1 text-base">
                    <span className="block font-bold text-foreground">{nome}</span>
                    <span className="block text-muted">{spiegazione}</span>
                  </span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-tono rtl:rotate-180" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <form ref={moduloRef} onSubmit={invia} className="space-y-6" noValidate>
          <div className="flex flex-wrap items-center justify-between gap-x-4">
            <button type="button" onClick={() => setPerChi(null)} className="btn-link min-h-11">
              <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />
              {t("tornaSceltaIscrizione")}
            </button>
            <p className="text-base text-muted">{passaggio}</p>
          </div>

          {!famiglia && (
            <fieldset>
              <legend className="mb-2 text-voce text-foreground">{t("sezionePartecipante")}</legend>
              {perChi === "self" ? (
                <p className="text-base text-foreground">
                  <strong className="[overflow-wrap:anywhere]">
                    {dati.nome} {dati.cognome}
                  </strong>{" "}
                  <span className="text-muted">({t("datiDalProfilo")})</span>
                </p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Campo etichetta={t("nome")} maxLength={100} required {...campo("nome")} />
                  <Campo etichetta={t("cognome")} maxLength={100} required {...campo("cognome")} />
                </div>
              )}
            </fieldset>
          )}

          {famiglia && (
            <fieldset>
              <legend className="mb-2 text-voce text-foreground">{t("sezioneFamiglia")}</legend>
              <ul className="space-y-4">
                {membri.map((m, i) => {
                  const numero = cifre(i + 1, locale);
                  const idRuolo = `ruolo-${m.chiave}`;
                  return (
                    <li key={m.chiave} className="border-t border-border pt-3">
                      <div className="mb-1 flex min-h-11 items-center justify-between gap-3 text-base">
                        <span className="font-bold text-foreground">{t("membroNumero", { numero })}</span>
                        {membri.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setMembri((prima) => prima.filter((x) => x.chiave !== m.chiave))}
                            aria-label={t("rimuoviMembroNumero", { numero })}
                            className="inline-flex min-h-11 items-center gap-1.5 text-danger underline underline-offset-4 hover:decoration-2"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden />
                            {t("rimuovi")}
                          </button>
                        )}
                      </div>
                      <div className="grid gap-4 sm:grid-cols-[9rem_minmax(0,1fr)]">
                        <div>
                          <label htmlFor={idRuolo} className="mb-1 block text-base text-foreground">
                            {t("ruolo")}
                          </label>
                          <select
                            id={idRuolo}
                            value={m.role}
                            onChange={(e) => {
                              const role = e.target.value as Ruolo;
                              setMembri((prima) => prima.map((x) => (x.chiave === m.chiave ? { ...x, role } : x)));
                            }}
                            className="input-field min-h-11"
                          >
                            {/* Madre e padre una volta sola: chi è già scelto non si ripropone. */}
                            {RUOLI.filter(
                              (r) => r === "figlio" || !membri.some((x) => x.chiave !== m.chiave && x.role === r)
                            ).map((r) => (
                              <option key={r} value={r}>
                                {etichettaRuolo(r)}
                              </option>
                            ))}
                          </select>
                        </div>
                        <Campo
                          etichetta={t("nomeCognome")}
                          value={m.fullName}
                          errore={errori[`membro-${m.chiave}`]}
                          maxLength={200}
                          required
                          onChange={(e) => {
                            const fullName = e.target.value;
                            setMembri((prima) => prima.map((x) => (x.chiave === m.chiave ? { ...x, fullName } : x)));
                            togliErrore(`membro-${m.chiave}`);
                          }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
              {errori.membri && <Errore>{errori.membri}</Errore>}
              {membri.length < MAX_FAMILY_MEMBERS && (
                <button type="button" onClick={aggiungiMembro} className="btn-secondary mt-3">
                  <Plus className="h-5 w-5" aria-hidden />
                  {t("aggiungiMembro")}
                </button>
              )}
            </fieldset>
          )}

          {!padreTraMembri && (
            <fieldset>
              <legend className="mb-1 text-voce text-foreground">{t("sezionePadre")}</legend>
              <p className="mb-2 text-base text-muted">{t("padreHelper")}</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <Campo etichetta={t("padreNome")} maxLength={100} required {...campo("padreNome")} />
                <Campo etichetta={t("padreCognome")} maxLength={100} required {...campo("padreCognome")} />
              </div>
            </fieldset>
          )}

          {punti.length > 0 && (
            <fieldset data-errore={errori.punto ? "" : undefined} aria-describedby={errori.punto ? "punto-errore" : undefined}>
              <legend className="mb-2 text-voce text-foreground">{t("sezioneRaccoglimento")}</legend>
              <div className="space-y-2">
                {punti.map((p) => {
                  const scelto = punto?.label === p.label && punto?.orario === p.orario;
                  return (
                    <label
                      key={`${p.label}-${p.orario}`}
                      className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-command border px-3 py-2 text-base text-foreground ${
                        scelto ? "border-2 border-tono bg-tono-velo" : "border-control bg-surface hover:border-foreground"
                      }`}
                    >
                      <input
                        type="radio"
                        name="raccoglimento"
                        checked={scelto}
                        onChange={() => {
                          setPunto(p);
                          togliErrore("punto");
                        }}
                        className="h-5 w-5 shrink-0 accent-accent"
                      />
                      <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                        <Testo>{p.label}</Testo>
                      </span>
                      <span className="shrink-0 tabular-nums">
                        {t("raccoglimentoOrarioDisplay", { orario: cifre(p.orario, locale) })}
                      </span>
                    </label>
                  );
                })}
              </div>
              {errori.punto && <Errore id="punto-errore">{errori.punto}</Errore>}
              {punto && (
                <p className="mt-2 text-base text-muted">
                  {t("raccoglimentoNote", {
                    punto: punto.label,
                    orario: t("raccoglimentoOrarioDisplay", { orario: cifre(punto.orario, locale) }),
                    referente: evento.referente || t("referenteSconosciuto"),
                  })}
                </p>
              )}
            </fieldset>
          )}

          <fieldset className="space-y-4">
            <legend className="mb-2 text-voce text-foreground">{t("sezioneContatti")}</legend>
            <Campo
              etichetta={t("telefono")}
              type="tel"
              autoComplete="tel"
              dir="ltr"
              maxLength={30}
              required
              {...campo("telefono")}
            />
            <Campo
              etichetta={t("email")}
              nota={t("emailOpzionale")}
              type="email"
              autoComplete="email"
              dir="ltr"
              maxLength={200}
              {...campo("email")}
            />
            <div>
              <label htmlFor="iscrizione-note" className="mb-1 block text-base text-foreground">
                {t("note")} <span className="text-muted">{t("noteOpzionale")}</span>
              </label>
              <textarea
                id="iscrizione-note"
                value={dati.note}
                onChange={(e) => setDati((prima) => ({ ...prima, note: e.target.value }))}
                rows={3}
                maxLength={1000}
                className="input-field"
              />
            </div>
          </fieldset>

          <div className="velo rounded-page px-4 py-3 text-base text-foreground">
            <h3 className="text-voce">{t("primaDiInviare")}</h3>
            <ul className="mt-1 list-disc space-y-1.5 ps-5">
              <li>{t("formAvviso")}</li>
              {evento.paymentDeadline && (
                <li>
                  <strong>
                    {t("paymentDeadlineBanner", {
                      date: formattaDataEvento(evento.paymentDeadline, locale, {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      }),
                    })}
                  </strong>
                </li>
              )}
              {evento.referente && <li>{t("referentePagamentoInfo", { referente: evento.referente })}</li>}
              <li>
                {tLegal.rich("eventNotice", {
                  privacy: (chunks) => (
                    <a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-link underline underline-offset-4">
                      {chunks}
                    </a>
                  ),
                })}
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            {erroreInvio && <ErroreModulo>{erroreInvio}</ErroreModulo>}
            <button type="submit" disabled={invio} className="btn-primary w-full">
              {invio ? t("invioInCorso") : t("invia")}
            </button>
          </div>
        </form>
      )}
    </Finestra>
  );
}
