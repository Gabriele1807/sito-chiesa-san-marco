import testo from "@/data/letture/nuovo-testamento.json";
import testoAr from "@/data/letture/nuovo-testamento-ar.json";
import salmiAr from "@/data/letture/salmi-ar.json";
import salmi from "@/data/letture/salmi.json";
import { describe, expect, it } from "vitest";
import giorni from "@/data/letture/giorni.json";
import { gregorianToJdn } from "../calendario/jdn";
import { letturePerGiorno } from "./letture";
import {
  leggiRiferimento,
  numeriRiferimento,
  riferimentoLettura,
  riferimentoSalmo,
  salmoGreco,
} from "./riferimenti";
import { indiceLetture } from "./indice";
import { daVerificare, type Lettura } from "./tipi";

const di = (y: number, m: number, d: number) => letturePerGiorno(gregorianToJdn(y, m, d))!;
const testoSalmo = (l: Lettura) => l.salmo!.parti.flatMap((p) => p.righe.map((r) => r.testo));

describe("riferimenti", () => {
  it("legge e scrive i formati dei dati e delle fonti", () => {
    const it_ = (r: string) => numeriRiferimento(leggiRiferimento(r), "it");
    expect(it_("MAT 24:42-24:47")).toBe("24,42-47");
    expect(it_("ACT 12:25-13:12")).toBe("12,25–13,12");
    expect(it_("PSA 73:23-24;73:28;9:14")).toBe("73,23-24.28; 9,14");
    expect(it_("EXO 8:20-end")).toBe("8,20ss");
    expect(numeriRiferimento(leggiRiferimento("MAT 24:42-24:47"), "ar")).toBe(
      "\u2067٢٤:\u00a0٤٢-٤٧\u2069"
    );
    expect(numeriRiferimento(leggiRiferimento("ISA 53:7-53:12;12:2-13:10"), "ar")).toBe(
      "\u2067٥٣:\u00a0٧-١٢\u2069؛ \u2067١٢:\u00a0٢–١٣:\u00a0١٠\u2069"
    );
    expect(() => leggiRiferimento("MAT ventiquattro")).toThrow();
  });

  it("converte il numero dei Salmi in quello greco", () => {
    const casi: [number, number, number][] = [
      ...([[1, 1, 1], [8, 1, 8], [9, 1, 9], [10, 1, 9], [11, 1, 10]] as [number, number, number][]),
      ...([[113, 1, 112], [114, 1, 113], [115, 1, 113]] as [number, number, number][]),
      ...([[116, 9, 114], [116, 10, 115], [147, 11, 146], [147, 12, 147]] as [number, number, number][]),
      ...([[118, 24, 117], [146, 1, 145], [148, 1, 148]] as [number, number, number][]),
    ];
    for (const [n, v, greco] of casi) expect([n, v, salmoGreco(n, v)]).toEqual([n, v, greco]);
  });
});

