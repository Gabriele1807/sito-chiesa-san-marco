import { describe, expect, it } from "vitest";
import {
  eventoPassato,
  formattaDataEvento,
  formattaDataOra,
  giornoAMilano,
  oraEvento,
} from "./date";

describe("eventoPassato", () => {
  const evento = { data: "2026-10-04T09:30" };

  it("resta aperto fino alla fine del giorno, ora di Milano", () => {
    expect(eventoPassato(evento, new Date("2026-10-04T21:59:00Z"))).toBe(false);
    expect(eventoPassato(evento, new Date("2026-10-04T22:01:00Z"))).toBe(true);
  });

  it("per un evento di più giorni conta l'ultimo", () => {
    const campo = { data: "2026-07-10T08:00", dataFine: "2026-07-14T18:00" };
    expect(eventoPassato(campo, new Date("2026-07-12T10:00:00Z"))).toBe(false);
    expect(eventoPassato(campo, new Date("2026-07-15T10:00:00Z"))).toBe(true);
  });

  it("una data illeggibile non chiude l'evento", () => {
    expect(eventoPassato({ data: "da definire" })).toBe(false);
    expect(eventoPassato({ data: "" })).toBe(false);
  });
});

describe("date degli eventi", () => {
  it("restano in ora di Milano in qualunque fuso giri il codice", () => {
    const opzioni = { day: "numeric", month: "long" } as const;
    expect(formattaDataEvento("2026-10-04T23:30", "it", opzioni)).toBe("4 ottobre");
    expect(formattaDataEvento("2026-10-04T00:15", "it", opzioni)).toBe("4 ottobre");
    expect(formattaDataEvento("2026-10-04T22:30:00Z", "it", opzioni)).toBe("5 ottobre");
    expect(formattaDataEvento("2026-10-04", "ar", opzioni)).toBe("٤ أكتوبر");
    expect(formattaDataEvento("chissà", "it", opzioni)).toBe("");
  });

  it("l'ora si mostra solo se è stata indicata", () => {
    expect(oraEvento("2026-10-04T09:30")).toBe("09:30");
    expect(oraEvento("2026-10-04T00:00")).toBeNull();
    expect(oraEvento("2026-10-04")).toBeNull();
  });

  it("giorno e ora in cifre: ore di Milano, e nessuna ora inventata", () => {
    expect(formattaDataOra("2027-01-14T15:00")).toBe("14/01/2027, 15:00");
    expect(formattaDataOra("2027-01-10")).toBe("10/01/2027");
    expect(formattaDataOra("2026-12-25T13:59:00.000Z")).toBe("25/12/2026, 14:59");
    expect(formattaDataOra("")).toBe("");
  });

  it("il giorno cambia alla mezzanotte di Milano", () => {
    expect(giornoAMilano(new Date("2026-12-31T23:30:00Z"))).toBe("2027-01-01");
  });
});
