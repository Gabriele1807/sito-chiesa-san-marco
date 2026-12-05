import { describe, it, expect, vi, beforeEach } from "vitest";

let cookieValue: string | undefined;
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => (cookieValue === undefined ? undefined : { value: cookieValue }) }),
}));
vi.mock("next-intl/server", () => ({
  getRequestConfig: (fn: () => Promise<unknown>) => fn,
}));

import requestConfig from "./request";

const load = requestConfig as unknown as () => Promise<{ locale: string; messages: Record<string, unknown> }>;

describe("i18n request config", () => {
  beforeEach(() => {
    cookieValue = undefined;
  });

  it("usa l'italiano senza cookie", async () => {
    expect((await load()).locale).toBe("it");
  });

  it("usa l'arabo con cookie ar", async () => {
    cookieValue = "ar";
    const config = await load();
    expect(config.locale).toBe("ar");
    expect(Object.keys(config.messages).length).toBeGreaterThan(0);
  });

  it("ricade sull'italiano con un cookie sconosciuto invece di fallire", async () => {
    cookieValue = "../../etc/passwd";
    expect((await load()).locale).toBe("it");
  });
});
