"use client";

import type { CalendarConfig } from "@/lib/calendario/resolver";
import type { RuleSettings } from "@/lib/calendario/rules";
import type { CalendarioContenuto, FestaFissa, RegolaView } from "@/lib/mongo/calendario";

export type { CalendarioContenuto, FestaFissa, RegolaView };

export const inputClass = "adm-input";
export const labelClass = "adm-label";
export const cardClass = "adm-card p-5";
export const primaryButton = "adm-btn adm-btn-primary";
export const secondaryButton = "adm-btn adm-btn-secondary";

/** Configurazione del risolutore costruita dai dati del pannello (feste attive e regole). */
export function configFrom(feste: FestaFissa[], regole: RegolaView[]): CalendarConfig {
  const rules: RuleSettings = {};
  for (const r of regole) rules[r.id] = { enabled: r.attiva, value: r.valore };
  return {
    feasts: feste
      .filter((f) => f.attiva)
      .map((f) => ({ id: f.id, month: f.mese, day: f.giorno, name: f.nome })),
    rules,
  };
}

export async function readError(res: Response, fallback: string): Promise<string> {
  try {
    const data = (await res.json()) as { error?: string };
    return data.error || fallback;
  } catch {
    return fallback;
  }
}
