import { describe, expect, it } from "vitest";
import { buildCsp, generateNonce } from "./csp";

function directive(csp: string, name: string): string | undefined {
  return csp
    .split(";")
    .map((d) => d.trim())
    .find((d) => d === name || d.startsWith(`${name} `));
}

describe("buildCsp", () => {
  const prod = buildCsp({ nonce: "abc123", isDev: false, supabaseOrigin: "https://x.supabase.co" });

  it("script-src usa nonce e strict-dynamic, senza unsafe-inline né unsafe-eval in produzione", () => {
    const s = directive(prod, "script-src")!;
    expect(s).toContain("'nonce-abc123'");
    expect(s).toContain("'strict-dynamic'");
    expect(s).not.toContain("'unsafe-inline'");
    expect(s).not.toContain("'unsafe-eval'");
  });

  it("unsafe-eval solo in sviluppo", () => {
    const dev = buildCsp({ nonce: "n", isDev: true });
    expect(directive(dev, "script-src")).toContain("'unsafe-eval'");
    expect(directive(dev, "upgrade-insecure-requests")).toBeUndefined();
  });

  it("gli elementi <style> richiedono il nonce, gli attributi style restano ammessi", () => {
    expect(directive(prod, "style-src-elem")).toBe("style-src-elem 'self' 'nonce-abc123'");
    expect(directive(prod, "style-src-attr")).toBe("style-src-attr 'unsafe-inline'");
  });

  it("blocca framing, plugin e base-uri esterni", () => {
    expect(directive(prod, "frame-ancestors")).toBe("frame-ancestors 'none'");
    expect(directive(prod, "object-src")).toBe("object-src 'none'");
    expect(directive(prod, "base-uri")).toBe("base-uri 'self'");
    expect(directive(prod, "upgrade-insecure-requests")).toBeDefined();
  });

  it("aggiunge l'origine Supabase a connect-src", () => {
    expect(directive(prod, "connect-src")).toContain("https://x.supabase.co");
  });
});

describe("generateNonce", () => {
  it("genera valori diversi e in base64", () => {
    const a = generateNonce();
    const b = generateNonce();
    expect(a).not.toBe(b);
    expect(a).toMatch(/^[A-Za-z0-9+/]+=*$/);
  });
});
