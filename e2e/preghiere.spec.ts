import { expect, test } from "@playwright/test";

/**
 * Le richieste di preghiera non esistono più: la vecchia pagina rimanda alle
 * preghiere e la sezione non offre più il modulo né la parola "intenzione".
 */

test("la vecchia pagina delle richieste rimanda alle preghiere", async ({ page }) => {
  await page.goto("/richieste-preghiera");
  await expect(page).toHaveURL(/\/preghiere$/);
});

test("la pagina preghiere non propone più di affidare un'intenzione", async ({ page }) => {
  await page.goto("/preghiere");
  await expect(page.locator("main")).not.toContainText(/intenzion/i);
  await expect(page.locator('a[href="/richieste-preghiera"]')).toHaveCount(0);
});

test("la sidebar non ha più la voce delle richieste di preghiera", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('a[href="/richieste-preghiera"]')).toHaveCount(0);
});

test("il vecchio endpoint pubblico non esiste", async ({ request }) => {
  const res = await request.post("/api/richieste-preghiera", {
    headers: { "Content-Type": "application/json" },
    data: {},
  });
  expect(res.status()).toBe(404);
});
