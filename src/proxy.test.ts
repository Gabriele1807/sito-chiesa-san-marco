import { describe, it, expect, beforeAll } from "vitest";
import { NextRequest } from "next/server";
import { proxy, config } from "./proxy";
import { signJwt } from "@/lib/auth/jwt";

function req(path: string, cookie?: string, init: { method?: string; headers?: Record<string, string> } = {}) {
  return new NextRequest(`http://localhost${path}`, {
    method: init.method ?? "GET",
    headers: { ...(cookie ? { cookie } : {}), ...(init.headers ?? {}) },
  });
}

describe("proxy (/api/admin/*)", () => {
  beforeAll(() => {
    process.env.ADMIN_SESSION_SECRET = "test-secret-at-least-32-characters-long";
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.KV_REST_API_URL;
  });

  it("matches every API route plus pages (excluding static assets)", () => {
    expect(config.matcher[0]).toBe("/api/:path*");
    const pages = config.matcher[1] as { source: string };
    const re = new RegExp(`^${pages.source}$`);
    expect(re.test("/")).toBe(true);
    expect(re.test("/privacy")).toBe(true);
    expect(re.test("/admin/login")).toBe(true);
    expect(re.test("/api/auth/login")).toBe(false);
    expect(re.test("/_next/static/chunks/a.js")).toBe(false);
    expect(re.test("/sw.js")).toBe(false);
    expect(re.test("/icons/icon-192.png")).toBe(false);
    expect(re.test("/_vercel/insights/script.js")).toBe(false);
  });

  it("rejects admin API calls without a session", async () => {
    const res = await proxy(req("/api/admin/eventi"));
    expect(res.status).toBe(401);
  });

  it("rejects a user session token used on admin routes", async () => {
    const token = await signJwt({ sub: "u1", sessionType: "user" }, 3600);
    const res = await proxy(req("/api/admin/eventi", `admin_session=${token}`));
    expect(res.status).toBe(401);
  });

  it("lets login/logout and valid admin sessions through", async () => {
    expect((await proxy(req("/api/admin/login"))).headers.get("x-middleware-next")).toBe("1");
    const token = await signJwt({ sub: "a1", sessionType: "admin" }, 3600);
    const res = await proxy(req("/api/admin/eventi", `admin_session=${token}`));
    expect(res.headers.get("x-middleware-next")).toBe("1");
  });
});

describe("proxy (pagine: CSP con nonce)", () => {
  it("imposta una CSP con nonce diverso a ogni richiesta, anche sull'header della richiesta", async () => {
    const a = await proxy(req("/"));
    const b = await proxy(req("/privacy"));
    const cspA = a.headers.get("content-security-policy")!;
    const cspB = b.headers.get("content-security-policy")!;
    expect(cspA).toMatch(/script-src 'self' 'nonce-[A-Za-z0-9+/=]+' 'strict-dynamic'/);
    expect(cspA).not.toBe(cspB);
    expect(cspA.split("; ").find((d) => d.startsWith("script-src"))).not.toContain("unsafe-inline");
    // NextResponse.next({ request: { headers } }) inoltra gli header modificati
    expect(a.headers.get("x-middleware-request-x-nonce")).toBeTruthy();
    expect(a.headers.get("x-middleware-request-content-security-policy")).toBe(cspA);
  });
});

describe("proxy (/api/*: controllo dell'origine)", () => {
  it("rifiuta una POST cross-site", async () => {
    const res = await proxy(
      req("/api/auth/forgot-password", undefined, { method: "POST", headers: { origin: "https://evil.example", host: "localhost" } }),
    );
    expect(res.status).toBe(403);
  });

  it("lascia passare una POST same-origin e le GET cross-site", async () => {
    const post = await proxy(
      req("/api/auth/forgot-password", undefined, { method: "POST", headers: { origin: "http://localhost", host: "localhost" } }),
    );
    expect(post.headers.get("x-middleware-next")).toBe("1");
    const get = await proxy(req("/api/youtube/channel", undefined, { headers: { origin: "https://evil.example" } }));
    expect(get.headers.get("x-middleware-next")).toBe("1");
  });

  it("applica il controllo dell'origine anche prima dell'auth admin", async () => {
    const res = await proxy(
      req("/api/admin/login", undefined, { method: "POST", headers: { "sec-fetch-site": "cross-site" } }),
    );
    expect(res.status).toBe(403);
  });
});
