﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿import Link from "next/link";
import { getTranslations, getLocale } from "next-intl/server";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import type { Metadata } from "next";
import ScrollDownHint from "@/components/ScrollDownHint";
import HashLink from "@/components/HashLink";
import { getPreghiere, getEventi, getOrari } from "@/lib/db";
import AvvisiHomeSection from "@/components/avvisi/AvvisiHomeSection";
import NextCelebrationCard from "@/components/NextCelebrationCard";
import CalendarioHomeCard from "@/components/calendario/CalendarioHomeCard";
import OrariTable from "@/components/OrariTable";
import YouTubeLiveSection from "@/components/YouTubeLiveSection";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { CopticCross, SealStamp } from "@/components/ornament/Ornament";
import SectionHeading from "@/components/ornament/SectionHeading";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("home", "heroTitle", "heroSubtitle", "/");
}

export default async function HomePage() {
  const [t, tOrari, locale, preghiere, eventi, orari] = await Promise.all([
    getTranslations("home"),
    getTranslations("orari"),
    getLocale(),
    getPreghiere(),
    getEventi(),
    getOrari(),
  ]);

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
      {/* ZONA 1 - COPERTINA: la legatura del libro, con il sigillo impresso in oro */}
      <section aria-labelledby="home-title" className="binding relative -mx-3 overflow-hidden sm:mx-0 sm:rounded-[2px]">
        <div className="gilt-frame pointer-events-none absolute inset-3 sm:inset-4" aria-hidden />
        <div className="relative grid items-center gap-8 px-7 pt-10 pb-9 sm:px-12 sm:pt-14 sm:pb-12 lg:min-h-[520px] lg:grid-cols-[1.1fr_0.9fr] lg:gap-6 lg:px-16 lg:py-14">
          <div className="flex justify-center lg:order-2">
            <SealStamp className="animate-stamp w-[11.5rem] text-gilt sm:w-[15rem] lg:w-[min(22rem,100%)]" />
          </div>

          <div className="min-w-0 text-center lg:order-1 lg:text-start">
            <h1
              id="home-title"
              className="font-display text-[2.25rem] font-medium leading-[1.06] text-gilt sm:text-[3.25rem] lg:text-[3.75rem]"
            >
              {t("heroTitle")}
            </h1>
            <p className="mx-auto mt-5 max-w-[46ch] text-base leading-relaxed text-gilt-soft/90 sm:text-[1.0625rem] lg:mx-0">
              {t("heroSubtitle")}
            </p>

            <div className="mt-7 flex flex-col justify-center gap-3 min-[420px]:flex-row min-[420px]:flex-wrap lg:justify-start">
              <HashLink href="/#orari" className="btn-gilt">
                {t("heroCtaPrimary")}
              </HashLink>
              <Link
                href="/eventi"
                className="btn-ghost min-h-11 px-5 text-[0.9375rem]"
                aria-label={t("eventiOverviewCta")}
              >
                {t("eventiOverviewCta")}
              </Link>
            </div>

            {/* Colophon della copertina: comunità, luogo e data */}
            <div className="mt-9 flex flex-col items-center gap-x-5 gap-y-1.5 border-t border-gilt/25 pt-4 text-sm text-gilt-soft/75 sm:flex-row sm:flex-wrap sm:justify-center lg:justify-start">
              <span className="rubric text-gilt">{t("heroEyebrow")}</span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-gilt/70" aria-hidden />
                {t("heroMetaLocation")}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-gilt/70" aria-hidden />
                {dateStr}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ZONA 1a - LA PRIMA PAGINA: giorno copto e prossima celebrazione */}
      <section className="grid border-b border-foreground/15 sm:grid-cols-2 sm:divide-x sm:divide-foreground/15 sm:rtl:divide-x-reverse">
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
        <div className="border-b border-foreground/15 sm:border-b-0">
          <CalendarioHomeCard />
        </div>
        <NextCelebrationCard
          orari={orari}
          title={t("quickProssima")}
          emptyLabel={t("noCelebration")}
        />
      </section>

      <div className="flex flex-col items-center gap-2 pt-6 text-foreground/60 lg:hidden">
        <span className="text-center text-xs">{t("scrollHint")}</span>
        <ScrollDownHint targetId="orari" />
      </div>

      {/* ZONA 1b - AVVISI (solo se presenti) */}
      <AvvisiHomeSection />

      {/* ZONA 2 - ORARI + LIVE */}
      <section id="orari" className="mt-12 sm:mt-16">
        <SectionHeading
          title={tOrari("titolo")}
          rubric={t("viviChiesa")}
          description={tOrari("sottotitolo")}
          className="mb-5 sm:mb-6"
        />
        {/* <Link href="/video-corsi" className="btn-secondary w-full justify-center sm:w-auto">
            {tContatti("youtubeSezione")}
          </Link> */}

        <div className="grid min-w-0 items-start gap-10">
          <div className="page-panel min-w-0 overflow-hidden">
            <OrariTable
              orari={orari}
              labels={{
                oggi: tOrari("oggi"),
                prossima: tOrari("prossima"),
                vuoto: t("noCelebration"),
              }}
            />
          </div>

          <div id="live" className="min-w-0">
            <YouTubeLiveSection />
          </div>
        </div>
      </section>

      {/* ZONA 4 - FEATURED CONTENT: due indici, come in fondo a un libro */}
      <section className="mt-14 sm:mt-20" aria-labelledby="home-featured">
        <SectionHeading id="home-featured" title={t("featuredTitle")} className="mb-2" />
        <div className="grid grid-cols-1 gap-x-12 lg:grid-cols-[1.2fr_1fr]">
          <Link
            href="/eventi"
            className="group block py-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
          >
            <div className="flex items-baseline justify-between gap-4 pb-2">
              <h3 className="font-display text-xl text-foreground">{t("prossimiEventi")}</h3>
              <span className="inline-flex items-center gap-1 text-sm font-medium text-accent underline decoration-accent/30 underline-offset-4 group-hover:decoration-accent">
                {t("vediTutti")}
                <ArrowRight className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden />
              </span>
            </div>
            <div className="divide-y divide-foreground/10 border-t border-foreground/10">
              {prossimiEventi.slice(0, 3).map((ev, index) => {
                const d = new Date(ev.data);
                return (
                  <div key={ev.id ?? ev.slug ?? `evento-${index}`} className="flex items-baseline gap-4 py-3.5">
                    <div className="w-14 shrink-0 text-center text-accent">
                      <span className="block font-display text-[1.75rem] leading-none">
                        {d.toLocaleDateString(dateLocale, { day: "numeric" })}
                      </span>
                      <span className="rubric mt-1 justify-center text-sm">
                        {d.toLocaleDateString(dateLocale, { month: "short" })}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 font-display text-lg text-foreground">{ev.titolo}</p>
                      <p className="mt-0.5 text-sm text-foreground/60">{ev.luogo}</p>
                    </div>
                  </div>
                );
              })}
              {prossimiEventi.length === 0 && (
                <div className="py-6 text-[0.9375rem] text-foreground/60">
                  {t("nessunEvento")} — {t("controllaPiuTardi")}
                </div>
              )}
            </div>
          </Link>

          <Link
            href="/preghiere"
            className="group block py-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
          >
            <div className="flex items-baseline justify-between gap-4 pb-2">
              <h3 className="font-display text-xl text-foreground">{t("ultimePreghiere")}</h3>
              <span className="inline-flex items-center gap-1 text-sm font-medium text-accent underline decoration-accent/30 underline-offset-4 group-hover:decoration-accent">
                {t("vediTutte")}
                <ArrowRight className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden />
              </span>
            </div>
            <div className="divide-y divide-foreground/10 border-t border-foreground/10">
              {preghiere.slice(0, 3).map((p, index) => (
                <div key={p.id ?? p.slug ?? `preghiera-${index}`} className="flex items-baseline gap-3 py-3.5">
                  <CopticCross className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-accent" />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 font-display text-lg text-foreground">{p.titolo}</p>
                    <p className="mt-0.5 text-sm text-foreground/60">{p.categoria}</p>
                  </div>
                </div>
              ))}
              {preghiere.length === 0 && (
                <div className="py-6 text-[0.9375rem] text-foreground/60">
                  {t("nessunaPreghiera")}
                </div>
              )}
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
