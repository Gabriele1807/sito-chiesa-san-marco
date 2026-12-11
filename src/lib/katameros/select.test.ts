import { describe, expect, it } from "vitest";
import { gregorianToJdn } from "@/lib/calendario/jdn";
import { selectKatameros } from "./select";
import fixture from "./select.fixture.json";
import sets from "@/data/katameros/sets.json";

const jdnOf = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return gregorianToJdn(y, m, d);
};

describe("selectKatameros", () => {
  it("coincide con il riferimento (porting di katameros-api) per ogni giorno 2025-2032", () => {
    const diffs: string[] = [];
    for (const [iso, expected] of Object.entries(fixture as Record<string, string>)) {
      const got = selectKatameros(jdnOf(iso)).setId;
      if (got !== expected) diffs.push(`${iso}: ${got} ≠ ${expected}`);
    }
    expect(diffs).toEqual([]);
  });

  it("ogni giorno ha un insieme di letture esistente", () => {
    const missing = Object.keys(fixture).filter(
      (iso) => !(selectKatameros(jdnOf(iso)).setId in (sets as Record<string, unknown>))
    );
    expect(missing).toEqual([]);
  });

  it("riconosce le feste principali", () => {
    expect(selectKatameros(jdnOf("2027-01-07"))).toMatchObject({ feast: "natale" });
    expect(selectKatameros(jdnOf("2027-05-02"))).toMatchObject({ setId: "feast:ConstructEaster", feast: "pasqua" });
    expect(selectKatameros(jdnOf("2027-01-19"))).toMatchObject({ setId: "annual:05-11", feast: "teofania" });
  });

  it("Grande Quaresima e Cinquantina", () => {
    // Pasqua copta 2027: 2 maggio → Quaresima dall'8 marzo
    expect(selectKatameros(jdnOf("2027-03-10"))).toMatchObject({ setId: "lent:1-3", period: "quaresima" });
    expect(selectKatameros(jdnOf("2027-05-20"))).toMatchObject({ setId: "pentecost:3-4", period: "cinquantina" });
  });

  it("domeniche del mese copto", () => {
    // 13 dicembre 2026 = 4 Kiahk, prima domenica di Kiahk
    expect(selectKatameros(jdnOf("2026-12-13"))).toMatchObject({ setId: "sunday:04-1", sunday: 1 });
  });

  it("rispetta il Natale indicato dalle regole del calendario", () => {
    const jdn = jdnOf("2027-01-06");
    expect(selectKatameros(jdn, { isNativity: true }).setId).toBe("feast:ConstructChristmas");
  });
});
