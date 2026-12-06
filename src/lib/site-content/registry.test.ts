import { describe, expect, it } from "vitest";
import { IntlMessageFormat } from "intl-messageformat";
import it_ from "@/messages/it.json";
import ar_ from "@/messages/ar.json";
import { FIELDS, GROUPS, HIDEABLE_KEYS, getField, messageDefault } from "./registry";

const MESSAGES = { it: it_, ar: ar_ } as const;

describe("campi nascondibili", () => {
  it("ogni chiave nascondibile esiste nel registro ed è marcata hideable", () => {
    for (const key of HIDEABLE_KEYS) expect(getField(key)?.hideable, key).toBe(true);
    expect(FIELDS.filter((f) => f.hideable).length).toBe(HIDEABLE_KEYS.length);
  });

  it("indirizzo della sede e denominazione dell'ente non si possono nascondere", () => {
    for (const key of ["common.nomeChiesa", "contatti.indirizzoVia", "contatti.indirizzo2", "ente.mapsUrl"]) {
      expect(getField(key)?.hideable ?? false, key).toBe(false);
    }
  });
});

describe("registro dei contenuti personalizzabili", () => {
  it("le chiavi sono uniche", () => {
    const keys = FIELDS.map((f) => f.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("ogni campo appartiene a un gruppo esistente", () => {
    const ids = new Set(GROUPS.map((g) => g.id));
    for (const f of FIELDS) expect(ids.has(f.group), f.key).toBe(true);
  });

  it("ogni testo del registro esiste in italiano e in arabo", () => {
    for (const f of FIELDS) {
      if (f.source.kind !== "message") continue;
      for (const locale of ["it", "ar"] as const) {
        const value = messageDefault(MESSAGES[locale], f);
        expect(typeof value, `${f.key} (${locale})`).toBe("string");
        expect((value as string).length, `${f.key} (${locale})`).toBeGreaterThan(0);
      }
    }
  });

  it("i testi predefiniti non usano segnaposto né tag ICU (un admin non deve poterli rompere)", () => {
    for (const f of FIELDS) {
      if (f.source.kind !== "message") continue;
      for (const locale of ["it", "ar"] as const) {
        const value = messageDefault(MESSAGES[locale], f) as string;
        expect(value, `${f.key} (${locale})`).not.toMatch(/[{}<>]/);
      }
    }
  });

  it("i testi predefiniti rispettano la lunghezza massima del campo", () => {
    for (const f of FIELDS) {
      if (f.source.kind !== "message") continue;
      for (const locale of ["it", "ar"] as const) {
        const value = messageDefault(MESSAGES[locale], f) as string;
        expect(value.length, `${f.key} (${locale})`).toBeLessThanOrEqual(f.maxLen);
      }
    }
  });

  it("un testo con apostrofi passa dal formatter dei messaggi senza errori", () => {
    const text = "L'anno dell'unità: «accoglienza» e preghiera – tutti i giorni.";
    expect(new IntlMessageFormat(text, "it").format()).toBe(text);
  });

  it("i campi dell'ente sono nel gruppo riservato ai superamministratori", () => {
    const ente = GROUPS.find((g) => g.id === "ente");
    expect(ente?.sensitive).toBe(true);
    for (const key of ["ente.taxCode", "ente.pec", "ente.legalRepresentative", "common.nomeChiesa"]) {
      expect(getField(key)?.group, key).toBe("ente");
    }
  });

  it("getField restituisce undefined per una chiave sconosciuta", () => {
    expect(getField("auth.loginTitle")).toBeUndefined();
    expect(getField("__proto__")).toBeUndefined();
  });

  it("non espone testi legali, di consenso o di autenticazione", () => {
    for (const f of FIELDS) {
      expect(f.key, f.key).not.toMatch(/^(legal|consent|cookie|auth|email)\./);
    }
  });
});
