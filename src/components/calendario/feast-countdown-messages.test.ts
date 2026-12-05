import { describe, it, expect } from "vitest";
import { IntlMessageFormat } from "intl-messageformat";
import it_ from "../../messages/it.json";
import ar from "../../messages/ar.json";

// Il conto alla festività più vicina (DayCard): i testi ICU devono rendere
// bene singolare/plurale in italiano e le forme del numero in arabo.

const render = (template: string, locale: string, values: Record<string, unknown>) =>
  String(new IntlMessageFormat(template, locale).format(values));

const festa = (locale: "it" | "ar") => (locale === "it" ? "Epifania" : "عيد الغطاس");

describe("calendario.festaTra", () => {
  const itText = (n: number) =>
    render(it_.calendario.festaTra, "it", { n, festa: festa("it"), data: "19 gennaio 2027" });
  const arText = (n: number) =>
    render(ar.calendario.festaTra, "ar", { n, festa: festa("ar"), data: "19 يناير 2027" });

  it("uses the singular in Italian for one day", () => {
    expect(itText(1)).toBe("Manca 1 giorno a Epifania (19 gennaio 2027)");
  });

  it("uses the plural in Italian for several days", () => {
    expect(itText(45)).toBe("Mancano 45 giorni a Epifania (19 gennaio 2027)");
  });

  it("names the feast and the date in Arabic with the right number form", () => {
    expect(arText(1)).toContain("يوم واحد");
    expect(arText(2)).toContain("يومان");
    expect(arText(5)).toContain("5 أيام");
    expect(arText(45)).toContain("45 يومًا");
    for (const n of [1, 2, 5, 45]) expect(arText(n)).toContain(festa("ar"));
  });
});

describe("calendario.festaOggi", () => {
  it("says the feast is today", () => {
    expect(render(it_.calendario.festaOggi, "it", { festa: "Epifania" })).toBe("Oggi è Epifania");
    expect(render(ar.calendario.festaOggi, "ar", { festa: "عيد الغطاس" })).toBe("اليوم عيد الغطاس");
  });
});
