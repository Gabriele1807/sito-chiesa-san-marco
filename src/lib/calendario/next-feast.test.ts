import { describe, it, expect } from "vitest";
import { gregorianToJdn, isoKeyOfJdn } from "./jdn";
import { DEFAULT_CONFIG, type CalendarConfig } from "./resolver";
import { DEFAULT_FIXED_FEASTS } from "./rules";
import { nextFeast } from "./next-feast";

// Date attese: stesse di year.test.ts, ricavate dal riferimento indipendente
// di scripts/confronto-algoritmi/riferimento.py.

const day = (y: number, m: number, d: number) => gregorianToJdn(y, m, d);

describe("nextFeast", () => {
  it("finds the nearest feast of the whole calendar from today's date", () => {
    // 5 dicembre 2026: dentro il digiuno della Natività, che non è una festa.
    // Con la regola del Natale disattivata la prima festa è l'Epifania.
    const next = nextFeast(day(2026, 12, 5));
    expect(next?.id).toBe("epifania");
    expect(next && isoKeyOfJdn(next.start.jdn)).toBe("2027-01-19");
    expect(next?.daysAway).toBe(45);
  });

  it("returns 0 days when today is the feast", () => {
    const next = nextFeast(day(2027, 1, 19));
    expect(next?.id).toBe("epifania");
    expect(next?.daysAway).toBe(0);
  });

  it("returns 1 day on the eve of the feast", () => {
    expect(nextFeast(day(2027, 1, 18))?.daysAway).toBe(1);
  });

  it("moves to the following feast the day after one", () => {
    // Dopo l'Epifania (19 gen 2027) la prossima è l'Annunciazione (7 apr 2027).
    const next = nextFeast(day(2027, 1, 20));
    expect(next?.id).toBe("annunciazione");
    expect(next && isoKeyOfJdn(next.start.jdn)).toBe("2027-04-07");
  });

  it("includes movable feasts", () => {
    // Dopo la Domenica delle Palme (25 apr 2027) viene la Pasqua (2 mag 2027).
    const next = nextFeast(day(2027, 4, 26));
    expect(next?.id).toBe("pasqua");
    expect(next?.kind).toBe("mobile");
    expect(next?.daysAway).toBe(6);
  });

  it("never returns a fast or a period, only feasts", () => {
    // 22 feb 2027 è il primo giorno del digiuno di Giona.
    const next = nextFeast(day(2027, 2, 22));
    expect(next?.kind === "fissa" || next?.kind === "mobile").toBe(true);
    expect(next?.id).toBe("annunciazione");
  });

  it("crosses into the next Coptic year", () => {
    // 23 ago 2027: dopo l'Assunzione (22 ago) l'anno copto 1743 non ha più feste.
    // La prossima è il Nayrouz del 1744 (1 Tut = 12 set 2027).
    const next = nextFeast(day(2027, 8, 23));
    expect(next?.id).toBe("nayrouz");
    expect(next?.start.coptic).toEqual({ year: 1744, month: 1, day: 1 });
    expect(next && isoKeyOfJdn(next.start.jdn)).toBe("2027-09-12");
    expect(next?.daysAway).toBe(20);
  });

  it("includes Christmas once the admin has set its rule", () => {
    for (const value of ["29-koiak", "7-gennaio"]) {
      const config: CalendarConfig = {
        feasts: DEFAULT_FIXED_FEASTS,
        rules: { natale: { enabled: true, value } },
      };
      const next = nextFeast(day(2026, 12, 5), config);
      expect(next?.id).toBe("natale");
      expect(next && isoKeyOfJdn(next.start.jdn)).toBe("2027-01-07");
      expect(next?.daysAway).toBe(33);
    }
  });

  it("uses the feasts of the configuration, including those added by the admin", () => {
    const config: CalendarConfig = {
      feasts: [
        ...DEFAULT_FIXED_FEASTS,
        { id: "festa-locale", month: 4, day: 20, name: { it: "Festa locale", ar: "عيد محلي" } },
      ],
      rules: DEFAULT_CONFIG.rules,
    };
    const next = nextFeast(day(2026, 12, 5), config);
    expect(next?.id).toBe("festa-locale");
    expect(next && isoKeyOfJdn(next.start.jdn)).toBe("2026-12-29");
    expect(next?.daysAway).toBe(24);
    expect(next?.name?.it).toBe("Festa locale");
  });

  it("does not depend on the clock: same input, same result", () => {
    expect(nextFeast(day(2026, 12, 5))).toEqual(nextFeast(day(2026, 12, 5)));
  });
});
