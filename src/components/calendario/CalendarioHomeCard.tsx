"use client";

import Link from "next/link";
import { useCallback } from "react";
import { useLocale, useTranslations } from "next-intl";
import { computeDayState, type Location } from "@/lib/calendario/service";
import { useSectionAccess } from "@/components/useSectionAccess";
import { resolveLocation } from "./locations";
import { useCalendarPrefs } from "./prefs";
import { useLiveClock, type ClockSnapshot } from "./useLiveClock";
import { formatCoptic, formatGregorian, formatTime } from "./format";

/** Id della sezione in `section_visibility` (come in sidebar/nav-config.ts). */
const SECTION_ID = "calendario";

/**
 * Il giorno copto in home, con i collegamenti a letture e calendario.
 *
 * Segue la stessa regola della pagina del calendario: il giorno cambia al
 * tramonto, con la località scelta dal visitatore. `iniziale` è l'ora del
 * server, così la data è già nel primo HTML e non sposta nulla quando il
 * browser prende il suo posto.
 */
export default function CalendarioHomeCard({
  iniziale,
  localita,
  ricorrenze,
  nascosto,
}: {
  iniziale: ClockSnapshot;
  /** Località predefinita per il tramonto. */
  localita: Location;
  /** Feste o tempo liturgico dei giorni attorno a oggi, per JDN (dal server). */
  ricorrenze: Record<number, string>;
  /** La sezione è chiusa agli ospiti: finché non si sa chi guarda, non compare. */
  nascosto: boolean;
}) {
  const t = useTranslations("calendario");
  const tHome = useTranslations("home");
  const locale = useLocale();
  const access = useSectionAccess(SECTION_ID);
  const prefs = useCalendarPrefs();
  const manualSunset = prefs?.manualSunset ?? null;
  const { name, lat, lon } = resolveLocation(prefs?.location, localita, {
    preset: (id) => t(`citta.${id}`),
    geo: t("posizioneRilevata"),
  }).location;

  const prossimoCambio = useCallback(
    (now: number, timeZone: string) =>
      computeDayState(now, timeZone, { name, lat, lon }, manualSunset).nextChangeAt,
    [name, lat, lon, manualSunset]
  );
  const clock = useLiveClock(true, prossimoCambio) ?? iniziale;

  if (access === null ? nascosto : access !== "full") return null;

  const stato = computeDayState(clock.now, clock.timeZone, { name, lat, lon }, manualSunset);
  const ricorrenza = ricorrenze[stato.liturgical.jdn];

  return (
    <section
      data-tono="minio"
      aria-labelledby="oggi-copto"
      className="velo flex flex-col items-start rounded-page p-4 sm:p-6"
    >
      <h2 id="oggi-copto" className="text-base text-muted">
        {t("home.titolo")}
      </h2>
      <p className="font-display text-tono mt-1 text-titolo">
        {formatCoptic(stato.liturgical.coptic, locale, t("annoMartiri"))}
      </p>
      {ricorrenza && <p className="text-foreground text-voce">{ricorrenza}</p>}
      <p className="text-muted text-base">
        {t(stato.isAfterSunset ? "home.dalTramonto" : "home.finoTramonto", {
          data: formatGregorian(stato.liturgical.gregorian, locale),
          ora: formatTime(stato.sunset.at, stato.timeZone, locale),
        })}
      </p>
      <div className="mt-auto grid w-full grid-cols-2 max-[18rem]:grid-cols-1 gap-2 pt-4 sm:flex sm:gap-3">
        <Link href="/letture" className="btn-secondary px-3 text-center">
          {tHome("lettureOggi")}
        </Link>
        <Link href="/calendario" className="btn-secondary px-3 text-center">
          {tHome("calendarioApri")}
        </Link>
      </div>
    </section>
  );
}
