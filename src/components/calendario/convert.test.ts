import { describe, it, expect } from "vitest";
import { gregorianDateToCoptic } from "./convert";

// Date attese: stesse di year.test.ts (riferimento indipendente in
// scripts/confronto-algoritmi/riferimento.py).

describe("gregorianDateToCoptic", () => {
  it("converts the Coptic new year of 1743 A.M.", () => {
    const res = gregorianDateToCoptic({ year: 2026, month: 9, day: 11 });
    expect(res).not.toBe("invalid");
    if (res !== "invalid") expect(res.coptic).toEqual({ year: 1743, month: 1, day: 1 });
  });

  it("converts Epiphany (11 Tubah 1743)", () => {
    const res = gregorianDateToCoptic({ year: 2027, month: 1, day: 19 });
    if (res === "invalid") throw new Error("data valida rifiutata");
    expect(res.coptic).toEqual({ year: 1743, month: 5, day: 11 });
  });

  it("converts the sixth day of Nassi in the leap year 1743", () => {
    const res = gregorianDateToCoptic({ year: 2027, month: 9, day: 11 });
    if (res === "invalid") throw new Error("data valida rifiutata");
    expect(res.coptic).toEqual({ year: 1743, month: 13, day: 6 });
  });

  it("returns the day number so the page can open that day", () => {
    const res = gregorianDateToCoptic({ year: 2026, month: 12, day: 5 });
    if (res === "invalid") throw new Error("data valida rifiutata");
    expect(res.gregorian).toEqual({ year: 2026, month: 12, day: 5 });
  });

  it("rejects dates that do not exist", () => {
    expect(gregorianDateToCoptic({ year: 2027, month: 2, day: 29 })).toBe("invalid");
    expect(gregorianDateToCoptic({ year: 2026, month: 13, day: 1 })).toBe("invalid");
  });

  it("rejects dates before the era of the Martyrs (no Coptic year 0 or negative)", () => {
    expect(gregorianDateToCoptic({ year: 200, month: 1, day: 1 })).toBe("invalid");
  });
});