describe("letturePerGiorno", () => {
  it("dà le letture di un giorno feriale nell'ordine della liturgia", () => {
    const giorno = di(2026, 12, 22);
    expect(giorno.chiave).toBe("A04-13");
    expect(giorno.sezioni.map((s) => s.nome)).toEqual(["vespri", "mattutino", "liturgia"]);
    expect(giorno.sezioni[2].letture.map((l) => l.tipo)).toEqual([
      ...["paolina", "cattolica", "atti", "salmo", "vangelo"],
    ]);
    const vangelo = giorno.sezioni[2].letture[4].brano!;
    expect(vangelo.rif.libro).toBe("LUK");
    expect(vangelo.versetti).toHaveLength(25);
  });

  it("legge a Pasqua solo le parti dei versetti previste dalla liturgia", () => {
    const liturgia = di(2027, 5, 2).sezioni.find((s) => s.nome === "liturgia")!;
    const salmo = liturgia.letture.find((l) => l.tipo === "salmo")!;
    expect(testoSalmo(salmo)).toEqual([
      "Questo è il giorno fatto dal Signore:",
      "rallegriamoci ed esultiamo in esso.",
      "Dona, Signore, la tua salvezza,",
      "dona, Signore, la vittoria!",
      "Dio, il Signore è nostra luce.",
    ]);
    expect(salmo.salmo!.parti[0].parziali).toEqual([27]);
    expect(numeriRiferimento(riferimentoLettura(salmo), "it")).toBe("118,24-25.27");
  });

  it("dà le ore della Settimana Santa, con la vigilia dichiarata", () => {
    const lunedi = di(2027, 4, 26);
    expect(lunedi.sezioni.map((s) => s.id)).toEqual([
      ...["ora1", "ora3", "ora6", "ora9", "ora11"],
      ...["martedi-ora1", "martedi-ora3", "martedi-ora6", "martedi-ora9", "martedi-ora11"],
    ]);
    expect(lunedi.sezioni[5].vigiliaDi).toBe("martedi");
    expect(lunedi.sezioni[0].profezie.length).toBeGreaterThan(0);
  });

  it("segnala le divergenze con entrambe le versioni", () => {
    const pasqua = di(2027, 5, 2).sezioni.find((s) => s.nome === "liturgia")!;
    const paolina = pasqua.letture[0];
    expect(daVerificare(paolina)).toBe(true);
    // La versione di due fonti su tre (fino al versetto 50) è quella principale
    expect(paolina.brano!.versetti.length).toBe(paolina.altra!.brano!.versetti.length + 1);
    const croce = di(2026, 9, 27);
    expect(croce.alternativa?.motivo).toBe("festa-domenica");
    expect(croce.alternativa?.sezioni[0].id).toBe("altra-vespri");
  });

  it("riassume il giorno in un indice: letture nei giorni comuni, ore nella Settimana Santa", () => {
    const comune = indiceLetture(di(2026, 12, 22).sezioni);
    expect(comune.map((v) => v.id)).toEqual([
      ...["vespri", "mattutino", "liturgia-1", "liturgia-2", "liturgia-3"],
      ...["liturgia-4", "liturgia-5"],
    ]);
    expect(comune[2]).toMatchObject({ gruppo: "tipi", nome: "paolina" });
    const venerdi = indiceLetture(di(2027, 4, 30).sezioni);
    expect(venerdi.map((v) => v.nome)).toEqual([
      ...["ora1", "ora3", "ora6", "ora9", "ora11", "ora12"],
    ]);
    expect(venerdi[0].riferimenti).toHaveLength(6);
  });

  it("riporta i versetti che il PDF omette o unisce", () => {
    const note = Object.values(giorni as unknown as Record<string, { l?: { r?: string }[] }[]>);
    expect(note.length).toBeGreaterThan(400);
    // Atti 8,37 non è nel testo della Bibbia di Gerusalemme
    let trovata = false;
    for (let j = gregorianToJdn(2026, 9, 11); j < gregorianToJdn(2027, 9, 11) && !trovata; j++) {
      for (const s of letturePerGiorno(j)!.sezioni)
        for (const l of s.letture)
          if (l.brano?.note.some((n) => n.tipo === "omesso" && n.c === 8 && n.v === 37)) {
            trovata = true;
            expect(l.brano.versetti.some((x) => x.c === 8 && x.v === 37)).toBe(false);
          }
    }
    expect(trovata).toBe(true);
  });

  it("ha testo per ogni lettura di ogni giorno, o il solo riferimento dichiarato", () => {
    const vuote: string[] = [];
    // Due anni liturgici interi, con Pasqua in date diverse
    for (let j = gregorianToJdn(2026, 9, 11); j < gregorianToJdn(2028, 9, 11); j++) {
      const giorno = letturePerGiorno(j)!;
      for (const s of [...giorno.sezioni, ...(giorno.alternativa?.sezioni ?? [])]) {
        if (!s.letture.length && !s.profezie.length) vuote.push(`${giorno.chiave} ${s.id}`);
        for (const l of s.letture) {
          const righe = l.salmo ? testoSalmo(l) : (l.brano?.versetti.map((v) => v.testo) ?? []);
          const ok = righe.length > 0 && righe.every((r) => /\p{L}/u.test(r));
          if (!ok && !l.soloRif) vuote.push(`${giorno.chiave} ${l.id}`);
        }
      }
    }
    expect(vuote).toEqual([]);
  });
});

