import Link from "next/link";
import Image from "next/image";
import { getTranslations, getLocale } from "next-intl/server";
import type { Metadata } from "next";
import CategorieHome from "@/components/CategorieHome";
import { getPreghiere, getEventi, getOrari } from "@/lib/db";
import AvvisiHomeSection from "@/components/avvisi/AvvisiHomeSection";
import NextCelebrationCard from "@/components/NextCelebrationCard";
import CalendarioHomeCard from "@/components/calendario/CalendarioHomeCard";
import OrariTable from "@/components/OrariTable";
import YouTubeLiveSection from "@/components/YouTubeLiveSection";
import { getAllSectionVisibilities } from "@/lib/mongo/visibility";
import { accessForRole } from "@/lib/section-access-client";
import { getHiddenKeys, getLegalEntity } from "@/lib/site-content/data";
import { buildPageMetadata, siteUrl, SITE_NAME } from "@/lib/seo/metadata";
import { buildChurchJsonLd } from "@/lib/seo/church-jsonld";
import { CopticCross } from "@/components/ornament/Ornament";
import SectionHeading from "@/components/ornament/SectionHeading";
import Testo from "@/components/Testo";
import { localized } from "@/components/calendario/format";
import { getCalendarConfigSafe } from "@/lib/calendario-data";
import { resolveLiturgicalDay } from "@/lib/calendario/resolver";
import { localJdn, startOfDayInstant } from "@/lib/calendario/tz";
import { separatore } from "@/lib/cifre";
import { FUSO_CHIESA } from "@/lib/next-celebration";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("home", "heroTitle", "heroSubtitle", "/");
}

