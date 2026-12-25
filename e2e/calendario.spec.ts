import { expect, test } from "@playwright/test";

/**
 * Calendario copto: "Feste dell'anno" come sottosezione espandibile e
 * pulsante di conversione tra calendari. Date attese: 19 gennaio 2027 è
 * l'Epifania (11 Tubah 1743 A.M.), come nei test unitari del calendario.
 */

const FESTE = "#feste";

test.describe("Feste dell'anno nel calendario", () => {
  test("parte chiusa e si espande al clic, scorrendo fino a sé", async ({ page }) => {
    await page.goto("/calendario");
    const toggle = page.locator(`${FESTE} button[aria-expanded]`);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    // L'elenco non è nemmeno montato finché non si apre.
    await expect(page.locator(`${FESTE} ol > li`)).toHaveCount(0);

    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator(`${FESTE} ol > li`).first()).toBeVisible();
    expect(await page.locator(`${FESTE} ol > li`).count()).toBeGreaterThan(10);
    await expect(page).toHaveURL(/\/calendario#feste$/);

    // La sezione scorre in cima alla vista (margine per la barra superiore).
    await expect
      .poll(async () => (await page.locator(FESTE).boundingBox())?.y ?? Infinity, {
        message: "la sezione deve arrivare in cima alla vista",
      })
      .toBeLessThan(200);
  });

  test("richiudendola togli il frammento dall'indirizzo", async ({ page }) => {
    await page.goto("/calendario#feste");
    const toggle = page.locator(`${FESTE} button[aria-expanded]`);
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(page).toHaveURL(/\/calendario$/);
  });

  test("la vecchia pagina rimanda alla sezione e conserva l'anno", async ({ page }) => {
    await page.goto("/calendario/feste?anno=1744");
    await expect(page).toHaveURL(/\/calendario\?anno=1744#feste$/);
    await expect(page.locator(`${FESTE} button[aria-expanded]`)).toHaveAttribute(
      "aria-expanded",
      "true"
    );
    await expect(page.locator(`${FESTE} input[type=number]`)).toHaveValue("1744");
  });

  test("cambiando anno restano gli altri parametri e il frammento", async ({ page }) => {
    await page.goto("/calendario?anno=1743#feste");
    await page
      .locator(`${FESTE} button`, { hasText: /Anno successivo/ })
      .click();
    await expect(page).toHaveURL(/\/calendario\?anno=1744#feste$/);
  });
});

test.describe("Scelta di una festa dall'elenco", () => {
  test("l'elenco si chiude e la pagina scorre alla scheda del giorno scelto", async ({ page }) => {
    await page.goto("/calendario#feste");
    const toggle = page.locator(`${FESTE} > h2 button`);
    await expect(toggle).toHaveAttribute("aria-expanded", "true");

    const feast = page.locator(`${FESTE} ol a`).first();
    await expect(feast).toBeVisible();
    await feast.click();

    await expect(page).toHaveURL(/\/calendario\?data=\d{4}-\d{2}-\d{2}$/);
    // L'elenco è chiuso...
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    // ...e la scheda del giorno è in vista, con «Scegli il giorno» attivo.
    await expect(page.getByRole("button", { name: "Scegli il giorno" })).toHaveAttribute("aria-pressed", "true");
    const day = page.locator('[id$="-day"]').first();
    await expect
      .poll(async () => {
        const box = await day.boundingBox();
        return box ? box.y >= 0 && box.y < 400 : false;
      })
      .toBe(true);
  });

  test("su telefono la scheda del giorno resta sotto la barra e in vista", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/calendario#feste");
    await page.locator(`${FESTE} ol a`).first().click();
    await expect(page.locator(`${FESTE} > h2 button`)).toHaveAttribute("aria-expanded", "false");
    const day = page.locator('[id$="-day"]').first();
    await expect
      .poll(async () => {
        const box = await day.boundingBox();
        // Non coperta dalla barra superiore (circa 56px) e visibile nello schermo.
        return box ? box.y >= 56 && box.y < 400 : false;
      })
      .toBe(true);
  });

  test("l'elenco si può riaprire dopo la scelta", async ({ page }) => {
    await page.goto("/calendario#feste");
    await page.locator(`${FESTE} ol a`).first().click();
    const toggle = page.locator(`${FESTE} > h2 button`);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator(`${FESTE} ol a`).first()).toBeVisible();
  });
});

test.describe("Conversione tra calendari", () => {
  test("il pulsante alterna le due direzioni e converte gregoriano → copto", async ({ page }) => {
    await page.goto("/calendario");
    const toggle = page.getByRole("button", { name: "Converti da data gregoriana a copta" });
    await toggle.scrollIntoViewIfNeeded();
    await toggle.click();

    await expect(page.getByRole("heading", { name: "Da data gregoriana a copta" })).toBeVisible();
    // Il pulsante ora propone la direzione opposta.
    await expect(
      page.getByRole("button", { name: "Converti da data copta a gregoriana" })
    ).toBeVisible();

    await page.getByLabel("Data gregoriana", { exact: true }).fill("2027-01-19");
    // Due pulsanti "Converti": quello visibile è nel form gregoriano.
    await page.locator("form:visible").getByRole("button", { name: "Converti" }).click();
    await expect(page.getByText(/11 Tuba 1743/)).toBeVisible();
  });

  test("senza data mostra l'errore e non disabilita il pulsante", async ({ page }) => {
    await page.goto("/calendario");
    await page.getByRole("button", { name: "Converti da data gregoriana a copta" }).click();
    const submit = page.locator("form:visible").getByRole("button", { name: "Converti" });
    await expect(submit).toBeEnabled();
    await submit.click();
    await expect(page.getByText("Scegli una data da convertire.")).toBeVisible();
  });
});