describe("testo del Nuovo Testamento", () => {
  it("non ha residui di impaginazione in coda ai versetti", () => {
    const residui = Object.entries(testo as unknown as Record<string, Record<string, [number, string][]>>)
      .flatMap(([libro, capitoli]) =>
        Object.entries(capitoli).flatMap(([c, versetti]) =>
          versetti.filter(([, t]) => /\d|\n\W*$|^\s|\s$/.test(t)).map(([v]) => `${libro} ${c}:${v}`)
        )
      );
    expect(residui).toEqual([]);
  });
});

describe("versioni discordanti", () => {
  const da = gregorianToJdn(2024, 1, 1);
  const giorni = Array.from({ length: 366 * 12 }, (_, i) => letturePerGiorno(da + i)!);
  const letture = giorni.flatMap((g) => g.sezioni.flatMap((x) => x.letture));

  it("il riferimento dell'altro Salmo ha i numeri dei versetti mostrati", () => {
    const altri = letture.flatMap((l) => (l.altra?.salmo ? [l.altra] : []));
    expect(altri.length).toBeGreaterThan(0);
    for (const { rif, salmo } of altri) expect(rif).toEqual(riferimentoSalmo(salmo!.parti));
  });

  it("le profezie hanno solo riferimenti di Daniele e dei Re che esistono", () => {
    const tutte = giorni.flatMap((g) => g.sezioni.flatMap((x) => x.profezie));
    const daniele = tutte.filter((r) => r.libro === "DAN").flatMap((r) => r.intervalli);
    expect(daniele).toContainEqual([14, 1, 14, 42]);
    expect(daniele).not.toContainEqual([1, 1, 1, 42]);
    const re = tutte.filter((r) => r.libro === "2KI").flatMap((r) => r.intervalli);
    expect(re).toContainEqual([5, 1, 5, 27]);
  });

  it("ogni versione alternativa è davvero diversa e i versetti assenti sono annotati", () => {
    const sbagliate: string[] = [];
    for (const g of giorni)
      for (const x of [...g.sezioni, ...(g.alternativa?.sezioni ?? [])])
        for (const l of x.letture) {
          const qui = JSON.stringify(riferimentoLettura(l));
          if (l.altra && JSON.stringify(l.altra.rif) === qui) sbagliate.push(`${g.chiave} ${l.id}`);
          for (const b of [l.brano, l.altra?.brano]) {
            if (!b) continue;
            // I versetti sono in ordine, senza buchi non dichiarati
            for (let i = 1; i < b.versetti.length; i++) {
              const [p, q] = [b.versetti[i - 1], b.versetti[i]];
              const dichiarato = b.note.some((n) => n.c === q.c && n.v > p.v && n.v < q.v);
              const stacco = b.rif.intervalli.some(([c, v]) => c === q.c && v === q.v);
              if (p.c === q.c && q.v !== p.v + 1 && !dichiarato && !stacco)
                sbagliate.push(`${g.chiave} ${l.id} ${q.c}:${q.v}`);
            }
          }
        }
    expect([...new Set(sbagliate)]).toEqual([]);
  });

  it("le ore della Settimana Santa seguono la versione di più fonti e mostrano l'altra", () => {
    const ora = di(2027, 4, 27).sezioni.find((s) => s.id === "mercoledi-ora6")!;
    const numeri = (r: Parameters<typeof numeriRiferimento>[0]) => numeriRiferimento(r, "it");
    expect(ora.profezie.map(numeri)).toEqual(["13,9; 16,9-13"]);
    expect(ora.profezieAltre!.map(numeri)).toEqual(["13,9-14", "16,9-13"]);
    const venerdi = di(2027, 4, 30).sezioni[0].letture[0];
    expect(venerdi.unaFonte).toBe(true);
  });

  it("il Salmo 89 dei Vespri segue l'ordine di copto e arabo", () => {
    const salmo = letture.find((l) => l.salmo?.parti[0].numero === 89 && l.salmo.parti[0].righe[0].v === 30);
    expect(testoSalmo(salmo!)).toEqual([
      "Stabilirò per sempre la sua discendenza,",
      "il suo trono davanti a me quanto il sole,",
      "In eterno durerà la sua discendenza,",
      "il suo trono come i giorni del cielo.",
    ]);
  });

  it("una nota sul testo greco non rende la lettura da verificare", () => {
    const conNota = letture.filter((l) => l.salmo?.nota && !l.altra && !l.salmo.dubbio);
    expect(conNota.length).toBeGreaterThan(0);
    for (const l of conNota) expect(daVerificare(l)).toBe(false);
  });
});