export default async function HomePage() {
  const [t, tOrari, tCommon, locale, preghiere, eventi, orari, entity, hiddenKeys, visibilita, tCal, { data: calendario }] = await Promise.all([
    getTranslations("home"),
    getTranslations("orari"),
    getTranslations("common"),
    getLocale(),
    getPreghiere(),
    getEventi(),
    getOrari(),
    getLegalEntity(),
    getHiddenKeys(),
    // Se il database non risponde le sezioni si considerano visibili.
    getAllSectionVisibilities().catch(() => []),
    getTranslations("calendario"),
    getCalendarConfigSafe(),
  ]);
  const chiuseAgliOspiti = visibilita
    .map((v) => v.sectionId)
    .filter((id) => accessForRole(visibilita, id, "guest") !== "full");

  const churchJsonLd = buildChurchJsonLd({
    siteUrl: siteUrl(),
    name: SITE_NAME,
    entity,
    orari,
    hiddenKeys,
  });

  const now = new Date();
  // Il giorno è quello di Milano: il server lavora in UTC e dopo mezzanotte
  // sarebbe ancora fermo al giorno prima.
  const oggiJdn = localJdn(now.getTime(), FUSO_CHIESA);
  const inizioOggi = startOfDayInstant(oggiJdn, FUSO_CHIESA);
  // "Prossimi eventi": solo quelli non ancora finiti, dal più vicino.
  const prossimiEventi = eventi
    .filter((ev) => {
      const end = new Date(ev.dataFine || ev.data).getTime();
      return Number.isNaN(end) || end >= inizioOggi;
    })
    .sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime());
  const dateLocale = locale === "ar" ? "ar-EG" : "it-IT";
  const dataEvento = (data: string, opzioni: Intl.DateTimeFormatOptions) =>
    new Date(data).toLocaleDateString(dateLocale, { timeZone: FUSO_CHIESA, ...opzioni });

  // Feste o tempo liturgico attorno a oggi: il browser mostra quello del
  // giorno copto in corso, che cambia al tramonto.
  const ricorrenze = Object.fromEntries(
    [-1, 0, 1, 2].flatMap((k) => {
      const info = resolveLiturgicalDay(oggiJdn + k, calendario);
      const testo =
        info.feasts.map((f) => localized(f.name, locale)).join(separatore(locale)) ||
        (info.season ? tCal(`stagioni.${info.season}`) : "");
      return testo ? [[oggiJdn + k, testo]] : [];
    })
  );

  return (
    <>
      {/* Dati strutturati schema.org (Church): non è uno script eseguibile,
          quindi la CSP non richiede il nonce. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(churchJsonLd).replace(/</g, "\\u003c") }}
      />
      {/* COPERTINA: il logo della chiesa così com'è accanto al titolo, bassa
          abbastanza da lasciare la risposta nella prima schermata. */}
      <section aria-labelledby="home-title" className="fascia flex items-center gap-4 pt-4 pb-4 sm:gap-7 sm:pt-7 sm:pb-7">
        <Image
          src="/logo-san-marco.png"
          alt={tCommon("logoAlt")}
          width={996}
          height={978}
          priority
          sizes="(min-width: 640px) 128px, 72px"
          className="h-auto w-18 shrink-0 sm:w-32"
        />
        <div className="min-w-0">
          <h1 id="home-title" className="font-display text-foreground text-[1.5rem] leading-[1.2] rtl:text-[1.75rem] rtl:leading-[1.35] sm:text-titolo">
            {t("heroTitle")}
          </h1>
          <p className="text-muted mt-1.5 hidden max-w-[62ch] text-base sm:block">{t("heroSubtitle")}</p>
        </div>
      </section>

      {/* OGGI: prossima celebrazione e giorno copto */}
      <div className="mt-4 grid gap-3 sm:mt-6 sm:gap-4 md:grid-flow-col md:auto-cols-fr">
        <NextCelebrationCard orari={orari} adesso={now.getTime()} />
        <CalendarioHomeCard
          iniziale={{ now: now.getTime(), timeZone: FUSO_CHIESA }}
          localita={calendario.location}
          ricorrenze={ricorrenze}
          nascosto={chiuseAgliOspiti.includes("calendario")}
        />
      </div>

                  {/*
                  CTA iscrizione all'evento attivo disattivata temporaneamente.
                  Il blocco resta pronto per essere riattivato decommentandolo.

                  <Link
                    href="/eventi"
                    className="group relative overflow-hidden rounded-2xl border-2 border-accent/40 bg-gradient-to-br from-accent/15 to-accent/5 p-4 transition-all hover:border-accent hover:shadow-lg hover:from-accent/20 hover:to-accent/10"
                  >
                    <div className="absolute inset-0 bg-accent/0 transition-colors group-hover:bg-accent/5" />
                    <div className="relative space-y-3">
                      {eventi.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">
                            {t("nextEventTitle")}
                          </p>
                          <div className="flex items-start gap-3">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent/20">
                              <CalendarDays className="h-5 w-5 text-accent" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="line-clamp-1 text-sm font-bold text-foreground">
                                {eventi[0].titolo}
                              </p>
                              <p className="text-xs text-foreground/60">
                                {new Date(eventi[0].data).toLocaleDateString(dateLocale, {
                                  weekday: "short",
                                  day: "numeric",
                                  month: "short",
                                })}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                      <button
                        className="w-full rounded-lg bg-accent/90 px-3 py-2.5 text-center text-sm font-bold text-white transition-all group-hover:bg-accent"
                        aria-label={eventi.length > 0 ? t("eventiActionCta") : t("eventiOverviewCta")}
                      >
                        {eventi.length > 0 ? t("eventiActionCta") : t("eventiOverviewCta")}
                      </button>
                    </div>
                  </Link>
                  */}

      {/* AVVISI (solo se presenti) */}
      <AvvisiHomeSection />

      {/* LE SEZIONI: l'indice in apertura, con gli emblemi a penna */}
      <div className="mt-8 sm:mt-10">
        <CategorieHome label={t("quickAccessTitle")} chiuseAgliOspiti={chiuseAgliOspiti} />
      </div>

      {/* ORARI E DIRETTE */}
      <section id="orari" data-tono="indaco" className="mt-10 sm:mt-14">
        <SectionHeading title={tOrari("titolo")} description={tOrari("sottotitolo")} className="mb-3" />
        {/* <Link href="/video-corsi" className="btn-secondary w-full justify-center sm:w-auto">
            {tContatti("youtubeSezione")}
          </Link> */}

        <div className="grid min-w-0 items-start gap-10 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <OrariTable
            orari={orari}
            adesso={now.getTime()}
            labels={{
              oggi: tOrari("oggi"),
              prossima: tOrari("prossima"),
              vuoto: t("noCelebration"),
            }}
          />
          <div id="live" className="min-w-0">
            <YouTubeLiveSection channelUrl={entity.youtubeUrl} />
          </div>
        </div>
      </section>

      {/* EVENTI E PREGHIERE */}
      <div className="mt-12 grid grid-cols-1 gap-x-12 gap-y-10 sm:mt-16 lg:grid-cols-[1.2fr_1fr]">
        <section data-tono="verderame" aria-labelledby="home-eventi">
          <SectionHeading
            id="home-eventi"
            title={t("prossimiEventi")}
            action={
              <Link href="/eventi" className="btn-link inline-flex min-h-11 items-center">
                {t("vediTutti")}
              </Link>
            }
          />
          {prossimiEventi.length === 0 ? (
            <p className="py-6 text-base text-muted">
              {t("nessunEvento")}. {t("controllaPiuTardi")}
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {prossimiEventi.slice(0, 3).map((ev, index) => (
                <li key={ev.id ?? ev.slug ?? `evento-${index}`}>
                  <Link href="/eventi" className="group flex items-center gap-4 py-3">
                    <span className="flex w-16 shrink-0 flex-col items-center rounded-page bg-tono-velo py-1.5 text-tono">
                      <span className="font-display text-[1.75rem] leading-none">
                        {dataEvento(ev.data, { day: "numeric" })}
                      </span>
                      <span className="text-sm">{dataEvento(ev.data, { month: "short" })}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 font-display text-voce text-foreground group-hover:underline">
                        <Testo>{ev.titolo}</Testo>
                      </span>
                      {ev.luogo && (
                        <span className="block text-base text-muted">
                          <Testo>{ev.luogo}</Testo>
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="home-preghiere">
          <SectionHeading
            id="home-preghiere"
            title={t("ultimePreghiere")}
            action={
              <Link href="/preghiere" className="btn-link inline-flex min-h-11 items-center">
                {t("vediTutte")}
              </Link>
            }
          />
          {preghiere.length === 0 ? (
            <p className="py-6 text-base text-muted">{t("nessunaPreghiera")}</p>
          ) : (
            <ul className="divide-y divide-border">
              {preghiere.slice(0, 3).map((p, index) => (
                <li key={p.id ?? p.slug ?? `preghiera-${index}`}>
                  <Link href="/preghiere" className="group flex items-baseline gap-3 py-3">
                    <CopticCross className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-tono" />
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 font-display text-voce text-foreground group-hover:underline">
                        <Testo>{p.titolo}</Testo>
                      </span>
                      {p.categoria && (
                        <span className="block text-base text-muted">
                          <Testo>{p.categoria}</Testo>
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
