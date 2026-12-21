import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("qa-output", { recursive: true });
const baseURL = process.env.BASE_URL || "http://localhost:3100";
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const errors = [];
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(10000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 200));
  });
  const tap = async (s) => page.locator(s).first().tap();
  const label = (s) => page.getByLabel(s, { exact: true });
  const goto = async (path) => {
    await page.goto(path);
    await page.waitForTimeout(500);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      path + " overflow",
    );
  };
  await goto("/");
  assert(!(await page.locator(".intro").isVisible()));
  assert.equal(await page.locator(".staged").count(), 0);
  await label("Next piece").tap();
  await page.locator('.floating[href="/products/fiore"]').waitFor();
  await label("Menu").tap();
  await tap('dialog a[href="/jewellery"]');
  await page.waitForURL("**/jewellery");
  await label("Category").selectOption("Rings");
  await label("Price").selectOption("1200");
  await label("Sort by").selectOption("low");
  assert.equal(await page.locator(".card").count(), 2);
  assert.equal(
    await page.locator(".card h3").first().innerText(),
    "Rubino Ring",
  );
  await label("Price").selectOption("500");
  await page.getByText("No pieces found").waitFor();
  await page.getByText("Clear filters").tap();
  await label("Save to wishlist, Aurelia Ring").tap();
  await label("Quick view Aurelia Ring").tap();
  await tap("dialog .buybar .btn");
  await page.locator("dialog [role=alert]").waitFor();
  await page.getByRole("button", { name: "52", exact: true }).tap();
  await tap("dialog .buybar .btn");
  await label("Increase Aurelia Ring").tap();
  await tap('dialog a[href="/bag"]');
  await page.waitForURL("**/bag");
  await page.reload();
  await page.getByText("€2,560").last().waitFor();
  await label("Decrease Aurelia Ring").tap();
  await tap(".bagList .btn");
  await page.waitForURL("**/checkout");
  await tap(".checkout .btn");
  assert.equal(await page.locator(".checkout input:invalid").count(), 6);
  for (const [i, value] of [
    "test@example.com",
    "Test Person",
    "12 Example",
    "Test City",
    "12345",
    "Example",
  ].entries())
    await page.locator(".checkout input").nth(i).fill(value);
  await tap(".checkout .btn");
  await page.getByText(/No order was placed/).waitFor();
  await goto("/wishlist");
  assert.equal(await page.locator(".card").count(), 1);
  await label("Search").tap();
  await label("Search jewellery").fill("Alloro");
  await label("Submit search").tap();
  await page.waitForURL("**/search?q=Alloro");
  await tap(".card a");
  await page.waitForURL("**/products/alloro");
  await page.screenshot({ path: "qa-output/mobile-product.jpg" });
  await tap(".gallery>button");
  await label("Close zoom").tap();
  await goto("/bag");
  await page.getByText("Remove", { exact: true }).tap();
  await page.getByText("Your bag is empty").waitFor();
  assert.deepEqual(errors, []);
  console.log("Mobile commerce and reduced motion passed");
  const paths = new Set(["/", "/bag", "/wishlist", "/checkout", "/search"]);
  const map = await (await fetch(baseURL + "/sitemap.xml")).text();
  for (const m of map.matchAll(/<loc>(.*?)<\/loc>/g))
    paths.add(new URL(m[1]).pathname);
  const images = new Set();
  for (const path of paths) {
    const response = await fetch(baseURL + path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    for (const m of html.matchAll(/<a [^>]*href="(\/[^"#?]*)/g))
      paths.add(m[1]);
    for (const m of html.matchAll(/<img [^>]*src="(\/images\/[^"]*)/g))
      images.add(m[1]);
  }
  for (const url of images)
    assert.equal((await fetch(baseURL + url)).status, 200, url);
  assert.equal((await fetch(baseURL + "/missing-design")).status, 404);
  console.log(paths.size, "routes and", images.size, "image URLs passed");
} finally {
  await browser.close();
}
