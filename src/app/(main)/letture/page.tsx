import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { getLocale, getTranslations } from "next-intl/server";
import { CalendarRange } from "lucide-react";
import SectionHeading from "@/components/ornament/SectionHeading";
import SectionVisibilityGate from "@/components/SectionVisibilityGate";
import BarraLettura, { CorpoTesto, SchermoAcceso } from "@/components/letture/BarraLettura";
import CambioGiorno from "@/components/letture/CambioGiorno";
import IconaGiorno from "@/components/letture/IconaGiorno";
import TitoloScheda from "@/components/letture/TitoloScheda";
import SezioneLetture from "@/components/letture/SezioneLetture";
import {
  formatCoptic,
  formatGregorian,
  formatNumber,
  localized,
  monthLabel,
} from "@/components/calendario/format";
import { separatore } from "@/lib/cifre";
import { getCalendarConfigSafe, CALENDARIO_TIMEOUT_MS } from "@/lib/calendario-data";
import { gregorianToJdn, isoKeyOfJdn, jdnToGregorian } from "@/lib/calendario/jdn";
import { parseDateParam } from "@/lib/calendario/params";
import { resolveLiturgicalDay } from "@/lib/calendario/resolver";
import { localJdn } from "@/lib/calendario/tz";
import { nataleJdn } from "@/lib/letture/chiave";
import { NATIVITY_NAME } from "@/lib/calendario/rules";
import { indiceLetture } from "@/lib/letture/indice";
import { letturePerGiorno } from "@/lib/letture/letture";
import { numeriRiferimento } from "@/lib/letture/riferimenti";
import { CALENDARIO_SECTION_ID } from "@/lib/mongo/calendario";
import { buildPageMetadata } from "@/lib/seo/metadata";

/** «Oggi» è il giorno civile della chiesa, qualunque sia il fuso del visitatore. */
const FUSO = "Europe/Rome";

interface Props {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

/** La data nel titolo distingue le schede e fa annunciare il cambio di giorno ai lettori di schermo. */
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const [base, t, locale, params] = await Promise.all([
    buildPageMetadata("letture", "titolo", "sottotitolo", "/letture"),
    getTranslations("letture"),
    getLocale(),
    searchParams,
  ]);
  const { jdn } = giornoRichiesto(params.data);
  return { ...base, title: `${t("titolo")}: ${formatGregorian(jdnToGregorian(jdn), locale, true)}` };
}

function giornoRichiesto(data: string | string[] | undefined) {
  const oggi = localJdn(new Date().getTime(), FUSO);
  const richiesto = parseDateParam(data);
  const [anno, mese, giornoMese] = (richiesto ?? isoKeyOfJdn(oggi)).split("-").map(Number);
  return { oggi, richiesto, jdn: gregorianToJdn(anno, mese, giornoMese) };
}

