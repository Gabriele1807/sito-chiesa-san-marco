import { describe, expect, it } from "vitest";
import { getField } from "./registry";
import { validateInput, validateText } from "./validate";

const text = getField("contatti.telefonoOrari")!;
const area = getField("chiSiamo.missione")!;
const email = getField("contatti.emailIndirizzo")!;
const phone = getField("contatti.telefonoNumero")!;
const taxCode = getField("ente.taxCode")!;
const pec = getField("ente.pec")!;

describe("validateText", () => {
  it("toglie gli spazi ai bordi", () => {
    expect(validateText(text, "  Lun–Ven 10:00  ")).toEqual({ ok: true, value: "Lun–Ven 10:00" });
  });

  it("rifiuta parentesi graffe e angolari (sintassi dei messaggi / HTML)", () => {
    for (const bad of ["Ciao {nome}", "a } b", "<b>x</b>", "x > y"]) {
      expect(validateText(text, bad).ok, bad).toBe(false);
    }
  });

  it("accetta apostrofi e caratteri arabi", () => {
    expect(validateText(text, "dell'anno").ok).toBe(true);
    expect(validateText(text, "الاثنين – الجمعة").ok).toBe(true);
  });

  it("rifiuta testi troppo lunghi", () => {
    expect(validateText(text, "x".repeat(text.maxLen + 1)).ok).toBe(false);
  });

  it("rifiuta caratteri di controllo e, nei campi a riga singola, gli a-capo", () => {
    expect(validateText(text, "a\u0000b").ok).toBe(false);
    expect(validateText(text, "riga 1\nriga 2").ok).toBe(false);
    expect(validateText(area, "riga 1\nriga 2").ok).toBe(true);
  });

  it("valida email e telefono", () => {
    expect(validateText(email, "info@sanmarcocopti.it").ok).toBe(true);
    expect(validateText(email, "non-una-email").ok).toBe(false);
    expect(validateText(phone, "+39 02 1234 5678").ok).toBe(true);
    expect(validateText(phone, "chiamami").ok).toBe(false);
  });

  it("normalizza e valida il codice fiscale", () => {
    expect(validateText(taxCode, "rssmra80a01h501u")).toEqual({ ok: true, value: "RSSMRA80A01H501U" });
    expect(validateText(taxCode, "12345678901")).toEqual({ ok: true, value: "12345678901" });
    expect(validateText(taxCode, "123").ok).toBe(false);
  });

  it("valida la PEC come email", () => {
    expect(validateText(pec, "chiesa@pec.example.it").ok).toBe(true);
    expect(validateText(pec, "chiesa").ok).toBe(false);
  });

  it("un valore non stringa è rifiutato", () => {
    expect(validateText(text, 42 as unknown as string).ok).toBe(false);
    expect(validateText(text, { $ne: null } as unknown as string).ok).toBe(false);
  });
});

describe("validateText sugli indirizzi web", () => {
  const url = { ...text, key: "x.url", type: "url" as const, maxLen: 300 };

  it("accetta solo https con un host", () => {
    expect(validateText(url, "https://www.facebook.com/chiesa").ok).toBe(true);
    for (const bad of ["http://example.com", "javascript:alert(1)", "data:text/html,x", "//example.com", "https://", "https://user:pw@example.com"]) {
      expect(validateText(url, bad).ok, bad).toBe(false);
    }
  });
});

describe("validateInput", () => {
  it("un campo bilingue accetta i due testi, anche uno solo", () => {
    expect(validateInput(text, { it: "Lun", ar: "الاثنين" })).toEqual({ ok: true, value: { it: "Lun", ar: "الاثنين" } });
    expect(validateInput(text, { it: "Lun" })).toEqual({ ok: true, value: { it: "Lun" } });
  });

  it("un testo vuoto significa 'usa il predefinito per quella lingua'", () => {
    expect(validateInput(text, { it: "Lun", ar: "   " })).toEqual({ ok: true, value: { it: "Lun" } });
  });

  it("senza nessun testo non c'è nulla da salvare", () => {
    expect(validateInput(text, { it: "", ar: "" }).ok).toBe(false);
    expect(validateInput(text, {}).ok).toBe(false);
  });

  it("un campo non bilingue usa solo il testo italiano", () => {
    expect(validateInput(email, { it: "info@sanmarcocopti.it", ar: "altro@x.it" })).toEqual({
      ok: true,
      value: { it: "info@sanmarcocopti.it" },
    });
  });

  it("indica la lingua dell'errore", () => {
    const res = validateInput(text, { it: "ok", ar: "<b>" });
    expect(res.ok).toBe(false);
    expect(res.ok === false && res.field).toBe("ar");
  });
});
