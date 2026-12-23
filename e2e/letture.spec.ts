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
        await expect(page.locator("[data-lettura] summary", { hasText: rif })).toHaveCount(1);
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

    const testo = page.locator("#liturgia-1 p:not([data-formula])").first();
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

  for (const [lingua, bottone] of [
    ["it", "Leggi le letture di oggi"],
    ["ar", "اقرأ قراءات اليوم"],
  ]) {
    test(`a mezzanotte avvisa senza togliere il testo, e solo se lo conferma il server (${lingua})`, async ({ page, context, baseURL }) => {
      await context.addCookies([{ name: "locale", value: lingua, url: baseURL! }]);
      const domani = new Date(Date.now() + 24 * 3600_000);
      await page.clock.install({ time: domani });
      let data = new Date().toUTCString();
      let richieste = 0;
      await page.route("**/api/letture?*", (route) => {
        richieste++;
        return route.fulfill({ status: 200, headers: { date: data } });
      });
      await page.goto("/letture");
      const titolo = await page.title();
      const avviso = page.getByRole("button", { name: bottone });
      // Il timer parte solo a pagina attiva: si avanza finché non chiede conferma al server
      const avanza = async (ms: number) => {
        const prima = richieste;
        await expect(async () => {
          await page.clock.runFor(ms);
          expect(richieste).toBeGreaterThan(prima);
        }).toPass({ timeout: 10_000 });
      };
      // Orologio del dispositivo avanti di un giorno: il server dice che non è vero
      await avanza(61_000);
      await expect(avviso).toHaveCount(0);
      data = domani.toUTCString();
      await avanza(16 * 60_000);
      await expect(avviso).toBeVisible();
      expect(await page.title()).toBe(titolo);
    });
  }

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

  test("ogni lettura si chiude e si apre con la freccia, anche da tastiera", async ({ page }) => {
    await page.goto("/letture?data=2026-12-22");
    await page.locator("[aria-labelledby=cookie-banner-title] button").first().click();
    const letture = page.locator("[data-lettura]");
    const quante = await letture.count();
    expect(quante).toBe(9);
    await expect(page.locator("[data-lettura] > details[open]")).toHaveCount(0);

    const riga = page.locator("#liturgia-5 > details > summary");
    const testo = page.locator("#liturgia-5 p[data-formula]");
    await expect(testo).toBeHidden();
    await riga.click();
    await expect(testo).toBeVisible();
    await riga.click();
    await expect(testo).toBeHidden();
    await expect(riga).toContainText("Luca 1,1-25");
    await riga.focus();
    await page.keyboard.press("Enter");
    await expect(testo).toBeVisible();

    // L'indice e la barra riaprono la lettura chiusa a cui portano
    await riga.click();
    await expect(testo).toBeHidden();
    await page.locator('nav a[href="#liturgia-5"]').first().click();
    await expect(testo).toBeVisible();
    await page.locator("#liturgia-4 > details > summary").click();
    await page.locator("#liturgia-3").evaluate((e) => e.scrollIntoView({ behavior: "instant" }));
    await expect(page.locator("[aria-controls=letture-indice-barra]")).toContainText("Atti");
    await page.getByRole("button", { name: "Lettura successiva" }).click();
    await expect(page.locator("#liturgia-4 p[data-formula]").first()).toBeVisible();

    // In stampa si aprono tutte, dopo tornano come prima
    await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
    await expect(page.locator("[data-lettura] > details:not([open])")).toHaveCount(0);
    await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
    await expect(page.locator("#liturgia-1 > details:not([open])")).toHaveCount(1);

    // Un altro giorno riparte con tutte le letture chiuse
    await page.getByRole("link", { name: "Giorno prima" }).click();
    await expect(page).toHaveURL(/data=2026-12-21/);
    await expect(page.locator("[data-lettura] > details[open]")).toHaveCount(0);
  });

  test("un collegamento interno a un altro giorno apre la lettura indicata", async ({ page }) => {
    await page.goto("/letture?data=2026-12-10");
    await page.locator("[aria-labelledby=cookie-banner-title] button").first().click();
    await page.locator('a[href$="#vespri"][href*="data"]').click();
    await expect(page).toHaveURL(/data=2026-12-11#vespri/);
    await expect(page.locator("#vespri [data-lettura] > details:not([open])")).toHaveCount(0);
  });

  test("con la memoria del browser bloccata la pagina si apre lo stesso", async ({ page }) => {
    await page.addInitScript(() => {
      for (const n of ["localStorage", "sessionStorage"]) {
        Object.defineProperty(window, n, {
          configurable: true,
          get() {
            throw new DOMException("bloccata", "SecurityError");
          },
        });
      }
    });
    await page.goto("/letture?data=2026-12-10");
    await expect(page.locator("#liturgia-1 > details > summary")).toBeVisible();
    await page.getByRole("link", { name: "Giorno dopo" }).click();
    await expect(page).toHaveURL(/data=2026-12-11/);
    // Il titolo della scheda segue il giorno mostrato
    await expect(page).toHaveTitle(/11 dicembre.* – /);
    // Uscendo dalle letture il titolo non resta attaccato
    await page.locator('a[href="/calendario"]:visible').first().click();
    await expect(page).not.toHaveTitle(/11 dicembre/);
  });

  test("le formule aprono e chiudono ogni lettura, compilate per il giorno", async ({ page }) => {
    await page.goto("/letture?data=2026-12-22");
    const formule = (id: string) => page.locator(`#${id} > details > div > p[data-formula]`);
    await expect(formule("liturgia-1").first()).toContainText("Il Poles, dalla lettera del nostro santo maestro Paolo ai Romani,");
    await expect(formule("liturgia-1").last()).toHaveText("Che la grazia e la pace di Dio Padre siano con tutti noi. Amen.");
    await expect(formule("liturgia-2").first()).toContainText("Il Cathilicon, dalla lettera del nostro santo maestro Giacomo,");
    await expect(formule("liturgia-3").first()).toContainText("L’Ebraksis");
    await expect(formule("liturgia-4").first()).toContainText("santo maestro Luca l’evangelista");
    await expect(formule("liturgia-4").last()).toHaveText("Alleluia");
    await expect(formule("liturgia-5")).toHaveCount(1);
    await expect(formule("liturgia-5")).toContainText("Sia benedetto Colui che viene");
    // Venerdì Santo: ogni Vangelo dopo il primo annuncia il suo evangelista
    await page.goto("/letture?data=2027-04-30");
    await expect(page.locator("#ora3 p[data-formula]", { hasText: "santo maestro Giovanni l’evangelista" })).toHaveCount(1);
  });

  test("le cifre sono arabe in arabo e occidentali in italiano", async ({ page, context, baseURL }) => {
    const pagine = [
      "/letture?data=2026-12-22",
      "/letture?data=2026-09-27", // domenica del mese, seconda serie
      "/letture?data=2026-12-11", // versione alternativa su due capitoli
      "/letture?data=2027-04-30",
      "/calendario?data=2026-12-22",
    ];
    for (const [lingua, estranee] of [
      ["ar", /[0-9]/],
      ["it", /[\u0660-\u0669]/],
    ] as const) {
      await context.addCookies([{ name: "locale", value: lingua, url: baseURL! }]);
      for (const url of pagine) {
        await page.goto(url);
        await expect(page.locator("main")).toContainText(lingua === "ar" ? /[\u0660-\u0669]/ : /[0-9]/);
        if (url.startsWith("/calendario")) await page.locator('a[href*="#liturgia-1"]').waitFor();
        const righe = await page
          .locator("main")
          .evaluate((m) => {
            // Anche le letture chiuse, senza gli script di React e il piè di pagina (indirizzo e CAP)
            const copia = m.cloneNode(true) as HTMLElement;
            copia.querySelectorAll("script, footer").forEach((s) => s.remove());
            return [...copia.querySelectorAll("p, summary, h1, h2, h3, h4, li, option, span")].map((e) => e.textContent ?? "");
          });
        expect(righe.filter((r) => estranee.test(r)).map((r) => r.slice(0, 200)), url).toEqual([]);
      }
    }
  });

  test("il convertitore accetta le cifre scritte con la tastiera araba", async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: "locale", value: "ar", url: baseURL! }]);
    await page.goto("/calendario");
    const anno = page.getByLabel("السنة (ش)");
    await anno.fill("١٧٤٣");
    await expect(anno).toHaveValue("١٧٤٣");
    await page.getByRole("button", { name: "تحويل" }).click();
    await expect(page.locator("form + [aria-live=polite]").filter({ hasText: "٢٠٢٦" })).toBeVisible();
  });

  test("più tocchi veloci su «successiva» avanzano di altrettante letture", async ({ page }) => {
    await page.goto("/letture?data=2026-12-10");
    await page.locator("[aria-labelledby=cookie-banner-title] button").first().click();
    await page.locator("#vespri").evaluate((e) => e.scrollIntoView({ behavior: "instant" }));
    const avanti = page.getByRole("button", { name: "Lettura successiva" });
    const indice = page.locator("[aria-controls=letture-indice-barra]");
    await expect(indice).toContainText("1 di 7");
    for (let i = 0; i < 4; i++) await avanti.click({ delay: 120 });
    await page.waitForTimeout(1200);
    await expect(indice).toContainText("5 di 7");
  });

  test("le frecce del giorno portano sempre a una data precisa, anche se è oggi", async ({ page }) => {
    const ieri = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome" }).format(Date.now() - 24 * 3600_000);
    const oggi = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome" }).format(Date.now());
    await page.goto(`/letture?data=${ieri}`);
    await page.getByRole("link", { name: "Giorno dopo" }).click();
    await expect(page).toHaveURL(new RegExp(`data=${oggi}`));
  });

  test("in arabo testi, formule e riferimenti sono arabi e da destra a sinistra", async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: "locale", value: "ar", url: baseURL! }]);
    await page.goto("/letture?data=2026-12-22");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    const vangelo = page.locator("#liturgia-5");
    await expect(vangelo.locator("summary").first()).toContainText("لوقا");
    await expect(vangelo.locator("p[data-formula]")).toContainText("مبارك الآتي باسم الرب");
    const testo = vangelo.locator("p:not([data-formula])").first();
    await expect(testo).toContainText("كَثِيرُونَ");
    expect(await testo.evaluate((e) => getComputedStyle(e).direction)).toBe("rtl");
    await expect(page.locator("#letture-testo [lang=it]")).toHaveCount(0);
    // Nessuna parola italiana nelle letture
    expect(await page.locator("#letture-testo").innerText()).not.toMatch(/[a-z]{3,}/i);
    // La freccia sta all'inizio opposto del titolo, cioè a sinistra
    const riga = vangelo.locator("summary").first();
    const [freccia, titolo] = await Promise.all([
      riga.locator("svg").evaluate((e) => e.getBoundingClientRect().left),
      riga.locator("h3").evaluate((e) => e.getBoundingClientRect().left),
    ]);
    expect(freccia).toBeLessThan(titolo);

    await page.goto("/calendario?data=2026-12-22");
    await expect(page.locator('a[href="/letture?data=2026-12-22#liturgia-5"]')).toContainText("لوقا");
  });
});
