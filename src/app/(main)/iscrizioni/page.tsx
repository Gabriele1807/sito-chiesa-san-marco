"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useAuth } from "@/components/auth/AuthContext";
import { CalendarDays, MapPin, ClipboardList, LogIn, User, UserRound, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";
import SectionHeading from "@/components/ornament/SectionHeading";

interface IscrizioneArricchita {
  _id?: string;
  eventoId: string;
  eventoTitolo: string;
  eventoData: string | null;
  eventoLuogo: string | null;
  eventoReferente?: string | null;
  nome: string;
  cognome: string;
  padreNome: string;
  padreCognome: string;
  telefono: string;
  email?: string;
  note?: string;
  registrationType?: "self" | "other" | "family";
  familyMembers?: Array<{ role: "madre" | "padre" | "figlio"; fullName: string }>;
  createdByNome?: string;
  createdByCognome?: string;
  createdByEmail?: string;
  createdAt?: string;
}

export default function IscrizioniPage() {
  const t = useTranslations("iscrizioni");
  const tAuth = useTranslations("auth");

  function getRegistrationTypeInfo(
    type?: "self" | "other" | "family"
  ): { label: string; icon: LucideIcon; classes: string } {
    switch (type) {
      case "other":
        return { label: t("iscrizionePerAltro"), icon: UserRound, classes: "badge-tipo-altro" };
      case "family":
        return { label: t("iscrizionePerFamiglia"), icon: Users, classes: "badge-neutral" };
      default:
        return { label: t("iscrizionePerMe"), icon: User, classes: "badge-tipo-self" };
    }
  }
  const { type, loading: authLoading } = useAuth();
  const isAuthenticated = type === "user" || type === "admin";

  const [iscrizioni, setIscrizioni] = useState<IscrizioneArricchita[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    async function fetchIscrizioni() {
      try {
        const res = await fetch("/api/auth/iscrizioni");
        const data = await res.json();
        if (data.success) {
          setIscrizioni(data.iscrizioni ?? []);
        } else {
          setError(t("erroreCaricamento"));
        }
      } catch {
        setError(t("erroreCaricamento"));
      } finally {
        setLoading(false);
      }
    }

    fetchIscrizioni();
  }, [isAuthenticated, authLoading, t]);

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString("it-IT", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  function formatCreatedAt(dateStr: string) {
    return new Date(dateStr).toLocaleDateString("it-IT", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  // Stato non loggato
  if (!authLoading && !isAuthenticated) {
    return (
      <div className="space-y-8">
        <div>
          <SectionHeading as="h1" title={t("titolo")} description={t("sottotitolo")} />
        </div>
        <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in-up [animation-delay:200ms]">
          <LogIn className="mb-4 h-8 w-8 text-accent" aria-hidden />
          <h2 className="font-display text-[1.75rem] font-medium text-foreground mb-2">{t("accessoNecessario")}</h2>
          <p className="text-foreground/60 max-w-sm leading-relaxed mb-6">
            {t("messaggioAccesso")}
          </p>
          <Link
            href="/eventi"
            className="btn-secondary text-sm"
          >
            {tAuth("userMenuLogin")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <SectionHeading as="h1" title={t("titolo")} description={t("sottotitolo")} />
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-16 animate-fade-in">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-foreground/60">{t("caricamento")}</p>
          </div>
        </div>
      )}

      {/* Errore */}
      {!loading && error && (
        <div className="bg-danger/10 border border-danger/20 rounded-[2px] p-6 text-center animate-fade-in">
          <p className="text-danger text-sm">{error}</p>
        </div>
      )}

      {/* Nessuna iscrizione */}
      {!loading && !error && iscrizioni.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in-up [animation-delay:200ms]">
          <ClipboardList className="mb-4 h-8 w-8 text-accent/70" aria-hidden />
          <h2 className="font-display text-[1.5rem] text-foreground mb-2">{t("nessunaIscrizione")}</h2>
          <p className="text-foreground/65 text-[0.9375rem] max-w-sm leading-relaxed mb-6">
            {t("nessunaIscrizioneDesc")}
          </p>
          <Link href="/eventi" className="btn-primary text-sm">
            {t("scopriEventi")}
          </Link>
        </div>
      )}

      {/* Lista iscrizioni */}
      {!loading && !error && iscrizioni.length > 0 && (
        <div className="grid gap-5">
          {iscrizioni.map((isc, index) => {
            const registrationTypeInfo = getRegistrationTypeInfo(isc.registrationType as "self" | "other" | "family");

            return (
              <div
                key={isc._id ?? index}
                className="page-panel overflow-hidden"
              >
                {/* Header card evento */}
                <div className="mx-5 border-b border-foreground/12 pt-4 pb-3 flex items-baseline justify-between flex-wrap gap-3">
                  <h3 className="font-display text-xl text-foreground truncate pe-4">
                    {isc.eventoTitolo}
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className={`${registrationTypeInfo.classes} flex-shrink-0`}>
                      <registrationTypeInfo.icon className="h-3.5 w-3.5" aria-hidden /> {registrationTypeInfo.label}
                    </span>
                    {isc.createdAt && (
                      <span className="text-foreground/60 text-sm shrink-0">
                        {t("iscrittoIl")} {formatCreatedAt(isc.createdAt)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Dettagli */}
                <div className="px-5 py-4 space-y-3">
                  {/* Info evento */}
                  <div className="flex flex-wrap gap-4 text-sm text-foreground/60">
                    {isc.eventoData && (
                      <span className="flex items-center gap-1.5">
                        <CalendarDays className="w-3.5 h-3.5 text-accent" />
                        {formatDate(isc.eventoData)}
                      </span>
                    )}
                    {isc.eventoLuogo && (
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-accent" />
                        {isc.eventoLuogo}
                      </span>
                    )}
                  </div>

                  {/* Dati iscrizione */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-foreground/60">
                        {t("partecipante")}
                      </p>
                      <p className="font-display text-lg text-foreground">
                        {isc.nome} {isc.cognome}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-foreground/60">
                        {t("padre")}
                      </p>
                      <p className="text-sm font-medium text-foreground/70">
                        {isc.padreNome} {isc.padreCognome}
                      </p>
                    </div>
                  </div>

                  {isc.eventoReferente && (
                    <div className="rounded-[2px] border border-warning/30 bg-warning/10 px-3 py-3">
                      <p className="text-sm font-medium text-warning/80">
                        {t("referenteLabel")}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-foreground">
                        {isc.eventoReferente}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-foreground/80">
                        {t("referentePagamentoInfo", { referente: isc.eventoReferente })}
                      </p>
                    </div>
                  )}

                  {(isc.telefono || isc.email) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-border">
                      {isc.telefono && (
                        <div className="space-y-1">
                          <p className="text-sm font-medium text-foreground/60">
                            {t("telefono")}
                          </p>
                          <p className="text-sm text-foreground/70">{isc.telefono}</p>
                        </div>
                      )}
                      {isc.email && (
                        <div className="space-y-1">
                          <p className="text-sm font-medium text-foreground/60">
                            {t("email")}
                          </p>
                          <p className="text-sm text-foreground/70 break-all">{isc.email}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {isc.note && (
                    <div className="border-t border-foreground/10 pt-3">
                      <p className="text-sm text-foreground/70 italic">{isc.note}</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
