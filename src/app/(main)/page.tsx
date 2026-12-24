﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿import Link from "next/link";
import Image from "next/image";
import { getTranslations, getLocale } from "next-intl/server";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import type { Metadata } from "next";
import CategorieHome from "@/components/CategorieHome";
import HashLink from "@/components/HashLink";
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

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("home", "heroTitle", "heroSubtitle", "/");
}

export default async function HomePage() {
  const [t, tOrari, tCommon, locale, preghiere, eventi, orari, entity, hiddenKeys, visibilita] = await Promise.all([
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
  // "Prossimi eventi": solo quelli non ancora finiti, dal più vicino.
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const prossimiEventi = eventi
    .filter((ev) => {
      const end = new Date(ev.dataFine || ev.data).getTime();
      return Number.isNaN(end) || end >= startOfToday;
    })
    .sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime());
  const dateLocale = locale === "ar" ? "ar-EG" : "it-IT";
  const dateStr = now.toLocaleDateString(dateLocale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-0">
      {/* Dati strutturati schema.org (Church): non è uno script eseguibile,
          quindi la CSP non richiede il nonce. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(churchJsonLd).replace(/</g, "\\u003c") }}
      />
      {/* COPERTINA: sul tavolo, il logo della chiesa così com'è accanto al
          titolo. La gerarchia è logo, titolo, azione. */}
      <section
        aria-labelledby="home-title"
        className="grid items-center gap-6 px-2 sm:gap-8 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-14"
      >
        <Image
          src="/logo-san-marco.png"
          alt={tCommon("logoAlt")}
          width={996}
          height={978}
          priority
          sizes="(min-width: 1024px) 288px, (min-width: 640px) 224px, 168px"
          className="mx-auto h-auto w-42 sm:w-56 lg:w-72"
        />

        <div className="min-w-0 text-center lg:text-start">
          <h1
            id="home-title"
            className="font-display text-[2.125rem] leading-[1.15] text-foreground rtl:leading-[1.5] sm:text-[2.75rem] xl:text-[3.25rem]"
          >
            {t("heroTitle")}
          </h1>
          <p className="mx-auto mt-4 max-w-[52ch] text-[1.125rem] leading-[1.6] text-foreground rtl:leading-[1.8] sm:text-xl sm:leading-[1.6] lg:mx-0">
            {t("heroSubtitle")}
          </p>

          <div className="mt-6 flex flex-col justify-center gap-3 min-[420px]:flex-row min-[420px]:flex-wrap lg:justify-start">
            <HashLink href="/#orari" className="btn-primary">
              {t("heroCtaPrimary")}
            </HashLink>
            <Link href="/eventi" className="btn-secondary">
              {t("eventiOverviewCta")}
            </Link>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-1 text-base text-muted lg:justify-start">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4" aria-hidden />
              {t("heroMetaLocation")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4" aria-hidden />
              {dateStr}
            </span>
          </div>
        </div>
      </section>

      {/* LE SEZIONI: l'indice in apertura, con gli emblemi a penna */}
      <div className="px-2 py-8 sm:py-12">
        <CategorieHome label={t("quickAccessTitle")} chiuseAgliOspiti={chiuseAgliOspiti} />
      </div>

      <div className="foglio px-4 pt-3 pb-12 sm:px-8 sm:pt-5 sm:pb-16 lg:px-14">
      {/* IL GIORNO: data copta e prossima celebrazione */}
      <section className="grid grid-cols-1 border-b border-border sm:grid-cols-2 sm:divide-x sm:divide-border">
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
        <div className="border-b border-border sm:border-b-0">
          <CalendarioHomeCard />
        </div>
        <NextCelebrationCard
          orari={orari}
          title={t("quickProssima")}
          emptyLabel={t("noCelebration")}
        />
      </section>

      {/* AVVISI (solo se presenti) */}
      <AvvisiHomeSection />

      {/* ORARI E LIVE */}
      <section id="orari" className="mt-12 sm:mt-16">
        <SectionHeading
          title={tOrari("titolo")}
          description={tOrari("sottotitolo")}
          className="mb-3"
        />
        {/* <Link href="/video-corsi" className="btn-secondary w-full justify-center sm:w-auto">
            {tContatti("youtubeSezione")}
          </Link> */}

        <div className="grid min-w-0 items-start gap-10">
          <OrariTable
            orari={orari}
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

      {/* EVENTI E PREGHIERE: due indici, come in fondo a un libro */}
      <section className="mt-14 sm:mt-20" aria-labelledby="home-featured">
        <SectionHeading id="home-featured" title={t("featuredTitle")} className="mb-2" />
        <div className="grid grid-cols-1 gap-x-12 lg:grid-cols-[1.2fr_1fr]">
          <Link
            href="/eventi"
            className="group block py-4 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-gold"
          >
            <div className="flex items-baseline justify-between gap-4 pb-2">
              <h3 className="font-display text-[1.375rem] text-foreground group-hover:text-accent">{t("prossimiEventi")}</h3>
              <span className="inline-flex shrink-0 items-center gap-1 text-base text-link underline underline-offset-4 group-hover:decoration-2">
                {t("vediTutti")}
                <ArrowRight className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden />
              </span>
            </div>
            <div className="divide-y divide-border border-t border-border">
              {prossimiEventi.slice(0, 3).map((ev, index) => {
                const d = new Date(ev.data);
                return (
                  <div key={ev.id ?? ev.slug ?? `evento-${index}`} className="flex items-baseline gap-4 py-3.5">
                    <div className="w-14 shrink-0 text-center text-accent">
                      <span className="block font-display text-[1.75rem] leading-none">
                        {d.toLocaleDateString(dateLocale, { day: "numeric" })}
                      </span>
                      <span className="rubric justify-center">
                        {d.toLocaleDateString(dateLocale, { month: "short" })}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 font-display text-xl text-foreground">{ev.titolo}</p>
                      <p className="mt-0.5 text-base text-muted">{ev.luogo}</p>
                    </div>
                  </div>
                );
              })}
              {prossimiEventi.length === 0 && (
                <div className="py-6 text-base text-muted">
                  {t("nessunEvento")} — {t("controllaPiuTardi")}
                </div>
              )}
            </div>
          </Link>

          <Link
            href="/preghiere"
            className="group block py-4 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-gold"
          >
            <div className="flex items-baseline justify-between gap-4 pb-2">
              <h3 className="font-display text-[1.375rem] text-foreground group-hover:text-accent">{t("ultimePreghiere")}</h3>
              <span className="inline-flex shrink-0 items-center gap-1 text-base text-link underline underline-offset-4 group-hover:decoration-2">
                {t("vediTutte")}
                <ArrowRight className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden />
              </span>
            </div>
            <div className="divide-y divide-border border-t border-border">
              {preghiere.slice(0, 3).map((p, index) => (
                <div key={p.id ?? p.slug ?? `preghiera-${index}`} className="flex items-baseline gap-3 py-3.5">
                  <CopticCross className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-accent" />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 font-display text-xl text-foreground">{p.titolo}</p>
                    <p className="mt-0.5 text-base text-muted">{p.categoria}</p>
                  </div>
                </div>
              ))}
              {preghiere.length === 0 && (
                <div className="py-6 text-base text-muted">
                  {t("nessunaPreghiera")}
                </div>
              )}
            </div>
          </Link>
        </div>
      </section>
      </div>
    </div>
  );
}
