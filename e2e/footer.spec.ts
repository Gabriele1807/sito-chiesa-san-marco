import { expect, test } from "@playwright/test";

/**
 * Piè di pagina: dati obbligatori dell'ente, contatti, collegamenti legali e
 * "gestisci cookie", in italiano e in arabo (RTL), anche su telefono.
 * I dati fiscali compaiono solo se compilati da Admin → Personalizzazione:
 * nel database di test non lo sono, quindi non devono esserci segnaposto.
 */

test("footer italiano: identità, sede, contatti e collegamenti legali", async ({ page }) => {
  await page.goto("/chi-siamo");
  const footer = page.locator("footer");
  await expect(footer.getByRole("heading", { name: /Chiesa Copta Ortodossa di San Marco/ })).toBeVisible();
  await expect(footer).toContainText("Via Senato, 4");
  await expect(footer).toContainText("20121 Milano (MI)");
  await expect(footer.locator('a[href^="mailto:"]').first()).toBeVisible();
  await expect(footer.locator('a[href^="tel:"]').first()).toBeVisible();
  for (const [name, href] of [
    ["Privacy", "/privacy"],
    ["Cookie policy", "/cookie-policy"],
    ["Termini di servizio", "/termini"],
  ] as const) {
    await expect(footer.getByRole("link", { name })).toHaveAttribute("href", href);
  }
  await expect(footer.getByRole("button", { name: "Gestisci cookie" })).toBeVisible();
});

test("footer: niente blocchi promozionali né segnaposto per dati non compilati", async ({ page }) => {
  await page.goto("/chi-siamo");
  const footer = page.locator("footer");
  await expect(footer).not.toContainText("Sito bilingue");
  await expect(footer).not.toContainText("Vedi orari");
  await expect(footer).not.toContainText("Codice fiscale"); // vuoto nel DB di test: non si mostra
  await expect(footer).not.toContainText("undefined");
});

test("footer: i collegamenti esterni si aprono in una nuova scheda in modo sicuro", async ({ page }) => {
  await page.goto("/chi-siamo");
  const links = page.locator('footer a[target="_blank"]');
  expect(await links.count()).toBeGreaterThanOrEqual(3);
  for (const l of await links.all()) {
    await expect(l).toHaveAttribute("rel", /noopener/);
    await expect(l).toHaveAttribute("href", /^https:\/\//);
  }
});

test("footer arabo: direzione RTL e collegamenti legali", async ({ page }) => {
  await page.goto("/chi-siamo");
  await page.locator("header select").first().selectOption("ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  const footer = page.locator("footer");
  await expect(footer.locator('a[href="/privacy"]')).toBeVisible();
  await expect(footer.locator('a[href^="tel:"]').first()).toHaveAttribute("dir", "ltr");
});

test("footer su telefono: nessuno scorrimento orizzontale", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/chi-siamo");
  await page.locator("footer").scrollIntoViewIfNeeded();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);
  await expect(page.locator("footer").getByRole("link", { name: "Privacy" })).toBeVisible();
});
