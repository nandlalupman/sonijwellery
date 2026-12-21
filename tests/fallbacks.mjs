import { chromium } from "playwright";
import assert from "node:assert/strict";
const baseURL = process.env.BASE_URL || "http://localhost:3100";
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--disable-webgl"],
});
try {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 320, height: 680 },
    reducedMotion: "reduce",
  });
  await page.goto("/");
  await page.locator(".atelier").scrollIntoViewIfNeeded();
  await page.getByText(/Static image preview/).waitFor();
  assert(
    await page.locator(".atelier img").evaluate((el) => el.naturalWidth > 0),
  );
  const paths = [
    "/jewellery",
    "/collections",
    "/new-arrivals",
    "/antique-edit",
    "/our-world",
    "/about",
    "/journal",
    "/journal/ornament",
    "/wishlist",
    "/bag",
    "/checkout",
    "/search",
    "/contact",
    "/faq",
    "/shipping-returns",
    "/jewellery-care",
    "/privacy",
    "/terms",
    "/products/aurelia",
    "/products/alloro",
    "/collections/heirloom",
  ];
  for (const path of paths) {
    await page.goto(path);
    await page.waitForTimeout(180);
    const width = await page.evaluate(
      () => document.documentElement.scrollWidth,
    );
    assert.equal(width, 320, path + " has overflow");
  }
  console.log("WebGL fallback and narrow layouts passed");
} finally {
  await browser.close();
}
