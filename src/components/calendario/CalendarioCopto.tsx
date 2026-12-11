"use client";

import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  Radio,
  RotateCcw,
  CalendarCheck,
} from "lucide-react";
import {
  computeDayState,
  instantFromLocal,
  sunsetForDay,
  type DayState,
} from "@/lib/calendario/service";
import { resolveLiturgicalDay, type CalendarConfig } from "@/lib/calendario/resolver";
import { contentKeysFor } from "@/lib/calendario/content";
import {
  gregorianToJdn,
  isValidGregorianDate,
  jdnToGregorian,
  type YMD,
} from "@/lib/calendario/jdn";
import { getZonedParts, localJdn } from "@/lib/calendario/tz";
import { nextFeast } from "@/lib/calendario/next-feast";
import type { PublicCalendarConfig } from "@/lib/mongo/calendario";
import { nowMs, useLiveClock } from "./useLiveClock";
import { useCalendarPrefs } from "./prefs";
import { resolveLocation } from "./locations";
import { useDayContent } from "./useDayContent";
import DayCard from "./DayCard";
import DayReadings from "./DayReadings";
import KatamerosReadings from "./KatamerosReadings";
import { useKatameros } from "./useKatameros";
import { selectKatameros } from "@/lib/katameros/select";
import { ruleValue } from "@/lib/calendario/rules";
import LocationPanel from "./LocationPanel";
import CalendarConverter from "./CalendarConverter";
import { formatTime, parseDateInput, parseTimeInput, toDateInput, toTimeInput } from "./format";

type Mode = "live" | "manual";

