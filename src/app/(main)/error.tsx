"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useTranslations } from "next-intl";
import SectionHeading from "@/components/ornament/SectionHeading";

/** Errore imprevisto in una pagina pubblica: barra e indice restano usabili. */
export default function ErrorePagina({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  const t = useTranslations("errorePagina");

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert">
      <SectionHeading as="h1" testata={false} title={t("titolo")} description={t("testo")} />
      <div className="mt-6 flex flex-wrap gap-2">
        <button type="button" onClick={() => retry()} className="btn-primary">
          {t("riprova")}
        </button>
        <Link href="/" className="btn-secondary">
          {t("home")}
        </Link>
      </div>
    </div>
  );
}
