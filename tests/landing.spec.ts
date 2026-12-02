import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

import { expect, test, type Page } from "@playwright/test";

import { links, siteConfig } from "../src/lib/config";

const require = createRequire(import.meta.url);
const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

const EXTERNAL = /facebook\.com|google\.com|instagram\.com|wa\.me/;

/** Blocca le chiamate esterne (registrandole) e raccoglie gli errori in console. */
async function setup(page: Page): Promise<{ errors: string[]; external: string[] }> {
  const errors: string[] = [];
  const external: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(String(err)));
  await page.route(EXTERNAL, (route) => {
    external.push(route.request().url());
    return route.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><title>stub</title>" });
  });
  return { errors, external };
}

async function scrollWholePage(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.8;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, document.body.scrollHeight);
  });
}

const isMobile = (page: Page): boolean => (page.viewportSize()?.width ?? 0) < 768;

test("nessun errore in console e tutte le sezioni presenti", async ({ page }) => {
  const { errors } = await setup(page);
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "it");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  for (const id of ["top", "eventi", "chi-siamo", "lo-spazio", "instagram", "contatti"]) {
    await expect(page.locator(`section#${id}`)).toHaveCount(1);
  }
  await expect(page.getByTestId("site-header")).toBeVisible();
  await expect(page.locator("footer")).toContainText("Partita IVA: da inserire");
  await expect(page.locator("footer")).toContainText("Sito dimostrativo");
  await expect(page.getByTestId("whatsapp-float")).toBeVisible();
  await expect(page.locator("#lo-spazio")).toContainText("Immagini di esempio");
  await expect(page.getByTestId("instagram-widget")).toBeVisible();

  // animazione: particelle pronte (2500 mobile / 7000 desktop)
  const hero = page.getByTestId("hero");
  await expect(hero).toHaveAttribute("data-hero-mode", "animated");
  await expect(hero).toHaveAttribute("data-particles", isMobile(page) ? "2500" : "7000", { timeout: 30_000 });
  const heroHeight = await hero.evaluate((el) => el.getBoundingClientRect().height / window.innerHeight);
  expect(heroHeight).toBeCloseTo(3, 1);

  await scrollWholePage(page);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test("il menu porta alle sezioni (anche su mobile)", async ({ page }) => {
  await setup(page);
  await page.goto("/");
  const targets = [
    ["Eventi", "eventi"],
    ["Chi siamo", "chi-siamo"],
    ["Lo spazio", "lo-spazio"],
    ["Contatti", "contatti"],
  ] as const;
  for (const [label, id] of targets) {
    if (isMobile(page)) {
      const desktopNav = page.getByRole("navigation", { name: "Menu principale" });
      await expect(desktopNav).toBeHidden();
      const toggle = page.getByRole("button", { name: "Apri il menu" });
      await toggle.click();
      const menu = page.locator("#menu-mobile");
      await expect(menu).toBeVisible();
      await menu.getByRole("link", { name: label }).click();
      await expect(menu).toBeHidden();
    } else {
      await page.getByRole("navigation", { name: "Menu principale" }).getByRole("link", { name: label }).click();
    }
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(page.locator(`section#${id}`)).toBeInViewport();
  }
  if (isMobile(page)) {
    await page.getByRole("button", { name: "Apri il menu" }).click();
    await page.keyboard.press("Escape");
    await expect(page.locator("#menu-mobile")).toBeHidden();
  }
});

test("i link WhatsApp, Facebook e Instagram vengono da config.ts", async ({ page }) => {
  await setup(page);
  await page.goto("/");
  for (const id of ["whatsapp-float", "contatti-whatsapp", "footer-whatsapp", "hero-whatsapp"]) {
    await expect(page.getByTestId(id)).toHaveAttribute("href", links.whatsapp);
  }
  expect(links.whatsapp).toContain(siteConfig.whatsapp.replace(/\D/g, ""));
  await expect(page.getByTestId("facebook-events-link")).toHaveAttribute("href", siteConfig.facebook);
  await expect(page.getByTestId("footer-facebook")).toHaveAttribute("href", siteConfig.facebook);
  await expect(page.getByTestId("instagram-link")).toHaveAttribute("href", siteConfig.instagram);
  await expect(page.getByTestId("footer-instagram")).toHaveAttribute("href", siteConfig.instagram);
  await expect(page.getByTestId("map-open")).toHaveAttribute("href", links.mapOpen);
  await expect(page.locator("#contatti")).toContainText(siteConfig.address);
  await expect(page.locator("#contatti")).toContainText(siteConfig.phone);
  await expect(page.locator("#contatti")).toContainText(siteConfig.email);
});

test("mappa ed eventi Facebook si caricano solo dopo il clic", async ({ page }) => {
  const { external, errors } = await setup(page);
  await page.goto("/");
  await scrollWholePage(page);
  await page.waitForTimeout(500);
  await expect(page.locator("iframe")).toHaveCount(0);
  expect(external.filter((u) => /facebook|google/.test(u))).toEqual([]);

  await page.locator("#eventi").scrollIntoViewIfNeeded();
  await expect(page.locator("#eventi")).toContainText("Caricando accetti i cookie di Facebook");
  await page.getByTestId("facebook-load").click();
  const fb = page.getByTestId("facebook-iframe");
  await expect(fb).toHaveAttribute("src", links.facebookEventsPlugin);
  expect(links.facebookEventsPlugin).toContain("tabs=events");
  await expect.poll(() => external.some((u) => u.includes("facebook.com/plugins/page.php"))).toBe(true);
  expect(external.some((u) => u.includes("google.com/maps"))).toBe(false);

  await page.locator("#contatti").scrollIntoViewIfNeeded();
  await page.getByTestId("map-load").click();
  await expect(page.getByTestId("map-iframe")).toHaveAttribute("src", links.mapEmbed);
  expect(links.mapEmbed).toBe(`https://www.google.com/maps?q=${encodeURIComponent(siteConfig.address)}&output=embed`);
  await expect.poll(() => external.some((u) => u.includes("google.com/maps"))).toBe(true);
  expect(errors).toEqual([]);
});

test("la galleria si apre, scorre e si chiude (anche con Esc)", async ({ page }) => {
  await setup(page);
  await page.goto("/");
  const thumbs = page.getByTestId("gallery-thumb");
  await expect(thumbs).toHaveCount(6);
  await thumbs.first().click();
  const dialog = page.getByTestId("gallery-dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("1/6");
  await page.getByRole("button", { name: "Immagine successiva" }).click();
  await expect(dialog).toContainText("2/6");
  await page.keyboard.press("ArrowLeft");
  await expect(dialog).toContainText("1/6");
  await page.getByRole("button", { name: "Immagine precedente" }).click();
  await expect(dialog).toContainText("6/6");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();

  await thumbs.nth(2).click();
  await expect(dialog).toContainText("3/6");
  await page.getByRole("button", { name: "Chiudi" }).click();
  await expect(dialog).toBeHidden();
});

test("tutte le immagini si caricano", async ({ page }) => {
  const failed: string[] = [];
  await setup(page);
  page.on("response", (res) => {
    if (res.request().resourceType() === "image" && res.status() >= 400) failed.push(res.url());
  });
  await page.goto("/");
  await scrollWholePage(page);
  const images = page.locator("img");
  expect(await images.count()).toBeGreaterThanOrEqual(6);
  for (const img of await images.all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  }
  expect(failed).toEqual([]);
});

test("con 'riduci movimento' si vede solo la scritta finale ferma", async ({ page }) => {
  const { errors } = await setup(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const hero = page.getByTestId("hero");
  await expect(hero).toHaveAttribute("data-hero-mode", "static");
  await expect(page.getByTestId("hero-static-title")).toBeVisible();
  await expect(page.getByTestId("hero-static-title")).toHaveText("NON C'È");
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(hero.getByRole("link", { name: "Scopri gli eventi" })).toBeVisible();
  expect(errors).toEqual([]);
});

for (const reduced of [false, true]) {
  test(`contrasto testi WCAG AA (${reduced ? "hero fermo" : "hero animato"})`, async ({ page }) => {
    await setup(page);
    if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await scrollWholePage(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.addScriptTag({ content: axeSource });
    const result = await page.evaluate(async () => {
      // @ts-expect-error axe è iniettato nella pagina
      const r = await window.axe.run(document, { runOnly: { type: "rule", values: ["color-contrast"] } });
      if (r.passes.length === 0) return ["axe non ha controllato nessun testo"];
      return r.violations.flatMap((v: { nodes: { target: string[]; any: { message: string }[] }[] }) =>
        v.nodes.map((n) => `${n.target.join(" ")} → ${n.any[0]?.message}`),
      );
    });
    expect(result).toEqual([]);
  });
}
