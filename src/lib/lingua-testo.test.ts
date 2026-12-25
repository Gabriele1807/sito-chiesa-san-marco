import { describe, expect, it } from "vitest";
import { contieneArabo, linguaTesto } from "./lingua-testo";

describe("lingua di un testo salvato", () => {
  it("riconosce italiano e arabo", () => {
    expect(linguaTesto("Padre nostro, che sei nei cieli")).toBe("it");
    expect(linguaTesto("أبانا الذي في السماوات")).toBe("ar");
  });

  it("una citazione nell'altra lingua non cambia la lingua del testo", () => {
    expect(linguaTesto("Il celebrante dice: «إيريني باسي», cioè «Pace a tutti».")).toBe("it");
    expect(linguaTesto("يقول الكاهن: «Pace»، ثم يرد الشعب: ولروحك أيضًا.")).toBe("ar");
  });

  it("un testo vuoto, solo numeri o copto resta in caratteri latini e copti", () => {
    expect(linguaTesto("")).toBe("it");
    expect(linguaTesto("1743")).toBe("it");
    expect(linguaTesto("Ⲡⲉⲛⲓⲱⲧ")).toBe("it");
  });

  it("dice se c'è almeno una lettera araba, anche chiamata più volte", () => {
    for (let i = 0; i < 3; i++) expect(contieneArabo("Maria مريم")).toBe(true);
    expect(contieneArabo("Maria")).toBe(false);
  });
});
