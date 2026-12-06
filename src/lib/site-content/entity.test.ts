import { describe, expect, it } from "vitest";
import it_ from "@/messages/it.json";
import { LEGAL_ENTITY, legalIdentifiers } from "@/lib/legal-entity";
import { buildLegalEntity } from "./entity";

describe("buildLegalEntity", () => {
  it("senza modifiche restituisce i valori predefiniti del codice", () => {
    expect(buildLegalEntity(LEGAL_ENTITY, {}, it_)).toEqual(LEGAL_ENTITY);
  });

  it("applica codice fiscale, PEC, partita IVA e legale rappresentante", () => {
    const e = buildLegalEntity(
      LEGAL_ENTITY,
      {
        "ente.taxCode": { it: "97123450156" },
        "ente.pec": { it: "chiesa@pec.example.it" },
        "ente.vatNumber": { it: "12345678901" },
        "ente.legalRepresentative": { it: "Padre Mina Kolta" },
      },
      it_
    );
    expect(e).toMatchObject({
      taxCode: "97123450156",
      pec: "chiesa@pec.example.it",
      vatNumber: "12345678901",
      legalRepresentative: "Padre Mina Kolta",
    });
    expect(legalIdentifiers(e)).toEqual(["C.F. 97123450156", "P.IVA 12345678901", "PEC chiesa@pec.example.it"]);
  });

  it("la denominazione e l'email vengono dai testi modificati in italiano", () => {
    const e = buildLegalEntity(
      LEGAL_ENTITY,
      { "common.nomeChiesa": { it: "Chiesa Copta di San Marco" }, "contatti.emailIndirizzo": { it: "x@y.it" } },
      it_
    );
    expect(e.name).toBe("Chiesa Copta di San Marco");
    expect(e.email).toBe("x@y.it");
  });

  it("l'indirizzo cambia solo se è stata modificata la sede", () => {
    expect(buildLegalEntity(LEGAL_ENTITY, {}, it_).address).toBe(LEGAL_ENTITY.address);
    const e = buildLegalEntity(LEGAL_ENTITY, { "contatti.indirizzoVia": { it: "Via Roma 1" } }, it_);
    expect(e.address).toBe("Via Roma 1, 20121 Milano (MI)");
  });

  it("ignora valori non validi", () => {
    const e = buildLegalEntity(LEGAL_ENTITY, { "ente.taxCode": { it: "<b>" }, "ente.pec": { it: "no" } }, it_);
    expect(e.taxCode).toBe("");
    expect(e.pec).toBe("");
  });

  it("i collegamenti web si modificano solo con indirizzi https validi", () => {
    const e = buildLegalEntity(
      LEGAL_ENTITY,
      {
        "ente.facebookUrl": { it: "https://www.facebook.com/nuova" },
        "ente.youtubeUrl": { it: "javascript:alert(1)" },
      },
      it_
    );
    expect(e.facebookUrl).toBe("https://www.facebook.com/nuova");
    expect(e.youtubeUrl).toBe(LEGAL_ENTITY.youtubeUrl);
    expect(e.mapsUrl).toBe(LEGAL_ENTITY.mapsUrl);
  });

  it("senza dati compilati legalIdentifiers non restituisce nulla", () => {
    expect(legalIdentifiers(LEGAL_ENTITY)).toEqual([]);
  });
});
