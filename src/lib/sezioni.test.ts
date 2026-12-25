import { describe, expect, it } from "vitest";
import { eLettura, tonoDaPercorso, tonoDi } from "./sezioni";

describe("colore delle sezioni", () => {
  it("dà a ogni sezione il suo colore e il minio a tutto il resto", () => {
    expect(tonoDi("orari")).toBe("indaco");
    expect(tonoDaPercorso("/eventi")).toBe("verderame");
    expect(tonoDaPercorso("/iscrizioni")).toBe("verderame");
    expect(tonoDaPercorso("/calendario")).toBe("minio");
    expect(tonoDaPercorso("/")).toBe("minio");
    expect(tonoDi(undefined)).toBe("minio");
  });
});

describe("pagine di lettura e di consultazione", () => {
  it("distingue gli elenchi dai testi", () => {
    for (const p of ["/letture", "/preghiere", "/chi-siamo", "/privacy", "/libreria/un-testo", "/icone/san-marco"])
      expect(eLettura(p), p).toBe(true);
    for (const p of ["/", "/calendario", "/eventi", "/libreria", "/icone", "/profilo", "/avvisi"])
      expect(eLettura(p), p).toBe(false);
  });
});
