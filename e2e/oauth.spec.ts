import { expect, test } from "@playwright/test";

/**
 * Avvio del login OAuth con credenziali FITTIZIE (.env.test): si verifica il
 * redirect verso il provider e il cookie di flusso, senza contattare Google o
 * Facebook. Il login completo richiede credenziali reali: verifica manuale.
 */

function flowCookie(setCookie: string | undefined) {
  const line = (setCookie ?? "").split("\n").find((l) => l.startsWith("oauth_flow="));
  expect(line, "cookie oauth_flow impostato").toBeTruthy();
  return line!;
}

test("Google: redirect con state e PKCE S256, cookie oauth_flow HttpOnly, Lax, Secure", async ({ request }) => {
  const res = await request.get("/api/auth/oauth/google/start?intent=login&returnTo=/", { maxRedirects: 0 });
  expect(res.status()).toBe(307);

  const location = new URL(res.headers()["location"]);
  expect(location.hostname).toBe("accounts.google.com");
  expect(location.searchParams.get("state")).toBeTruthy();
  expect(location.searchParams.get("code_challenge")).toBeTruthy();
  expect(location.searchParams.get("code_challenge_method")).toBe("S256");
  expect(location.searchParams.get("redirect_uri")).toBe("http://localhost:3100/api/auth/oauth/google/callback");

  const cookie = flowCookie(res.headers()["set-cookie"]);
  expect(cookie).toMatch(/HttpOnly/i);
  expect(cookie).toMatch(/SameSite=Lax/i);
  expect(cookie).toMatch(/Secure/i);
});

test("Facebook: redirect con state (il provider non usa PKCE), cookie oauth_flow protetto", async ({ request }) => {
  const res = await request.get("/api/auth/oauth/facebook/start?intent=login&returnTo=/", { maxRedirects: 0 });
  expect(res.status()).toBe(307);

  const location = new URL(res.headers()["location"]);
  expect(location.hostname).toMatch(/facebook\.com$/);
  expect(location.searchParams.get("state")).toBeTruthy();

  const cookie = flowCookie(res.headers()["set-cookie"]);
  expect(cookie).toMatch(/HttpOnly/i);
  expect(cookie).toMatch(/SameSite=Lax/i);
});

test("la callback, raggiunta cross-site dal provider, non è bloccata dal controllo dell'origine", async ({ request }) => {
  // Il ritorno dal provider è una GET top-level da un altro sito. Con uno
  // state non valido la route reindirizza con un errore, ma non risponde 403.
  const res = await request.get("/api/auth/oauth/google/callback?code=x&state=y", {
    maxRedirects: 0,
    headers: { "Sec-Fetch-Site": "cross-site", Referer: "https://accounts.google.com/" },
  });
  expect(res.status()).not.toBe(403);
  expect([302, 303, 307]).toContain(res.status());
});
