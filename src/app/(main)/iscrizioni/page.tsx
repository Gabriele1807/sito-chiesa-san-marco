"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useAuth } from "@/components/auth/AuthContext";
import SectionHeading from "@/components/ornament/SectionHeading";
import { ErroreModulo } from "@/components/moduli/Campo";
import ElencoIscrizioni, { useIscrizioni } from "@/components/eventi/Iscrizioni";

export default function IscrizioniPage() {
  const t = useTranslations("iscrizioni");
  const tAuth = useTranslations("auth");
  const { type, loading, setShowLoginModal } = useAuth();
  const ospite = !loading && type === "guest";
  const risposta = useIscrizioni(!loading && type !== "guest");

  return (
    <>
      <SectionHeading as="h1" testata={false} title={t("titolo")} description={t("sottotitolo")} />

      {ospite ? (
        <section aria-labelledby="iscrizioni-accesso" className="velo mt-6 max-w-[44rem] rounded-page p-4 sm:p-6">
          <h2 id="iscrizioni-accesso" className="section-title">
            {t("accessoNecessario")}
          </h2>
          <p className="mt-2 text-base text-foreground">{t("messaggioAccesso")}</p>
          <button type="button" onClick={() => setShowLoginModal(true)} className="btn-primary mt-4 max-sm:w-full">
            {tAuth("userMenuLogin")}
          </button>
        </section>
      ) : risposta.stato === "attesa" ? (
        <p role="status" className="py-10 text-base text-muted">
          {t("caricamento")}
        </p>
      ) : risposta.stato === "errore" ? (
        <div className="mt-6 max-w-[44rem]">
          <ErroreModulo>{t("erroreCaricamento")}</ErroreModulo>
        </div>
      ) : risposta.iscrizioni.length === 0 ? (
        <div className="py-8">
          <h2 className="text-voce text-foreground">{t("nessunaIscrizione")}</h2>
          <p className="mt-1 text-base text-muted">{t("nessunaIscrizioneDesc")}</p>
          <Link href="/eventi" className="btn-primary mt-4">
            {t("scopriEventi")}
          </Link>
        </div>
      ) : (
        <ElencoIscrizioni iscrizioni={risposta.iscrizioni} completo />
      )}
    </>
  );
}