export default function CalendarioCopto({
  initialConfig,
  initialDate = null,
}: {
  initialConfig: PublicCalendarConfig;
  /** "AAAA-MM-GG" già validata: se presente la pagina parte in Manuale su quel giorno (alle 12:00). */
  initialDate?: string | null;
}) {
  const t = useTranslations("calendario");
  const locale = useLocale();
  const id = useId();

  const config = useMemo<CalendarConfig>(
    () => ({ feasts: initialConfig.feasts, rules: initialConfig.rules }),
    [initialConfig]
  );

  const prefs = useCalendarPrefs();
  const { location, source } = resolveLocation(prefs?.location, initialConfig.location, {
    preset: (cityId) => t(`citta.${cityId}`),
    geo: t("posizioneRilevata"),
  });
  const manualSunset = prefs?.manualSunset ?? null;
  const { lat, lon, name } = location;

  const [mode, setMode] = useState<Mode>(initialDate ? "manual" : "live");
  const [manual, setManual] = useState(
    initialDate ? { date: initialDate, time: "12:00" } : { date: "", time: "" }
  );

  const nextEventAfter = useCallback(
    (now: number, timeZone: string) =>
      computeDayState(now, timeZone, { name, lat, lon }, manualSunset).nextChangeAt,
    [name, lat, lon, manualSunset]
  );
  const clock = useLiveClock(mode === "live", nextEventAfter);

  const manualInstant = useMemo(() => {
    if (!clock) return null;
    const date = parseDateInput(manual.date);
    const time = parseTimeInput(manual.time);
    if (!date || !time || !isValidGregorianDate(date.year, date.month, date.day)) return null;
    return instantFromLocal(
      date.year,
      date.month,
      date.day,
      time.hour,
      time.minute,
      clock.timeZone
    );
  }, [clock, manual.date, manual.time]);

  const instant = mode === "live" ? (clock?.now ?? null) : manualInstant;

  const state: DayState | null = useMemo(
    () =>
      instant !== null && clock
        ? computeDayState(instant, clock.timeZone, { name, lat, lon }, manualSunset)
        : null,
    [instant, clock, name, lat, lon, manualSunset]
  );

  const info = state ? resolveLiturgicalDay(state.liturgical.jdn, config) : null;

  // Festività più vicina alla data di OGGI (giorno civile del dispositivo),
  // anche quando in modalità Manuale si guarda un altro giorno.
  const upcomingFeast = useMemo(
    () => (clock ? nextFeast(localJdn(clock.now, clock.timeZone), config) : undefined),
    [clock, config]
  );
  const bounds = useMemo(() => {
    if (!state) return undefined;
    const loc = { name, lat, lon };
    const civil = state.civil.jdn;
    // Il giorno liturgico va dal tramonto del giorno civile precedente al suo tramonto.
    const litJdn = state.liturgical.jdn;
    const start =
      litJdn === civil
        ? sunsetForDay(civil - 1, state.timeZone, loc, manualSunset).at
        : state.sunset.at;
    const end =
      litJdn === civil
        ? state.sunset.at
        : sunsetForDay(civil + 1, state.timeZone, loc, manualSunset).at;
    return { start, end };
  }, [state, name, lat, lon, manualSunset]);

  const keys = info ? contentKeysFor(info, config) : null;
  const { bundle, loading } = useDayContent(keys);

  // Katameros: letture del giorno liturgico mostrato (live o scelto a mano).
  // Se la data del Natale è impostata nelle regole del calendario vale quella.
  const katamerosDay = useMemo(() => {
    if (!info) return null;
    const isNativity = ruleValue(config.rules, "natale")
      ? info.feasts.some((f) => f.id === "natale")
      : undefined;
    return selectKatameros(info.jdn, { isNativity });
  }, [info, config.rules]);
  const katameros = useKatameros(katamerosDay?.setId ?? null);
  const hasKatameros = Boolean(katameros.data?.sections.length);

  // --- Azioni ---
  function setManualFrom(instantMs: number, timeZone: string) {
    const p = getZonedParts(instantMs, timeZone);
    setManual({ date: toDateInput(p), time: toTimeInput(p.hour, p.minute) });
  }

  function switchMode(next: Mode) {
    if (next === mode) return;
    if (next === "manual" && clock) setManualFrom(nowMs(), clock.timeZone);
    setMode(next);
  }

  function shiftDay(delta: number) {
    const date = parseDateInput(manual.date);
    if (!date || !isValidGregorianDate(date.year, date.month, date.day)) return;
    const shifted = jdnToGregorian(gregorianToJdn(date.year, date.month, date.day) + delta);
    setManual({ ...manual, date: toDateInput(shifted) });
  }

  function goToday() {
    if (clock) setManualFrom(nowMs(), clock.timeZone);
  }

  // Aperta su una data precisa (clic su una festa dell'elenco, o indirizzo
  // con ?data=): scorre fino alla scheda del giorno. Con un #frammento
  // nell'indirizzo comanda il frammento.
  useEffect(() => {
    if (!initialDate || window.location.hash) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frame = requestAnimationFrame(() =>
      document.getElementById(`${id}-day`)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" })
    );
    return () => cancelAnimationFrame(frame);
    // Solo al montaggio: la pagina rimonta il componente a ogni cambio di ?data=.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function showCopticDay(date: YMD) {
    setManual({ date: toDateInput(date), time: "12:00" });
    setMode("manual");
    document.getElementById(`${id}-day`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="space-y-6">
      {/* Interruttore Live / Manuale */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label={t("modalita")}
          className="border-foreground/20 inline-flex rounded-[2px] border"
        >
          {(["live", "manual"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => switchMode(m)}
              className={`inline-flex min-h-11 items-center gap-2 px-4 text-[0.9375rem] font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold [&:not(:first-child)]:border-s [&:not(:first-child)]:border-foreground/20 ${
                mode === m ? "bg-foreground text-background" : "text-foreground/70 hover:bg-surface-alt hover:text-foreground"
              }`}
            >
              {m === "live" ? (
                <Radio className="h-4 w-4" aria-hidden />
              ) : (
                <Clock className="h-4 w-4" aria-hidden />
              )}
              {m === "live" ? t("live") : t("manuale")}
            </button>
          ))}
        </div>
        <p className="text-foreground/60 text-sm">
          {mode === "live" ? t("liveDescrizione") : t("manualeDescrizione")}
        </p>
      </div>

      {/* Controlli manuali */}
      {mode === "manual" && (
        <section
          aria-label={t("manuale")}
          className="page-panel space-y-4 px-5 py-5"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor={`${id}-date`}
                className="text-foreground/75 mb-1.5 block text-sm font-medium"
              >
                {t("data")}
              </label>
              <input
                id={`${id}-date`}
                type="date"
                className="input-field"
                value={manual.date}
                min="0001-01-01"
                max="9999-12-31"
                onChange={(e) => setManual({ ...manual, date: e.target.value })}
              />
            </div>
            <div>
              <label
                htmlFor={`${id}-time`}
                className="text-foreground/75 mb-1.5 block text-sm font-medium"
              >
                {t("ora")}
              </label>
              <input
                id={`${id}-time`}
                type="time"
                className="input-field"
                value={manual.time}
                onChange={(e) => setManual({ ...manual, time: e.target.value })}
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-secondary px-3" onClick={() => shiftDay(-1)}>
              <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />
              {t("giornoPrecedente")}
            </button>
            <button type="button" className="btn-secondary px-3" onClick={() => shiftDay(1)}>
              {t("giornoSuccessivo")}
              <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
            </button>
            <button type="button" className="btn-secondary px-3" onClick={goToday}>
              <CalendarCheck className="h-4 w-4" aria-hidden />
              {t("vaiAOggi")}
            </button>
            <button type="button" className="btn-primary px-4" onClick={() => switchMode("live")}>
              <RotateCcw className="h-4 w-4" aria-hidden />
              {t("tornaLive")}
            </button>
          </div>
        </section>
      )}

      {/* Giorno */}
      <div id={`${id}-day`} className="scroll-mt-24">
        {info && state ? (
          <DayCard info={info} state={state} bounds={bounds} nextFeast={upcomingFeast} />
        ) : (
          <div className="empty-state flex items-center justify-center gap-2" role="status">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            {t("caricamento")}
          </div>
        )}
        {mode === "live" && state && (
          <p className="text-foreground/60 mt-2 text-sm">
            {state.nextChangeKind === "sunset"
              ? t("prossimoCambioTramonto", {
                  ora: formatTime(state.nextChangeAt, state.timeZone, locale),
                })
              : t("prossimoCambioMezzanotte")}
          </p>
        )}
      </div>

      <LocationPanel
        state={state}
        location={location}
        source={source}
        stored={prefs?.location}
        manualSunset={manualSunset}
        defaultLocation={initialConfig.location}
        locale={locale}
      />

      {/* Letture */}
      <section aria-labelledby={`${id}-letture`} className="space-y-4 pt-4">
        <h2
          id={`${id}-letture`}
          className="font-display border-foreground/15 text-foreground border-b pb-2.5 text-[1.625rem] leading-tight font-medium sm:text-[2rem]"
        >
          {t("letture.titolo")}
        </h2>
        <KatamerosReadings day={katamerosDay} data={katameros.data} loading={katameros.loading} />
        {/* Contenuti inseriti dall'admin (Sinassario, note, letture aggiunte a mano) */}
        {!(hasKatameros && !bundle?.available) && (
          <DayReadings bundle={bundle} loading={Boolean(keys) && loading} />
        )}
      </section>

      {info && (
        <CalendarConverter initialYear={info.coptic.year} locale={locale} onShow={showCopticDay} />
      )}
    </div>
  );
}
