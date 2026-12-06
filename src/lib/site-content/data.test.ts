import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn }));

import { getOverridesSafe, resetOverridesBreaker } from "./data";
import { hiddenKeys } from "./merge";

const sample = { "contatti.telefonoOrari": { it: "Lun 10:00" } };

describe("getOverridesSafe", () => {
  beforeEach(() => {
    resetOverridesBreaker();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("restituisce le modifiche lette dal database", async () => {
    expect(await getOverridesSafe(async () => sample)).toEqual({ data: sample, fallback: false });
  });

  it("conserva lo stato nascosto solo dei campi nascondibili", async () => {
    const res = await getOverridesSafe(async () => ({
      "contatti.emailIndirizzo": { hidden: true },
      "home.heroTitle": { hidden: true },
      "contatti.telefonoOrari": { it: "Lun 10:00", hidden: true },
    }));
    expect(res.data).toEqual({
      "contatti.emailIndirizzo": { hidden: true },
      "contatti.telefonoOrari": { it: "Lun 10:00", hidden: true },
    });
    expect([...hiddenKeys(res.data)].sort()).toEqual(["contatti.emailIndirizzo", "contatti.telefonoOrari"]);
  });

  it("con il database spento usa i testi predefiniti, senza errori", async () => {
    const res = await getOverridesSafe(async () => {
      throw new Error("ECONNREFUSED");
    });
    expect(res).toEqual({ data: {}, fallback: true });
  });

  it("con il database lento non blocca la pagina oltre il tempo massimo", async () => {
    const t0 = Date.now();
    const res = await getOverridesSafe(() => new Promise(() => {}), { timeoutMs: 30 });
    expect(res.fallback).toBe(true);
    expect(Date.now() - t0).toBeLessThan(500);
  });

  it("dopo un errore non riprova a ogni richiesta ma aspetta una pausa", async () => {
    let calls = 0;
    const failing = async () => {
      calls++;
      throw new Error("down");
    };
    const t = 1_000_000;
    await getOverridesSafe(failing, { now: () => t });
    await getOverridesSafe(failing, { now: () => t + 1_000 });
    expect(calls).toBe(1);
    await getOverridesSafe(failing, { now: () => t + 60_000 });
    expect(calls).toBe(2);
  });

  it("dopo la pausa torna a leggere e si riprende", async () => {
    const t = 2_000_000;
    await getOverridesSafe(async () => { throw new Error("down"); }, { now: () => t });
    const res = await getOverridesSafe(async () => sample, { now: () => t + 60_000 });
    expect(res).toEqual({ data: sample, fallback: false });
  });

  it("scarta documenti malformati invece di rompere", async () => {
    const res = await getOverridesSafe(async () => ({ "contatti.telefonoOrari": null, ok: { it: 5 } }) as never);
    expect(res.data).toEqual({});
  });
});
