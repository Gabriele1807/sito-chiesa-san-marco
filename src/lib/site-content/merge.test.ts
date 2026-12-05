import { describe, expect, it } from "vitest";
import { applyMessageOverrides, resolveEntityValue, type Overrides } from "./merge";

const base = {
  contatti: { telefonoOrari: "+39 02 1111", emailIndirizzo: "a@b.it", altro: "x" },
  common: { nomeChiesa: "Chiesa" },
  auth: { loginTitle: "Accedi" },
};

describe("applyMessageOverrides", () => {
  it("sostituisce solo i testi del registro nella lingua richiesta", () => {
    const o: Overrides = { "contatti.telefonoOrari": { it: "+39 02 9999", ar: "٩٩٩" } };
    const it = applyMessageOverrides(base, o, "it");
    const ar = applyMessageOverrides(base, o, "ar");
    expect(it.contatti.telefonoOrari).toBe("+39 02 9999");
    expect(ar.contatti.telefonoOrari).toBe("٩٩٩");
  });

  it("non modifica l'oggetto originale e dopo il ripristino ricompare il predefinito", () => {
    const frozen = JSON.parse(JSON.stringify(base));
    const withOverride = applyMessageOverrides(base, { "contatti.telefonoOrari": { it: "NUOVO" } }, "it");
    expect(withOverride.contatti.telefonoOrari).toBe("NUOVO");
    expect(base).toEqual(frozen);
    const restored = applyMessageOverrides(base, {}, "it");
    expect(restored.contatti.telefonoOrari).toBe("+39 02 1111");
  });

  it("condivide le parti non toccate (nessuna copia profonda a ogni richiesta)", () => {
    const out = applyMessageOverrides(base, { "contatti.telefonoOrari": { it: "NUOVO" } }, "it");
    expect(out.auth).toBe(base.auth);
    expect(out.common).toBe(base.common);
    expect(out.contatti).not.toBe(base.contatti);
  });

  it("se manca la lingua richiesta lascia il predefinito di quella lingua", () => {
    const out = applyMessageOverrides(base, { "contatti.telefonoOrari": { it: "NUOVO" } }, "ar");
    expect(out.contatti.telefonoOrari).toBe("+39 02 1111");
  });

  it("un campo non bilingue vale per entrambe le lingue", () => {
    const o: Overrides = { "contatti.emailIndirizzo": { it: "nuova@sanmarcocopti.it" } };
    expect(applyMessageOverrides(base, o, "ar").contatti.emailIndirizzo).toBe("nuova@sanmarcocopti.it");
  });

  it("ignora chiavi fuori dal registro e valori non validi", () => {
    const o: Overrides = {
      "auth.loginTitle": { it: "Hackerato" },
      "contatti.telefonoOrari": { it: "<script>" },
      "__proto__.polluted": { it: "x" },
    };
    const out = applyMessageOverrides(base, o, "it");
    expect(out.auth.loginTitle).toBe("Accedi");
    expect(out.contatti.telefonoOrari).toBe("+39 02 1111");
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });

  it("senza modifiche restituisce lo stesso oggetto", () => {
    expect(applyMessageOverrides(base, {}, "it")).toBe(base);
  });
});

describe("resolveEntityValue", () => {
  it("usa il valore modificato se presente, altrimenti il predefinito del codice", () => {
    expect(resolveEntityValue("ente.taxCode", {}, "")).toBe("");
    expect(resolveEntityValue("ente.taxCode", { "ente.taxCode": { it: "12345678901" } }, "")).toBe("12345678901");
  });

  it("un valore modificato non valido è ignorato", () => {
    expect(resolveEntityValue("ente.taxCode", { "ente.taxCode": { it: "boh" } }, "")).toBe("");
  });
});
