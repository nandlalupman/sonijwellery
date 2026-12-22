import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("qa-output", { recursive: true });
const baseURL = process.env.BASE_URL || "http://127.0.0.1:3100";
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const errors = [];
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 1440, height: 900 },
  });
  page.setDefaultTimeout(12000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 300));
  });
  await page.goto("/");
  await page.waitForTimeout(2200);
  await page.getByRole("button", { name: "Collections", exact: true }).click();
  await page.locator("dialog").waitFor();
  await page.keyboard.press("Escape");
  await page.getByLabel("Pause motion").click();
  assert.equal(
    await page
      .locator(".floating img")
      .evaluate((el) => getComputedStyle(el).animationPlayState),
    "paused",
  );
  await page.getByLabel("Play motion").click();
  await page.locator(".atelier").scrollIntoViewIfNeeded();
  await page.getByLabel("Rose gold").click();
  await page.getByLabel("Zoom in").click();
  const rect = await page.locator("canvas").boundingBox();
  await page.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    rect.x + rect.width * 0.72,
    rect.y + rect.height * 0.55,
    { steps: 10 },
  );
  await page.mouse.up();
  await page.getByLabel("Reset view").click();
  await page.getByLabel("Silver", { exact: true }).click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: "qa-output/silver.jpg" });
  await page
    .locator(".archive")
    .evaluate((e) =>
      window.scrollTo(0, e.getBoundingClientRect().top + scrollY),
    );
  await page.waitForTimeout(800);
  const rail = page.locator(".archiveRail");
  const x = async () => rail.evaluate((e) => e.getBoundingClientRect().x);
  const before = await x();
  await page.getByLabel("Next object").click();
  await page.waitForTimeout(1600);
  assert((await x()) < before);
  await page.locator("header .brand").click();
  await page.goto("/products/aurelia");
  await page.getByRole("button", { name: "54", exact: true }).click();
  await page.locator(".purchase .btn").click();
  await page.locator("dialog .bagItem").waitFor();
  assert.deepEqual(errors, []);
  const mobile = await browser.newPage({
    baseURL,
    viewport: { width: 375, height: 812 },
    hasTouch: true,
    isMobile: true,
  });
  await mobile.goto("/");
  await mobile.waitForTimeout(2000);
  const client = await mobile.context().newCDPSession(mobile);
  const touch = (type, x) =>
    client.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: x ? [{ x, y: 210 }] : [],
    });
  await touch("touchStart", 255);
  for (let x = 245; x > 80; x -= 15) await touch("touchMove", x);
  await touch("touchEnd");
  await mobile.locator('.floating[href="/products/fiore"]').waitFor();
  console.log(
    "Pointer, keyboard, WebGL, archive, product detail bag and touch swipe checks passed",
  );
} finally {
  await browser.close();
}
