import { describe, expect, it } from "vitest";
import giorni from "@/data/letture/giorni.json";
import { gregorianToJdn, isoKeyOfJdn } from "../calendario/jdn";
import { chiaveLetture } from "./chiave";
import stTakla from "./st-takla.fixture.json";

const di = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return chiaveLetture(gregorianToJdn(y, m, d));
};

/**
 * Giorni in cui la chiave principale non è quella di St-Takla e non c'è
 * un'alternativa di calendario da mostrare. Ogni riga ha il suo motivo.
 */
const ECCEZIONI: Record<string, string[]> = {
  // Il sito-fonte assegna un'altra tabella; Bishoy, Katameros e l'edizione di
  // Ottawa concordano contro. La pagina mostra comunque la versione `chiave*`.
  tabella: [
    ...["2026-01-01", "2026-03-07", "2026-03-26", "2026-06-18", "2026-07-16", "2026-08-25"],
    ...["2026-10-20", "2026-11-20", "2026-11-28", "2027-01-01", "2027-03-27", "2027-04-15"],
    ...["2027-07-16", "2027-08-02", "2027-08-25", "2027-10-21", "2027-11-29", "2028-08-02"],
    ...["2028-11-20", "2029-06-18", "2040-03-09"],
  ],
  // Natale è sempre il 7 gennaio: qui la fonte segue il solo giorno di Kiahk
  // o sposta la vigilia, in modo diverso da un anno all'altro.
  natale: [
    ...["2028-01-06", "2028-01-07", "2029-01-06", "2032-01-06", "2032-01-08"],
    ...["2034-01-06", "2034-01-07"],
  ],
  // In questi anni la fonte sposta di una settimana la Cinquantina.
  cinquantina: ["2028-06-11", "2029-06-03", "2033-05-08"],
};
const MOTIVO = new Map(Object.entries(ECCEZIONI).flatMap(([k, l]) => l.map((d) => [d, k])));

describe("chiaveLetture", () => {
  it("concorda con St-Takla su tutte le date raccolte, salvo le eccezioni motivate", () => {
    const diverse: string[] = [];
    const inutili = new Set(MOTIVO.keys());
    for (const [iso, chiavi] of Object.entries(stTakla as Record<string, string[]>)) {
      const r = di(iso);
      if (chiavi.includes(r.chiave)) continue;
      inutili.delete(iso);
      // Se le fonti divergono, la versione di St-Takla dev'essere l'alternativa mostrata.
      const mostrata =
        r.alternativa &&
        (chiavi.includes(r.alternativa.chiave) || r.alternativa.chiave === "A09-24");
      const conTabella = MOTIVO.get(iso) === "tabella" && chiavi.includes(`${r.chiave}*`);
      const nota = ["natale", "cinquantina"].includes(MOTIVO.get(iso) ?? "");
      if (!mostrata && !conTabella && !nota) diverse.push(`${iso} ${r.chiave} ≠ ${chiavi[0]}`);
    }
    expect(diverse).toEqual([]);
    expect([...inutili]).toEqual([]);
  });

  it("ha dati per ogni giorno, dal 1950 al 2199", () => {
    const mancanti = new Set<string>();
    for (let j = gregorianToJdn(1950, 1, 1); j < gregorianToJdn(2200, 1, 1); j++) {
      const r = chiaveLetture(j);
      for (const k of [r.chiave, r.alternativa?.chiave]) {
        if (k && !(k in giorni)) mancanti.add(`${k} (${isoKeyOfJdn(j)})`);
      }
    }
    expect([...mancanti]).toEqual([]);
  });

  it("celebra Natale il 7 gennaio, anche quando è il 28 Kiahk", () => {
    expect(di("2027-01-06")).toEqual({ chiave: "A04-28" });
    expect(di("2027-01-07")).toEqual({ chiave: "A04-29" });
    expect(di("2027-01-08")).toEqual({ chiave: "A04-30" });
    expect(di("2028-01-06")).toEqual({ chiave: "A04-28" });
    expect(di("2028-01-07")).toEqual({ chiave: "A04-29" });
    expect(di("2028-01-08")).toEqual({ chiave: "A04-29" });
    expect(di("2028-01-09")).toEqual({ chiave: "A04-30" });
  });

  it("segue la Pasqua per Giona, Quaresima, Settimana Santa e Cinquantina", () => {
    expect(di("2027-02-22").chiave).toBe("E-69");
    expect(di("2027-03-08").chiave).toBe("E-55");
    expect(di("2027-04-25").chiave).toBe("E-7");
    expect(di("2027-05-02").chiave).toBe("E+0");
    expect(di("2027-06-10").chiave).toBe("E+39");
    expect(di("2027-06-20").chiave).toBe("E+49");
    expect(di("2027-06-21").chiave).toBe("A10-14");
  });

  it("legge le feste fisse di domenica e segnala dove le fonti non concordano", () => {
    // 21 febbraio 2027: seconda domenica di Amshir
    expect(di("2027-02-21")).toEqual({ chiave: "S06-2" });
    // Croce di domenica
    expect(di("2026-09-27")).toEqual({
      chiave: "A01-17",
      alternativa: { chiave: "S01-3", motivo: "festa-domenica" },
    });
    // 29 del mese copto di domenica
    expect(di("2027-10-10")).toEqual({
      chiave: "A07-29",
      alternativa: { chiave: "S5a", motivo: "domenica-29" },
    });
  });

  it("celebra l'Annunciazione in Quaresima ma non nella Settimana Santa", () => {
    expect(di("2027-04-07").chiave).toBe("A07-29");
    expect(di("2026-04-07").chiave).toBe("E-5");
  });
});
