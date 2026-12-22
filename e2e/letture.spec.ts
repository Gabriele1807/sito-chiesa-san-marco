import { expect, test } from "@playwright/test";

/**
 * Katamares: letture del giorno. I riferimenti attesi sono quelli di
 * St-Takla.org per le stesse date; il testo è quello della Bibbia di Gerusalemme.
 */

const oggiRoma = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Rome" }).format(new Date());

const GIORNI = [
  { nome: "Natale", data: "2027-01-07", attesi: ["Matteo 2,1-12"] },
  { nome: "Pasqua", data: "2027-05-02", attesi: ["Giovanni 20,1-18", "1 Corinzi 15,23-49"] },
];

test.describe("Letture del giorno", () => {
  test("senza data mostra oggi, con il fuso di Roma", async ({ page }) => {
    await page.goto("/letture");
    const g = Number(oggiRoma().slice(8));
    await expect(page.locator("main")).toContainText(new RegExp(`\\b${g}\\b.*${oggiRoma().slice(0, 4)}`));
    await expect(page.locator("[data-lettura]").first()).toBeVisible();
  });

  for (const { nome, data, attesi } of GIORNI) {
    test(`${nome}: letture proprie`, async ({ page }) => {
      await page.goto(`/letture?data=${data}`);
      for (const rif of attesi) {
        await expect(page.locator("[data-lettura] header", { hasText: rif })).toHaveCount(1);
      }
      await expect(page.locator("main")).toContainText(nome);
      expect(await page.locator("[data-lettura]").count()).toBeGreaterThan(5);
    });
  }

  test("la barra passa alla lettura successiva e ricorda la dimensione", async ({ page }) => {
    await page.goto("/letture?data=2027-05-02");
    await page.locator("[aria-labelledby=cookie-banner-title] button").first().click();
    await page.locator("#liturgia-1").scrollIntoViewIfNeeded();
    await page.getByRole("button", { name: "Lettura successiva" }).click();
    await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toMatch(/^liturgia/);

    const testo = page.locator("#liturgia-1 p").nth(1);
    const prima = await testo.evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
    await page.locator("[aria-controls=letture-testo-barra]").click();
    await page.locator("#letture-testo-barra button").nth(1).click();
    await expect
      .poll(() => testo.evaluate((e) => parseFloat(getComputedStyle(e).fontSize)))
      .toBeGreaterThan(prima);
    const dopo = await testo.evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
    await page.keyboard.press("Escape");
    await expect(page.locator("#letture-testo-barra")).toHaveCount(0);

    await page.reload();
    await expect
      .poll(() => testo.evaluate((e) => parseFloat(getComputedStyle(e).fontSize)))
      .toBe(dopo);
  });

  test("la barra segue ogni lettura, avanti e indietro", async ({ page }) => {
    // Letture brevi e schermo alto: più letture stanno insieme nella finestra.
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto("/letture?data=2027-05-20");
    await page.locator("[aria-labelledby=cookie-banner-title] button").first().click();
    await page.locator("#vespri").evaluate((e) => e.scrollIntoView({ behavior: "instant" }));
    const posizione = page.locator("[aria-controls=letture-indice-barra]");
    await expect(posizione).toContainText("1 di 7");
    for (const [nome, numeri] of [
      ["Lettura successiva", [2, 3, 4, 5, 6, 7]],
      ["Lettura precedente", [6, 5, 4, 3, 2, 1]],
    ] as const) {
      for (const n of numeri) {
        await page.getByRole("button", { name: nome }).click();
        await page.waitForTimeout(700); // fine dello scorrimento
        await expect(posizione).toContainText(`${n} di 7`);
      }
    }
  });

  test("la dimensione salvata non sposta né il collegamento né il punto di lettura", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(() => localStorage.setItem("letture:corpo", "4"));
    await page.goto("/letture?data=2026-12-22#liturgia-5");
    const vangelo = page.locator("#liturgia-5");
    const alto = () => vangelo.evaluate((e) => e.getBoundingClientRect().top);
    await expect.poll(alto).toBeLessThan(120);
    expect(await alto()).toBeGreaterThan(60);
    await page.locator("[aria-labelledby=cookie-banner-title] button").first().click();
    await page.locator("[aria-controls=letture-testo-barra]").click();
    await page.getByRole("button", { name: "Ingrandisci il testo" }).click();
    await page.waitForTimeout(300);
    expect(await alto()).toBeGreaterThan(40);
    expect(await alto()).toBeLessThan(140);
  });

  test("a mezzanotte avvisa senza togliere il testo, e solo se lo conferma il server", async ({ page }) => {
    const domani = new Date(Date.now() + 24 * 3600_000);
    await page.clock.install({ time: domani });
    let data = new Date().toUTCString();
    await page.route("**/api/letture?*", (route) => route.fulfill({ status: 200, headers: { date: data } }));
    await page.goto("/letture");
    const titolo = await page.title();
    const avviso = page.getByRole("button", { name: "Leggi le letture di oggi" });
    const provata = () => page.waitForRequest(/api\/letture/);
    // Orologio del dispositivo avanti di un giorno: il server dice che non è vero
    await Promise.all([provata(), page.clock.runFor(61_000)]);
    await expect(avviso).toHaveCount(0);
    data = domani.toUTCString();
    await Promise.all([provata(), page.clock.runFor(16 * 60_000)]);
    await expect(avviso).toBeVisible();
    expect(await page.title()).toBe(titolo);
  });

  test("il calendario elenca le letture del giorno scelto e porta al testo", async ({ page }) => {
    await page.goto("/calendario?data=2027-05-02");
    const vangelo = page.locator('a[href^="/letture?data=2027-05-02#"]', { hasText: "Giovanni 20,1-18" });
    await expect(vangelo).toBeVisible();
    await vangelo.click();
    await expect(page).toHaveURL(/\/letture\?data=2027-05-02#/);
  });

  test("con due serie di letture il collegamento porta alla seconda", async ({ page }) => {
    await page.goto("/letture?data=2026-09-27");
    await page.locator('a[href="#altra-serie"]').click();
    await expect(page.locator("#altra-serie h2")).toBeInViewport();
    await expect(page.locator("#altra-vespri [data-lettura]").first()).toBeVisible();
  });
});