export default async function LetturePage({ searchParams }: Props) {
  await connection();
  const [t, tCal, locale, params, { data: config }] = await Promise.all([
    getTranslations("letture"),
    getTranslations("calendario"),
    getLocale(),
    searchParams,
    getCalendarConfigSafe(),
  ]);

  const { oggi, richiesto, jdn } = giornoRichiesto(params.data);
  const info = resolveLiturgicalDay(jdn, config);
  const giorno = letturePerGiorno(jdn, locale === "ar" ? "ar" : "it");
  const domani = letturePerGiorno(jdn + 1);
  const data = (j: number, conGiorno = true) => formatGregorian(jdnToGregorian(j), locale, conGiorno);
  // Sempre con la data: in una scheda lasciata aperta oltre mezzanotte «/letture»
  // porterebbe a un altro giorno.
  const href = (j: number) => `/letture?data=${isoKeyOfJdn(j)}`;

  // Feste, domenica del mese e tempo liturgico, come nel calendario.
  // Il Natale nel calendario dipende da una regola dell'admin: qui le letture
  // sono comunque quelle del 7 gennaio, quindi la festa va sempre nominata.
  const feste = info.feasts.map((f) => localized(f.name, locale));
  if (jdn === nataleJdn(info.coptic.year) && !info.feasts.some((f) => f.id === "natale")) {
    feste.unshift(localized(NATIVITY_NAME, locale));
  }
  const titoli = [
    ...feste,
    ...(info.sundayOfMonth !== null
      ? [tCal("domenicaDelMese", {
            n: formatNumber(info.sundayOfMonth, locale),
            mese: monthLabel(info.coptic.month, locale),
          })]
      : []),
    ...(info.season ? [tCal(`stagioni.${info.season}`)] : []),
  ];

  const sep = separatore(locale);
  const voce = (v: ReturnType<typeof indiceLetture>[number]) => ({
    id: v.id,
    nome: t(`${v.gruppo}.${v.nome}`) + (v.vigiliaDi ? `${sep}${t(`vigilie.${v.vigiliaDi}`)}` : ""),
    riferimento: v.riferimenti
      .map((r) => `${t(`libri.${r.libro}`)} ${numeriRiferimento(r, locale)}`)
      .join(separatore(locale)),
    daVerificare: v.daVerificare,
  });
  const voci = giorno ? indiceLetture(giorno.sezioni).map(voce) : [];
  // La barra segue anche la seconda serie, detta per nome.
  const vociAltre = giorno?.alternativa
    ? indiceLetture(giorno.alternativa.sezioni)
        .map(voce)
        .map((v) => ({ ...v, nome: `${v.nome}${sep}${t("barra.altraSerie")}` }))
    : [];
  const vespriDomani = domani?.sezioni.some((s) => s.id === "vespri");
  const quando = (nome: string) =>
    nome === "vespri"
      ? t("vespriQuando", { data: data(jdn - 1) })
      : nome === "vespri-sera"
        ? t("seraSpiega")
        : undefined;

  // Ai limiti del calendario (anni 1 e 9999) il giorno accanto non ha un indirizzo valido.
  const esiste = (j: number) => Boolean(parseDateParam(isoKeyOfJdn(j)));
  const freccia =
    "text-foreground/80 hover:bg-surface-2 hover:text-foreground inline-flex min-h-11 items-center gap-1.5 px-2 text-[0.9375rem] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold";

  return (
    <SectionVisibilityGate
      sectionId={CALENDARIO_SECTION_ID}
      title={t("titolo")}
      timeoutMs={CALENDARIO_TIMEOUT_MS}
    >
      <CorpoTesto />
      <TitoloScheda titolo={`${t("titolo")}: ${data(jdn)}`} />
      <SchermoAcceso />
      <div className="mx-auto max-w-3xl">
        <SectionHeading as="h1" title={t("titolo")} rubric={t("rubrica")} />

        <div className="pt-6">
          <p className="font-display text-foreground text-[1.625rem] leading-tight font-medium first-letter:uppercase sm:text-[2rem]">
            {data(jdn)}
          </p>
          <p className="text-foreground/75 mt-1">
            {formatCoptic(info.coptic, locale, tCal("annoMartiri"))}
          </p>
          {titoli.length > 0 && (
            <p className={`mt-1 ${feste.length ? "text-accent font-medium" : "text-foreground/75"}`}>
              {titoli.join(separatore(locale))}
            </p>
          )}
        </div>

        <nav
          aria-label={t("giornoLabel")}
          className="border-border mt-5 flex flex-wrap items-center justify-between border-y"
        >
          {esiste(jdn - 1) && (
            <Link href={href(jdn - 1)} className={`${freccia} -ms-2`}>
              <IconaGiorno verso="prima" />
              {t("giornoPrima")}
            </Link>
          )}
          <Link
            href={`/calendario?data=${isoKeyOfJdn(jdn)}`}
            className={`${freccia} text-accent max-sm:order-last max-sm:border-border max-sm:w-full max-sm:justify-center max-sm:border-t`}
          >
            <CalendarRange className="h-4 w-4" aria-hidden />
            {t("scegliGiorno")}
          </Link>
          {esiste(jdn + 1) && (
            <Link href={href(jdn + 1)} className={`${freccia} -me-2`}>
              {t("giornoDopo")}
              <IconaGiorno verso="dopo" />
            </Link>
          )}
        </nav>
        {jdn === oggi && (
          <CambioGiorno iso={isoKeyOfJdn(oggi)} timeZone={FUSO} fisso={Boolean(richiesto)} />
        )}
        {jdn !== oggi && (
          <p className="pt-3">
            <Link href="/letture" className="btn-link inline-flex min-h-11 items-center">
              {t("vaiOggi")}
            </Link>
          </p>
        )}

        {!giorno ? (
          <p className="empty-state mt-8">{t("nonDisponibili")}</p>
        ) : (
          <>
            {giorno.alternativa && (
              <div className="border-border mt-6 border-b pb-5">
                <p className="rubric">{t("verifica.titolo")}</p>
                <p className="text-foreground/80 mt-1 max-w-[60ch] text-[0.9375rem] leading-relaxed">
                  {t("verifica.giorno")}. {t(`motivi.${giorno.alternativa.motivo}`)}{" "}
                  <a href="#altra-serie" className="btn-link">
                    {t("verifica.giornoVai")}
                  </a>
                </p>
              </div>
            )}

            <nav aria-label={t("indice")} className="pt-6">
              <ol className="divide-border divide-y">
                {voci.map((v) => (
                  <li key={v.id}>
                    <a
                      href={`#${v.id}`}
                      className="text-foreground hover:text-accent flex min-h-11 flex-wrap items-baseline justify-between gap-x-4 py-2.5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold"
                    >
                      <span className="font-medium">{v.nome}</span>
                      <span className="text-foreground/75 text-[0.9375rem]">
                        <bdi>{v.riferimento}</bdi>
                        {v.daVerificare && <span className="text-accent">{sep + t("verificaBreve")}</span>}
                      </span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <div id="letture-area">
            {/* `key`: cambiando giorno le letture tornano chiuse. */}
            <div id="letture-testo" key={jdn}>
              {giorno.sezioni.map((s) => (
                <SezioneLetture key={s.id} sezione={s} quando={quando(s.nome)} />
              ))}

              {vespriDomani && esiste(jdn + 1) && (
                <p className="border-border text-foreground/80 mt-12 border-t pt-5 text-[0.9375rem]">
                  {t("vespriStasera")}{" "}
                  <Link href={`${href(jdn + 1)}#vespri`} className="btn-link">
                    {t("vespriVai", { data: data(jdn + 1) })}
                  </Link>
                </p>
              )}
            </div>
            {giorno.alternativa && (
              <section
                key={`altra-${jdn}`}
                id="altra-serie"
                aria-labelledby="altra-serie-t"
                className="border-border mt-14 scroll-mt-20 border-t pt-6"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h2
                    id="altra-serie-t"
                    className="font-display text-foreground text-[1.625rem] leading-tight font-medium sm:text-[2rem]"
                  >
                    {t("verifica.altraSerie")}
                  </h2>
                  <p className="rubric">{t("verifica.titolo")}</p>
                </div>
                <p className="text-foreground/75 mt-1 text-[0.9375rem]">
                  {t("verifica.altraSerieSpiega")}
                </p>
                {giorno.alternativa.sezioni.map((s) => (
                  <SezioneLetture key={s.id} sezione={s} quando={quando(s.nome)} livello={3} />
                ))}
              </section>
            )}
            </div>
            <p className="text-foreground/70 mt-10 text-sm">{t("fonti")}</p>
            {/* `key`: a ogni giorno la barra riparte e apre la lettura indicata dall'indirizzo. */}
            <BarraLettura
              key={jdn}
              areaId="letture-area"
              voci={[...voci, ...vociAltre].map(({ id, nome, riferimento }) => ({ id, nome, riferimento }))}
            />
          </>
        )}
      </div>
    </SectionVisibilityGate>
  );
}
