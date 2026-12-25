import { describe, it, expect } from "vitest";
import {
  getNextCelebration,
  inizioInMinuti,
  localizeGiorno,
  ordinaPerOrario,
  separaOrario,
  shortGiorno,
} from "./next-celebration";
import type { OrarioSettimanale } from "@/types";

const orari: OrarioSettimanale[] = [
  { giorno: "Domenica", celebrazioni: [{ tipo: "Divina Liturgia", orario: "09:00" }] },
  { giorno: "Mercoledì", celebrazioni: [{ tipo: "Vespri", orario: "19:00" }] },
];

describe("getNextCelebration", () => {
  it("picks a later celebration on the same day", () => {
    // mercoledì 30 settembre 2026, 18:00 a Milano
    expect(getNextCelebration(orari, new Date("2026-09-30T18:00:00+02:00"))).toMatchObject({
      giorno: "Mercoledì",
      tipo: "Vespri",
    });
  });

  it("moves to the following days once today's are over", () => {
    // mercoledì 30 settembre 2026, 20:00 a Milano
    expect(getNextCelebration(orari, new Date("2026-09-30T20:00:00+02:00"))).toMatchObject({
      giorno: "Domenica",
      orario: "09:00",
    });
  });

  it("returns null without schedules", () => {
    expect(getNextCelebration([])).toBeNull();
  });

  it("sceglie la prima per orario anche se le voci sono state inserite in disordine", () => {
    const disordine: OrarioSettimanale[] = [
      {
        giorno: "Domenica",
        celebrazioni: [
          { tipo: "Scuola domenicale", orario: "11:45" },
          { tipo: "Divina Liturgia", orario: "08:30 – 11:30" },
        ],
      },
    ];
    // sabato 26 dicembre 2026, 20:00 a Milano
    expect(getNextCelebration(disordine, new Date("2026-12-26T19:00:00Z"))).toMatchObject({
      tipo: "Divina Liturgia",
      traGiorni: 1,
    });
  });

  it("legge anche gli orari scritti con il punto", () => {
    const punto: OrarioSettimanale[] = [
      { giorno: "Mercoledì", celebrazioni: [{ tipo: "Liturgia", orario: "8.30 – 10.30" }] },
    ];
    expect(getNextCelebration(punto, new Date("2026-09-30T05:00:00Z"))).toMatchObject({
      tipo: "Liturgia",
      traGiorni: 0,
    });
  });

  it("usa l'ora di Milano, non quella del server o del telefono", () => {
    // Le 23:30 UTC di sabato sono già le 00:30 di domenica a Milano.
    expect(getNextCelebration(orari, new Date("2026-12-26T23:30:00Z"))).toMatchObject({
      giorno: "Domenica",
      traGiorni: 0,
    });
  });

  it("dopo l'unica celebrazione della settimana indica quella fra sette giorni", () => {
    const una: OrarioSettimanale[] = [
      { giorno: "Domenica", celebrazioni: [{ tipo: "Divina Liturgia", orario: "09:00" }] },
    ];
    // domenica 27 dicembre 2026, 12:00 a Milano
    expect(getNextCelebration(una, new Date("2026-12-27T11:00:00Z"))).toMatchObject({
      giorno: "Domenica",
      traGiorni: 7,
    });
  });
});

describe("orari scritti a mano", () => {
  it("riconosce l'inizio e scarta ciò che non è un orario", () => {
    expect(inizioInMinuti("08:00 – 11:00")).toBe(480);
    expect(inizioInMinuti(" 8.30")).toBe(510);
    expect(inizioInMinuti("dopo la liturgia")).toBeNull();
    expect(inizioInMinuti("25:00")).toBeNull();
    expect(inizioInMinuti("10:75")).toBeNull();
  });

  it("separa inizio e fine solo se non c'è altro testo", () => {
    expect(separaOrario("08:00 – 11:00")).toEqual({ inizio: "08:00", fine: "11:00" });
    expect(separaOrario("8.30-10.30")).toEqual({ inizio: "8:30", fine: "10:30" });
    expect(separaOrario("20:30")).toEqual({ inizio: "20:30", fine: undefined });
    expect(separaOrario("19:00 circa")).toBeNull();
  });

  it("ordina per orario e tiene in fondo le voci senza orario", () => {
    const voci = [{ orario: "da definire" }, { orario: "19:00" }, { orario: "7.30" }];
    expect(ordinaPerOrario(voci).map((v) => v.orario)).toEqual(["7.30", "19:00", "da definire"]);
  });
});

describe("localizeGiorno", () => {
  it("translates the stored Italian day names to Arabic", () => {
    expect(localizeGiorno("Domenica", "ar")).toBe("الأحد");
    expect(localizeGiorno("Venerdì", "ar")).toBe("الجمعة");
  });

  it("keeps Italian and unknown values unchanged", () => {
    expect(localizeGiorno("Domenica", "it")).toBe("Domenica");
    expect(localizeGiorno("Festa", "ar")).toBe("Festa");
  });
});

describe("shortGiorno", () => {
  it("abbreviates Italian day names and keeps Arabic ones whole", () => {
    expect(shortGiorno("Mercoledì", "it")).toBe("Mer");
    expect(shortGiorno("Domenica", "ar")).toBe("الأحد");
    expect(shortGiorno("Festa", "it")).toBe("Festa");
  });
});
