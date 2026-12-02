// Screenshot dell'animazione in 4 punti: node scripts/hero-shots.mjs [url] [cartella]
import { chromium } from "playwright";
const url = process.argv[2] ?? "http://localhost:4173/";
const out = process.argv[3] ?? "screenshots";
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
for (const vp of [{ w: 390, h: 844, name: "mobile" }, { w: 1440, h: 900, name: "desktop" }]) {
  const page = await browser.newPage({ viewport: { width: vp.w, height: vp.h } });
  const errors = [];
  page.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(url);
  await page.waitForFunction(() => Number(document.querySelector('[data-testid="hero"]')?.getAttribute("data-particles")) > 0, null, { timeout: 30000 });
  await page.waitForTimeout(2500);
  const total = await page.evaluate(() => document.querySelector('[data-testid="hero"]').offsetHeight - innerHeight);
  for (const [i, p] of [0, 0.27, 0.49, 1].entries()) {
    await page.evaluate((y) => window.scrollTo(0, y), Math.round(total * p));
    await page.waitForTimeout(2200);
    await page.screenshot({ path: `${out}/hero-${vp.name}-${i + 1}.png` });
  }
  console.log(vp.name, "particles", await page.getAttribute('[data-testid="hero"]', "data-particles"), "console:", errors);
  await page.close();
}
await browser.close();
