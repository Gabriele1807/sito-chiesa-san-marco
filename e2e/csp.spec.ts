import { expect, test, type Page } from "@playwright/test";

/**
 * Nessuna violazione della Content-Security-Policy e nessun errore JS sulle
 * pagine pubbliche e sul login admin, in italiano e in arabo.
 *
 * I 404 su /_vercel/* (script di Analytics e Speed Insights) sono attesi in
 * locale: quei percorsi esistono solo sull'infrastruttura Vercel. Vengono
 * esclusi dagli errori e riportati come annotazione.
 */

const PAGES = [
  "/",
  "/chi-siamo",
  "/orari",
  "/calendario",
  "/avvisi",
  "/eventi",
  "/icone",
  "/icone/icona-di-prova",
  "/libreria",
  "/libreria/testo-di-prova",
  "/preghiere",
  "/video-corsi",
  "/contatti",
  "/privacy",
  "/cookie-policy",
  "/termini",
  "/forgot-password",
  "/admin/login",
];

const VERCEL_ONLY = /\/_vercel\//;

async function collect(page: Page) {
  const violations: string[] = [];
  const errors: string[] = [];
  const vercel404: string[] = [];

  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (e) => {
      console.error(`CSP-VIOLATION ${e.violatedDirective} ${e.blockedURI}`);
    });
  });
  page.on("console", (msg) => {
    const text = msg.text();
    if (text.startsWith("CSP-VIOLATION") || /Content Security Policy/i.test(text)) violations.push(text);
    // Conseguenza dei 404 su /_vercel/*: la risposta è text/plain e Chrome
    // rifiuta di eseguirla (strict MIME). Atteso in locale.
    else if (VERCEL_ONLY.test(text)) vercel404.push(`console: ${text}`);
    else if (msg.type() === "error" && !/Failed to load resource/.test(text)) errors.push(text);
  });
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("response", (res) => {
    if (res.status() < 400) return;
    if (VERCEL_ONLY.test(res.url())) vercel404.push(`${res.status()} ${new URL(res.url()).pathname}`);
    else if (res.request().resourceType() !== "document") errors.push(`${res.status()} ${res.url()}`);
  });
  return { violations, errors, vercel404 };
}

for (const locale of ["it", "ar"] as const) {
  test.describe(`CSP senza violazioni (${locale})`, () => {
    test.beforeEach(async ({ context, baseURL }) => {
      await context.addCookies([{ name: "locale", value: locale, url: baseURL! }]);
    });

    for (const path of PAGES) {
      test(path, async ({ page }, testInfo) => {
        const seen = await collect(page);
        const res = await page.goto(path, { waitUntil: "networkidle" });
        expect(res?.status(), `stato HTTP di ${path}`).toBeLessThan(400);

        const csp = res!.headers()["content-security-policy"] ?? "";
        expect(csp).toMatch(/script-src [^;]*'nonce-/);
        expect(csp).not.toMatch(/script-src [^;]*'unsafe-inline'/);

        for (const v of seen.vercel404) testInfo.annotations.push({ type: "atteso-in-locale", description: v });
        expect(seen.violations, "violazioni CSP").toEqual([]);
        expect(seen.errors, "errori in console").toEqual([]);
      });
    }
  });
}

test("controllo del rilevatore: uno script inline senza nonce viene bloccato e segnalato", async ({ page }) => {
  // Simula un XSS: uno <script> senza nonce inserito nell'HTML del server,
  // con la CSP reale della risposta.
  await page.route("**/privacy", async (route) => {
    const res = await route.fetch();
    const html = (await res.text()).replace("</body>", "<script>window.__injected = true</script></body>");
    await route.fulfill({ response: res, body: html });
  });
  const seen = await collect(page);
  await page.goto("/privacy", { waitUntil: "networkidle" });
  await expect.poll(() => seen.violations.length).toBeGreaterThan(0);
  expect(await page.evaluate(() => (window as unknown as { __injected?: boolean }).__injected)).toBeUndefined();
});

test("il nonce cambia a ogni richiesta e tutti gli script lo hanno", async ({ request }) => {
  const a = await request.get("/");
  const b = await request.get("/");
  const nonce = (h: string) => /'nonce-([^']+)'/.exec(h)?.[1];
  const na = nonce(a.headers()["content-security-policy"]);
  const nb = nonce(b.headers()["content-security-policy"]);
  expect(na).toBeTruthy();
  expect(na).not.toBe(nb);

  const html = await a.text();
  // I dati JSON-LD per i motori di ricerca non sono codice: la CSP non li blocca.
  const scripts = (html.match(/<script\b[^>]*>/g) ?? []).filter((s) => !s.includes("application/ld+json"));
  expect(scripts.length).toBeGreaterThan(0);
  for (const tag of scripts) expect(tag).toContain(`nonce="${na}"`);
});

test("header di sicurezza sulle pagine e CSP minima sulle API", async ({ request }) => {
  const page = await request.get("/privacy");
  const h = page.headers();
  expect(h["permissions-policy"]).toContain("camera=()");
  expect(h["permissions-policy"]).toContain("geolocation=(self)");
  expect(h["cross-origin-opener-policy"]).toBe("same-origin");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["strict-transport-security"]).toContain("max-age=");

  const api = await request.get("/api/auth/me");
  expect(api.headers()["content-security-policy"]).toBe("default-src 'none'; frame-ancestors 'none'");
});

test("POST cross-site verso le API è rifiutata con 403", async ({ request }) => {
  const res = await request.post("/api/auth/forgot-password", {
    headers: { Origin: "https://evil.example", "Content-Type": "application/json" },
    data: {},
  });
  expect(res.status()).toBe(403);
});

test("cookie locale HttpOnly e SameSite=Lax dopo il cambio lingua", async ({ page, context }) => {
  await page.goto("/");
  // Server Action setLocale: è una POST same-origin, deve passare il proxy.
  await page.locator("header select").first().selectOption("ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  const cookie = (await context.cookies()).find((c) => c.name === "locale");
  expect(cookie?.value).toBe("ar");
  expect(cookie?.httpOnly).toBe(true);
  expect(cookie?.sameSite).toBe("Lax");
});
