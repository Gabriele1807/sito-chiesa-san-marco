import { useLocale, useTranslations } from "next-intl";
import { separatore } from "@/lib/cifre";
import type { Sezione } from "@/lib/letture/tipi";
import TestoLettura, { useNomeRiferimento } from "./TestoLettura";

/** Vespri, Mattutino, Liturgia o un'ora della Settimana Santa. */
export default function SezioneLetture({
  sezione,
  quando,
  livello = 2,
}: {
  sezione: Sezione;
  /** Quando si celebra, se non è ovvio (i Vespri sono la sera prima). */
  quando?: string;
  livello?: 2 | 3;
}) {
  const t = useTranslations("letture");
  const nome = useNomeRiferimento();
  const sep = separatore(useLocale());
  const Titolo = livello === 2 ? "h2" : "h3";
  return (
    <section id={sezione.id} aria-labelledby={`${sezione.id}-t`} className="scroll-mt-20 pt-10">
      <div className="text-border rule-double" aria-hidden />
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pt-5">
        <Titolo
          id={`${sezione.id}-t`}
          className="font-display text-foreground text-[1.625rem] leading-tight font-medium sm:text-[2rem]"
        >
          {t(`sezioni.${sezione.nome}`)}
        </Titolo>
        {sezione.vigiliaDi && <p className="rubric">{t(`vigilie.${sezione.vigiliaDi}`)}</p>}
      </div>
      {(quando || sezione.vigiliaDi) && (
        <p className="text-foreground/75 mt-1 text-[0.9375rem]">{quando ?? t("vigiliaSpiega")}</p>
      )}
      {sezione.profezie.length > 0 && (
        <div className="mt-4 max-w-[60ch] text-[0.9375rem] leading-relaxed">
          <p className="text-foreground">
            {sezione.nome !== "profezie" && <span className="rubric me-2">{t("profezie")}</span>}
            {sezione.profezie.map((rif, i) => (
              <span key={i}>
                {i > 0 && sep}
                <bdi className="whitespace-nowrap">{nome(rif)}</bdi>
              </span>
            ))}
          </p>
          <p className="text-foreground/70 mt-1 text-sm">{t("profezieSpiega")}</p>
          {(sezione.profezieAltre || sezione.profezieUnaFonte) && (
            <p className="text-foreground/80 mt-2">
              <span className="rubric me-2">{t("verifica.titolo")}</span>
              {sezione.profezieUnaFonte && t("verifica.unaFonte")}
              {sezione.profezieAltre && (
                <>
                  {t("verifica.altra")}: <bdi>{sezione.profezieAltre.map(nome).join(sep)}</bdi>
                </>
              )}
            </p>
          )}
        </div>
      )}
      {sezione.letture.map((l) => (
        <TestoLettura key={l.id} lettura={l} livello={livello === 2 ? 3 : 4} />
      ))}
    </section>
  );
}
