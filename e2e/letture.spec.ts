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
    await expect(page.locator("#vangelo, [data-lettura]").first()).toBeVisible();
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
