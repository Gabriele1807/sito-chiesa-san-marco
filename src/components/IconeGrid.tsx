"use client";

import { useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { CopticCross } from "@/components/ornament/Ornament";
import Testo from "@/components/Testo";
import { separatore } from "@/lib/cifre";
import type { Icona } from "@/types";
import { toGDriveImageUrl } from "@/lib/gdrive";

interface Props {
  icone: Icona[];
}

export default function IconeGrid({ icone }: Props) {
  const t = useTranslations("icone");
  const locale = useLocale();
  const [categoriaFilter, setCategoriaFilter] = useState("all");
  const [posizioneFilter, setPosizioneFilter] = useState("all");

  const categorie = [...new Set(icone.map((i) => i.categoria))];
  const posizioni = [...new Set(icone.map((i) => i.posizione))];

  const filtered = icone.filter((icona) => {
    if (categoriaFilter !== "all" && icona.categoria !== categoriaFilter) return false;
    if (posizioneFilter !== "all" && icona.posizione !== posizioneFilter) return false;
    return true;
  });

  return (
    <>
      {/* Filters */}
      <div className="grid grid-cols-2 gap-3 max-[18rem]:grid-cols-1 sm:flex sm:flex-wrap sm:gap-4">
        <div className="min-w-0">
          <label htmlFor="icone-filtro-categoria" className="block text-sm font-medium text-muted mb-1.5">
            {t("filtraCategoria")}
          </label>
          <select
            id="icone-filtro-categoria"
            value={categoriaFilter}
            onChange={(e) => setCategoriaFilter(e.target.value)}
            className="input-field min-h-11 sm:w-auto sm:min-w-44"
          >
            <option value="all">{t("tutte")}</option>
            {categorie.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
        <div className="min-w-0">
          <label htmlFor="icone-filtro-posizione" className="block text-sm font-medium text-muted mb-1.5">
            {t("filtraPosizione")}
          </label>
          <select
            id="icone-filtro-posizione"
            value={posizioneFilter}
            onChange={(e) => setPosizioneFilter(e.target.value)}
            className="input-field min-h-11 sm:w-auto sm:min-w-44"
          >
            <option value="all">{t("tutte")}</option>
            {posizioni.map((pos) => (
              <option key={pos} value={pos}>{pos}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Le immagini sono il contenuto: griglia fitta, nome e posto sotto. */}
      <ul className="grid grid-cols-2 gap-x-4 gap-y-6 max-[18rem]:grid-cols-1 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
        {filtered.map((icona) => (
          <li key={icona.id}>
            <Link
              href={`/icone/${icona.slug}`}
              className="group block focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-gold"
            >
              <span className="flex aspect-[4/5] items-center justify-center overflow-hidden border border-control bg-tono-velo">
                {icona.immagini?.[0] ? (
                  <img
                    src={toGDriveImageUrl(icona.immagini[0])}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <CopticCross className="h-14 w-14 text-tono" />
                )}
              </span>
              <span className="mt-2 block [overflow-wrap:anywhere]">
                <span
                  role="heading"
                  aria-level={2}
                  className="font-display block text-voce text-foreground underline decoration-control decoration-1 underline-offset-4 group-hover:text-tono group-hover:decoration-2"
                >
                  <Testo>{icona.nomeSanto}</Testo>
                </span>
                <span className="block text-base text-muted">
                  <Testo>{icona.categoria}</Testo>
                  {separatore(locale)}
                  <Testo>{icona.posizione}</Testo>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {filtered.length === 0 && (
        <p className="empty-state">{icone.length === 0 ? t("statoVuoto") : t("nessunRisultato")}</p>
      )}
    </>
  );
}
