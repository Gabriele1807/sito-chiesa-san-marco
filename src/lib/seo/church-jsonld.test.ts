import { describe, expect, it } from "vitest";
import { buildChurchJsonLd, buildOpeningHours } from "./church-jsonld";
import { LEGAL_ENTITY, type LegalEntity } from "@/lib/legal-entity";

const entity: LegalEntity = { ...LEGAL_ENTITY };
const orari = [
  { giorno: "Domenica", celebrazioni: [{ tipo: "Liturgia", orario: "8:00 – 11:00" }, { tipo: "Vespro", orario: "18:30" }] },
  { giorno: "Sabato", celebrazioni: [{ tipo: "Messa", orario: "10:00-12:00" }] },
];

describe("buildOpeningHours", () => {
  it("usa solo gli intervalli e salta le ore di inizio senza fine", () => {
    expect(buildOpeningHours(orari)).toEqual([
      { "@type": "OpeningHoursSpecification", dayOfWeek: "https://schema.org/Sunday", opens: "08:00", closes: "11:00" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: "https://schema.org/Saturday", opens: "10:00", closes: "12:00" },
    ]);
  });
});

describe("buildChurchJsonLd", () => {
  const base = { siteUrl: "https://example.org", name: "Chiesa", entity, orari };

  it("è un Church con indirizzo, contatti e link", () => {
    const ld = buildChurchJsonLd({ ...base, hiddenKeys: new Set() });
    expect(ld["@type"]).toBe("Church");
    expect(ld.address.addressLocality).toBe("Milano");
    expect(ld.email).toBe(entity.email);
    expect(ld.sameAs).toContain(entity.youtubeUrl);
  });

  it("rispetta i dati nascosti dal pannello", () => {
    const ld = buildChurchJsonLd({
      ...base,
      hiddenKeys: new Set(["ente.youtubeUrl", "ente.facebookUrl", "contatti.emailIndirizzo"]),
    });
    expect(ld).not.toHaveProperty("sameAs");
    expect(ld).not.toHaveProperty("email");
  });
});
