/**
 * Dati dell'ente (denominazione, sede, email, C.F., PEC…) con le modifiche del
 * pannello Personalizzazione sopra i valori predefiniti del codice. Footer e
 * informativa privacy leggono da qui, così non possono contraddirsi.
 *
 * Puro: i testi modificati e i messaggi arrivano dal chiamante.
 */
import type { LegalEntity } from "@/lib/legal-entity";
import { messageDefault, getField } from "./registry";
import { resolveEntityValue, applyMessageOverrides, type Overrides } from "./merge";

export function buildLegalEntity(base: LegalEntity, overrides: Overrides, itMessages: unknown): LegalEntity {
  const it = applyMessageOverrides(itMessages as Record<string, unknown>, overrides, "it");
  const text = (key: string): string | undefined => {
    const def = getField(key);
    return def ? messageDefault(it, def) : undefined;
  };
  const edited = (key: string) => overrides[key]?.it !== undefined;

  const address =
    edited("contatti.indirizzoVia") || edited("contatti.indirizzo2")
      ? `${text("contatti.indirizzoVia") ?? ""}, ${text("contatti.indirizzo2") ?? ""}`
      : base.address;

  return {
    ...base,
    name: edited("common.nomeChiesa") ? (text("common.nomeChiesa") ?? base.name) : base.name,
    email: edited("contatti.emailIndirizzo") ? (text("contatti.emailIndirizzo") ?? base.email) : base.email,
    address,
    taxCode: resolveEntityValue("ente.taxCode", overrides, base.taxCode),
    vatNumber: resolveEntityValue("ente.vatNumber", overrides, base.vatNumber),
    pec: resolveEntityValue("ente.pec", overrides, base.pec),
    legalRepresentative: resolveEntityValue("ente.legalRepresentative", overrides, base.legalRepresentative),
    facebookUrl: resolveEntityValue("ente.facebookUrl", overrides, base.facebookUrl),
    youtubeUrl: resolveEntityValue("ente.youtubeUrl", overrides, base.youtubeUrl),
    mapsUrl: resolveEntityValue("ente.mapsUrl", overrides, base.mapsUrl),
  };
}
