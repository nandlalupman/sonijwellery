import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
const baseURL = process.env.BASE_URL || "http://localhost:3100";
mkdirSync("qa-output", { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const errors = [];
const monitor = (page) => {
  page.setDefaultTimeout(15000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text().slice(0, 200));
  });
};
try {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 1440, height: 900 },
  });
  monitor(page);
  const label = (name) => page.getByLabel(name, { exact: true });
  const nav = page.getByRole("button", { name: "Collections", exact: true });
  await page.goto("/jewellery");
  await label("Category").waitFor();
  await nav.click();
  await page.locator('.navColumns a[href="/type/earrings"]').focus();
  await page.locator('.navCampaign[href="/type/earrings"]').waitFor();
  await page.locator(".navCampaign img").evaluate((e) => e.decode());
  await page.waitForTimeout(550);
  await page.screenshot({ path: "qa-output/menu-desktop.jpg" });
  assert.equal(await page.locator(".navColumns>div>h3").count(), 4);
  await page.keyboard.press("Escape");
  await page.locator("dialog.mega").waitFor({ state: "hidden" });
  assert(
    await nav.evaluate((el) => document.activeElement === el),
    "focus should return after closing collections",
  );
  await label("Finish").selectOption("Silver tone");
  await page.locator(".cards .card:nth-child(3)").waitFor();
  assert.equal(await page.locator(".cards .card").count(), 3);
  await page.locator(".compareToggle").click();
  for (const name of ["Argento Band", "Brezza Hoops"]) {
    await page
      .locator(".cards")
      .getByLabel("Compare " + name, { exact: true })
      .click();
    await label("Save to wishlist, " + name).click();
  }
  await page.locator(".compareRow article:nth-child(2)").waitFor();
  await page.reload();
  await page.locator(".compareToggle").click();
  await page.locator(".compareRow article:nth-child(2)").waitFor();
  await page.locator('header a[href="/wishlist"]').click();
  await page.waitForURL("**/wishlist");
  await label("List for Argento Band").selectOption("+new");
  await label("New list for Argento Band").fill("My ceremony");
  await page.locator(".folderForm button[type=submit]").click();
  await page.reload();
  await label("Wishlist collection").selectOption("My ceremony");
  assert.equal(await page.locator(".cards .card").count(), 1);
  await page.locator('.card a[href="/products/argento"]').click();
  await page.waitForURL("**/products/argento");
  await page.locator(".personalShelf").waitFor();
  await page.waitForFunction(
    () =>
      JSON.parse(localStorage.getItem("belzarelle-v1"))?.state.recent.at(0) ===
      10,
  );
  await page.goto("/products/fiore");
  await page.getByRole("heading", { name: "Recently viewed" }).waitFor();
  await page
    .locator('.personalShelf .cards:last-child a[href="/products/argento"]')
    .waitFor();
  await label("Search").click();
  await label("Search jewellery").fill("wedding");
  await page.locator('.searchEdits a[href="/wedding"]').waitFor();
  await page.keyboard.press("Escape");
  const mobile = await browser.newPage({
    baseURL,
    hasTouch: true,
    isMobile: true,
    viewport: { width: 375, height: 812 },
    reducedMotion: "reduce",
  });
  monitor(mobile);
  await mobile.goto("/jewellery");
  await mobile.getByLabel("Category", { exact: true }).waitFor();
  await mobile.getByLabel("Menu", { exact: true }).tap();
  await mobile
    .locator("dialog summary")
    .filter({ hasText: "Shop by occasion" })
    .tap();
  await mobile.screenshot({ path: "qa-output/menu-touch.jpg" });
  await mobile.locator('dialog a[href="/occasion/diwali"]').tap();
  await mobile.waitForURL("**/occasion/diwali");
  await mobile.locator(".card").first().waitFor();
  assert(
    await mobile.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  assert.deepEqual(errors, []);
  console.log(
    "Desktop discovery, filter, comparison, wishlist collections, recents, search suggestions and mobile navigation passed",
  );
} finally {
  await browser.close();
}
