/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, useEffect, useCallback } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Youtube, Play, Bell } from "lucide-react";
import ConsentGate from "@/components/consent/ConsentGate";
import { useConsent } from "@/lib/consent";

const DEFAULT_YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@SanMarco-Milano";

interface YouTubeVideo {
  id: string;
  title: string;
  thumbnail: string;
  publishedAt: string;
}

interface YouTubeData {
  channel: {
    id: string;
    title: string;
    thumbnail: string;
    subscriberCount: string;
    videoCount: string;
  };
  latestVideo: YouTubeVideo | null;
  isLive: boolean;
  liveVideo: YouTubeVideo | null;
  upcoming: YouTubeVideo[];
}

/**
 * Sezione YouTube della home.
 *
 * - Il lettore YouTube si carica solo quando si tocca l'anteprima: prima
 *   l'iframe partiva a ogni apertura della home (peso su telefono).
 * - Senza dati dall'API (chiave assente o errore) niente contenuti inventati:
 *   al posto del video un invito ad aprire il canale, niente statistiche.
 * - Impaginazione decisa dalla larghezza della sezione (container query):
 *   testo e video affiancati solo da @4xl, così a 1024px non si schiacciano.
 */
export default function YouTubeLiveSection({
  channelUrl = DEFAULT_YOUTUBE_CHANNEL_URL,
}: {
  /** Indirizzo del canale (modificabile da Admin → Personalizzazione). */
  channelUrl?: string;
}) {
  const YOUTUBE_CHANNEL_URL = channelUrl;
  const t = useTranslations("contatti");
  const locale = useLocale();
  const numberLocale = locale === "ar" ? "ar-EG" : "it-IT";
  const [data, setData] = useState<YouTubeData | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const consent = useConsent();
  // Miniature, avatar del canale e lettore arrivano dai server di Google/YouTube.
  const allowed = consent.status !== "unknown" && consent.thirdParty;

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch("/api/youtube/channel");
      const json = await res.json();
      if (json.success && json.data) {
        setData(json.data);
      }
    } catch {
      // Nessun dato: resta l'invito ad aprire il canale.
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
    const interval = setInterval(fetchData, 2 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const isLive = Boolean(data?.isLive && data.liveVideo);
  const video = isLive ? data!.liveVideo : (data?.latestVideo ?? null);
  const playing = video !== null && playingId === video.id;
  const thumbnail = video
    ? video.thumbnail || `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`
    : null;
  const published =
    video && !isLive && video.publishedAt
      ? new Date(video.publishedAt).toLocaleDateString(numberLocale, {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : null;

  const formatNumber = (value: string) => {
    const n = Number(value);
    return Number.isFinite(n) ? n.toLocaleString(numberLocale) : value;
  };

  const actions = (
    <div className="grid grid-cols-2 gap-3">
      <a
        href={YOUTUBE_CHANNEL_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-primary min-h-11 gap-2 px-3 text-center leading-tight"
      >
        <Bell className="h-4 w-4" aria-hidden />
        {t("youtubeIscriviti")}
      </a>
      <a
        href={`${YOUTUBE_CHANNEL_URL}/videos`}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-secondary min-h-11 gap-2 px-3 text-center leading-tight"
      >
        <Play className="h-4 w-4" aria-hidden />
        {t("youtubeGuardaTutti")}
      </a>
    </div>
  );

  return (
    <section aria-labelledby="youtube-title" className="@container">
      <div className="max-w-full min-w-0 border-t border-foreground/15 pt-8">
        <div className="grid gap-7 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] @4xl:gap-12">
          {/* Video: anteprima, il lettore parte al tocco */}
          <div className="min-w-0 @4xl:order-2">
            <figure className="border border-foreground/15 bg-surface p-2">
              <div className="relative aspect-video overflow-hidden bg-foreground">
                {video && !allowed ? (
                  // Anteprime e lettore sono di YouTube/Google: nessuna richiesta prima del consenso.
                  <div className="absolute inset-0">
                    <ConsentGate
                      service="YouTube"
                      href={`https://www.youtube.com/watch?v=${video.id}`}
                      className="overflow-y-auto"
                    >
                      {null}
                    </ConsentGate>
                  </div>
                ) : video && playing ? (
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${video.id}?rel=0&autoplay=1`}
                    title={video.title}
                    className="absolute inset-0 h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                ) : video ? (
                  <button
                    type="button"
                    onClick={() => setPlayingId(video.id)}
                    className="group absolute inset-0 h-full w-full focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-gold"
                    aria-label={`${t("youtubePlay")}: ${video.title}`}
                  >
                    {thumbnail && (
                      <img
                        src={thumbnail}
                        alt=""
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    )}
                    <span className="absolute inset-0 bg-black/30 transition-colors duration-300 group-hover:bg-black/15" />
                    <span className="absolute top-1/2 left-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/70 bg-black/45 transition-colors duration-300 group-hover:bg-accent group-hover:border-accent">
                      <Play className="h-7 w-7 translate-x-0.5 fill-white text-white" aria-hidden />
                    </span>
                    {isLive && (
                      <span className="absolute top-3 left-3 inline-flex items-center gap-2 rounded-[2px] bg-accent px-2.5 py-1 text-xs font-semibold text-white">
                        <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
                        {t("youtubeLiveOra")}
                      </span>
                    )}
                  </button>
                ) : (
                  <a
                    href={YOUTUBE_CHANNEL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-surface-alt px-6 text-center transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-gold"
                  >
                    <Youtube className="h-9 w-9 text-accent" aria-hidden />
                    <span className="text-[0.9375rem] font-medium text-foreground underline decoration-foreground/30 underline-offset-4">
                      {t("youtubeVaiAlCanale")}
                    </span>
                  </a>
                )}
              </div>

              {video && (
                <figcaption className="px-2 pt-3 pb-1.5">
                  <p className="rubric text-sm">
                    {isLive ? t("youtubeLiveLabel") : t("youtubeRecenteLabel")}
                  </p>
                  <p className="font-display mt-0.5 line-clamp-2 text-lg leading-snug text-foreground" dir="auto">
                    {video.title}
                  </p>
                  {published && <p className="mt-0.5 text-sm text-foreground/60">{published}</p>}
                </figcaption>
              )}
            </figure>
          </div>

          {/* Testo, canale, azioni */}
          <div className="flex min-w-0 flex-col gap-5 @4xl:order-1 @4xl:justify-center">
            <div>
              <h2
                id="youtube-title"
                className="font-display flex items-center gap-3 text-[1.625rem] leading-tight font-medium text-foreground sm:text-[2rem]"
              >
                <Youtube className="h-7 w-7 shrink-0 text-accent" aria-hidden />
                {t("youtubeSezione")}
              </h2>
              <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-foreground/80">
                {t("youtubeDesc")}
              </p>
              <p className="mt-2 max-w-[60ch] text-[0.9375rem] leading-relaxed text-foreground/60">{t("youtubeStreaming")}</p>
            </div>

            {data && (
              <div className="flex items-center gap-3 border-y border-foreground/10 py-3">
                {data.channel.thumbnail && allowed ? (
                  <img
                    src={data.channel.thumbnail}
                    alt=""
                    loading="lazy"
                    className="h-11 w-11 shrink-0 rounded-full"
                  />
                ) : (
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-foreground/15">
                    <Youtube className="h-5 w-5 text-accent" aria-hidden />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[0.9375rem] font-medium text-foreground">{data.channel.title}</p>
                  <p className="truncate text-sm text-foreground/60">
                    {t("youtubeIscrittiCount", {
                      count: formatNumber(data.channel.subscriberCount),
                    })}
                    {" · "}
                    {t("youtubeVideoCount", { count: formatNumber(data.channel.videoCount) })}
                  </p>
                </div>
              </div>
            )}

            {actions}
          </div>
        </div>
      </div>
    </section>
  );
}