describe("letture in arabo", () => {
  const da = gregorianToJdn(2024, 1, 1);
  const date = Array.from({ length: 366 * 12 }, (_, i) => da + i);

  it("hanno lo stesso ordine e gli stessi libri dell'italiano, con testo arabo ovunque", () => {
    const errori: string[] = [];
    for (const j of date) {
      const [it_, ar] = [letturePerGiorno(j)!, letturePerGiorno(j, "ar")!];
      const tutte = (g: typeof ar) =>
        [...g.sezioni, ...(g.alternativa?.sezioni ?? [])].flatMap((s) => s.letture);
      const forma = (g: typeof ar) =>
        tutte(g).map((l) => `${l.id} ${l.tipo} ${riferimentoLettura(l).libro} ${l.annuncia ?? ""}`);
      if (forma(it_).join() !== forma(ar).join()) errori.push(`${ar.chiave} forma`);
      for (const l of tutte(ar)) {
        const righe = l.salmo ? [l.salmo.testo!] : (l.brano?.versetti.map((v) => v.testo) ?? []);
        const arabo = righe.length > 0 && righe.every((r) => /\p{Script=Arabic}/u.test(r) && !/[A-Za-z\d]/.test(r));
        if (!arabo && !l.soloRif) errori.push(`${ar.chiave} ${l.id}`);
        if (l.brano?.note.length || l.salmo?.nota || l.salmo?.dubbio) errori.push(`${ar.chiave} ${l.id} nota`);
        // Il riferimento finisce davvero all'ultimo versetto mostrato
        const fine = l.brano?.versetti.at(-1);
        const [, , c, v] = l.brano?.rif.intervalli.at(-1) ?? [];
        if (fine && (fine.c !== c || fine.v !== v)) errori.push(`${ar.chiave} ${l.id} fine`);
        if (l.altra && JSON.stringify(l.altra.rif) === JSON.stringify(riferimentoLettura(l)))
          errori.push(`${ar.chiave} ${l.id} versioni uguali`);
      }
    }
    expect([...new Set(errori)]).toEqual([]);
  });

  it("ogni taglio dei Salmi ha il testo arabo, dello stesso Salmo dell'italiano", () => {
    const it_ = salmi as unknown as Record<string, { p: { n: number }[] }>;
    const ar = salmiAr as unknown as Record<string, [string, string]>;
    // Tutti e soli i tagli usati nei giorni
    const usati = new Set(JSON.stringify(giorni).match(/(?<="s":")u\d+/g));
    expect(Object.keys(ar).sort()).toEqual([...usati].sort());
    for (const [id, [rif]] of Object.entries(ar)) {
      const numeri = new Set(leggiRiferimento(rif).intervalli.map(([n]) => n));
      expect([id, ...numeri]).toEqual([id, ...new Set(it_[id].p.map((p) => p.n))]);
    }
  });

  it("numera i versetti come la Van Dyck, non come il PDF italiano", () => {
    // Salmo 51: il PDF conta il titolo come versetti 1 e 2
    const lettura = (lingua: "it" | "ar") =>
      date.flatMap((j) => letturePerGiorno(j, lingua)!.sezioni.flatMap((s) => s.letture));
    const cinquantuno = (l: Lettura) => l.salmo?.rif.intervalli[0][0] === 51;
    const [a, b] = [lettura("it").find(cinquantuno)!, lettura("ar").find(cinquantuno)!];
    expect(a.salmo!.rif.intervalli[0][1] - b.salmo!.rif.intervalli[0][1]).toBe(2);
    const libri = testoAr as unknown as Record<string, Record<string, [number, string][]>>;
    expect(libri.ACT["2"].at(-1)![0]).toBe(47);
    expect(libri["3JN"]["1"].at(-1)![0]).toBe(14);
  });
});
