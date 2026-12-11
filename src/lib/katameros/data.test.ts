import { describe, expect, it } from "vitest";
import { getKatamerosSet, isKnownSetId } from "./data";
import sets from "@/data/katameros/sets.json";

describe("dati del Katameros", () => {
  it("ogni insieme si risolve in letture non vuote", () => {
    const empty: string[] = [];
    for (const id of Object.keys(sets)) {
      const set = getKatamerosSet(id);
      if (!set || set.sections.length === 0) empty.push(id);
      for (const s of set?.sections ?? []) {
        for (const r of s.readings) {
          if (r.verses.length === 0 || r.verses.some((v) => !v.text.trim())) empty.push(`${id}/${r.ref}`);
        }
      }
    }
    expect(empty).toEqual([]);
  });

  it("i giorni annuali hanno Paolino, Cattolico, Atti, Salmo e Vangelo della Liturgia", () => {
    const set = getKatamerosSet("annual:04-01")!;
    const liturgy = set.sections.find((s) => s.type === "liturgia")!;
    expect(liturgy.readings.map((r) => r.kind)).toEqual(["paolino", "cattolico", "atti", "salmo", "vangelo"]);
    expect(liturgy.readings[4].ref).toBe("Gv 10,1-16");
  });

  it("i salmi rispettano le parti di versetto lette (Sal 32,11; 33,1; 32,6)", () => {
    const set = getKatamerosSet("annual:04-09")!;
    const psalm = set.sections[0].readings[0];
    expect(psalm.ref).toBe("Sal 32,11; 33,1; 32,6");
    expect(psalm.verses[2]).toMatchObject({ c: 32, v: 6, text: "Per questo ti prega ogni fedele", partial: true });
  });

  it("le feste che rimandano a un giorno annuale vengono risolte", () => {
    expect(getKatamerosSet("feast:ConstructTheophany")?.sections.length).toBeGreaterThan(0);
  });

  it("rifiuta id sconosciuti o malformati", () => {
    expect(isKnownSetId("annual:14-01")).toBe(false);
    expect(isKnownSetId("__proto__")).toBe(false);
    expect(getKatamerosSet("feast:NonEsiste")).toBeNull();
  });
});
