import { createTranslator } from "next-intl";
import { describe, expect, it } from "vitest";
import ar from "@/messages/ar.json";
import italiano from "@/messages/it.json";
import { gregorianToJdn } from "../calendario/jdn";
import { formuleLettura, numeroLettera, type Formula } from "./formule";
import { letturePerGiorno } from "./letture";
import type { Lettura } from "./tipi";

const testo = (locale: "it" | "ar", f: Formula) => {
  const t = createTranslator({
    locale,
    messages: locale === "it" ? italiano : ar,
    namespace: "letture.formule",
  }) as (chiave: string, valori?: Record<string, string>) => string;
  return t(f.chiave, {
    nome: f.libro ? t(`nomi.${f.libro}`) : "",
    numero: numeroLettera(f.libro ?? ""),
  });
};
const introduzione = (locale: "it" | "ar", chiave: "paolina" | "cattolica", libro: string) =>
  testo(locale, { chiave, libro });

describe("formule italiane", () => {
  it.each([
    ["ROM", "dalla lettera del nostro santo maestro Paolo ai Romani,"],
    ["1CO", "dalla prima lettera del nostro santo maestro Paolo ai Corinzi,"],
    ["2CO", "dalla seconda lettera del nostro santo maestro Paolo ai Corinzi,"],
    ["GAL", "dalla lettera del nostro santo maestro Paolo ai Galati,"],
    ["EPH", "dalla lettera del nostro santo maestro Paolo agli Efesini,"],
    ["PHP", "dalla lettera del nostro santo maestro Paolo ai Filippesi,"],
    ["COL", "dalla lettera del nostro santo maestro Paolo ai Colossesi,"],
    ["1TH", "dalla prima lettera del nostro santo maestro Paolo ai Tessalonicesi,"],
    ["2TH", "dalla seconda lettera del nostro santo maestro Paolo ai Tessalonicesi,"],
    ["1TI", "dalla prima lettera del nostro santo maestro Paolo a Timoteo,"],
    ["2TI", "dalla seconda lettera del nostro santo maestro Paolo a Timoteo,"],
    ["TIT", "dalla lettera del nostro santo maestro Paolo a Tito,"],
    ["PHM", "dalla lettera del nostro santo maestro Paolo a Filemone,"],
    ["HEB", "dalla lettera del nostro santo maestro Paolo agli Ebrei,"],
  ])("Paolina %s", (libro, atteso) => {
    expect(introduzione("it", "paolina", libro)).toBe(
      `Il Poles, ${atteso} che la sua benedizione sia su tutti noi. Amen.`
    );
  });

  it.each([
    ["JAS", "dalla lettera del nostro santo maestro Giacomo,"],
    ["1PE", "dalla prima lettera del nostro santo maestro Pietro,"],
    ["2PE", "dalla seconda lettera del nostro santo maestro Pietro,"],
    ["1JN", "dalla prima lettera del nostro santo maestro Giovanni,"],
    ["2JN", "dalla seconda lettera del nostro santo maestro Giovanni,"],
    ["3JN", "dalla terza lettera del nostro santo maestro Giovanni,"],
    ["JUD", "dalla lettera del nostro santo maestro Giuda,"],
  ])("Cattolica %s", (libro, atteso) => {
    expect(introduzione("it", "cattolica", libro)).toBe(
      `Il Cathilicon, ${atteso} che la sua benedizione sia con tutti noi. Amen.`
    );
  });
});

describe("formule arabe", () => {
  it.each([
    ["paolina", "ROM", "البولس، فصل من رسالة معلمنا بولس الرسول إلى أهل رومية، بركته المقدسة تكون معنا. آمين."],
    ["paolina", "2CO", "البولس، فصل من رسالة معلمنا بولس الرسول الثانية إلى أهل كورنثوس، بركته المقدسة تكون معنا. آمين."],
    ["paolina", "1TI", "البولس، فصل من رسالة معلمنا بولس الرسول الأولى إلى تيموثاوس، بركته المقدسة تكون معنا. آمين."],
    ["paolina", "HEB", "البولس، فصل من رسالة معلمنا بولس الرسول إلى العبرانيين، بركته المقدسة تكون معنا. آمين."],
    ["cattolica", "JAS", "الكاثوليكون من رسالة معلمنا يعقوب الرسول، بركته المقدسة تكون معنا. آمين."],
    ["cattolica", "1PE", "الكاثوليكون من رسالة معلمنا بطرس الأولى، بركته المقدسة تكون معنا. آمين."],
    ["cattolica", "3JN", "الكاثوليكون من رسالة معلمنا يوحنا الرسول الثالثة، بركته المقدسة تكون معنا. آمين."],
  ] as const)("%s %s", (chiave, libro, atteso) => {
    expect(introduzione("ar", chiave, libro)).toBe(atteso);
  });
});

describe("formule del giorno", () => {
  const letture = (y: number, m: number, d: number, sezione: string) =>
    letturePerGiorno(gregorianToJdn(y, m, d))!.sezioni.find((s) => s.id === sezione)!.letture;
  const chiavi = (l: Lettura) => {
    const { prima, dopo } = formuleLettura(l);
    return [prima.chiave, dopo?.chiave].filter(Boolean).join("+");
  };

  it("Liturgia: ogni lettura con la sua apertura e la sua chiusura", () => {
    const liturgia = letture(2026, 12, 22, "liturgia");
    expect(liturgia.map(chiavi)).toEqual([
      "paolina+paolinaFine",
      "cattolica+cattolicaFine",
      "atti+attiFine",
      "salmo+salmoFine",
      "vangelo",
    ]);
    const salmo = testo("it", formuleLettura(liturgia[3]).prima);
    expect(salmo).toMatch(/^Alzatevi in piedi con timore .* santo maestro Luca l’evangelista, .*\nDai salmi del nostro maestro e profeta, Re Davide/);
    expect(testo("it", formuleLettura(liturgia[4]).prima)).toMatch(/^Sia benedetto Colui che viene/);
  });

  it("Venerdì Santo: quattro Vangeli dopo il Salmo, ognuno con il suo evangelista", () => {
    const ora3 = letture(2027, 4, 30, "ora3").filter((l) => ["salmo", "vangelo"].includes(l.tipo));
    expect(ora3.map(chiavi)).toEqual([
      "salmo+salmoFine",
      "vangelo",
      "vangeloSeguente",
      "vangeloSeguente",
      "vangeloSeguente",
    ]);
    expect(ora3.slice(1).map((l) => l.brano!.rif.libro)).toEqual(["MAT", "MRK", "LUK", "JHN"]);
    expect(testo("it", formuleLettura(ora3[0]).prima)).toContain("santo maestro Matteo l’evangelista");
    expect(testo("it", formuleLettura(ora3[2]).prima)).toContain("santo maestro Marco l’evangelista");
  });

  it("nessun giorno resta con una parte da compilare vuota, nelle due lingue", () => {
    const viste = new Map<string, Formula>();
    for (let j = gregorianToJdn(2026, 9, 11); j < gregorianToJdn(2032, 9, 11); j++) {
      const g = letturePerGiorno(j)!;
      for (const s of [...g.sezioni, ...(g.alternativa?.sezioni ?? [])])
        for (const l of s.letture) {
          const { prima, dopo } = formuleLettura(l);
          for (const f of dopo ? [prima, dopo] : [prima]) viste.set(JSON.stringify(f), f);
          if (l.tipo === "salmo") expect([g.chiave, l.id, typeof l.annuncia]).toEqual([g.chiave, l.id, "string"]);
        }
    }
    expect(viste.size).toBeGreaterThan(30);
    for (const f of viste.values())
      for (const locale of ["it", "ar"] as const) {
        const reso = testo(locale, f);
        expect(reso).not.toMatch(/[{}]|letture\.formule|undefined| {2}| ,| ،/);
      }
  });
});
