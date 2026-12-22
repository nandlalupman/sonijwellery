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
  const mobile = await browser.newPage({
    baseURL,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  for (const p of [page, mobile]) {
    p.setDefaultTimeout(15000);
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 280));
    });
  }
  async function visit(p, path) {
    await p.goto("/" + path);
    await p.locator("h1").first().waitFor();
    await p.waitForTimeout(1100);
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      path + " overflow",
    );
    await snap(p, path);
  }
  async function snap(p, name) {
    await p.screenshot({
      path: "qa-output/" + name + "-" + p.viewportSize().width + ".jpg",
      quality: 85,
    });
  }
  await visit(page, "wedding");
  assert.equal(await page.locator(".ocChapter").count(), 5);
  await page.mouse.wheel(0, 515);
  await page.waitForFunction(
    () =>
      Number(getComputedStyle(document.querySelector(".ocArch")).opacity) < 0.5,
  );
  await snap(page, "open-arch");
  assert(
    await page
      .locator(".ocArch")
      .evaluate((el) => Number(getComputedStyle(el).opacity) < 0.5),
  );
  await page
    .getByRole("button", { name: "Groom accessories", exact: true })
    .click();
  await page.locator(".ocWeddingEdits .ocStrip button").first().click();
  await page.locator("dialog .purchase").waitFor();
  await page.keyboard.press("Escape");
  const builder = page.locator("#bridal-builder");
  const rows = builder.locator(".ocRow");
  await rows.last().locator("select").first().selectOption("21");
  assert.equal(await builder.locator(".ocFlat button").count(), 5);
  await builder.locator(".btn").click();
  assert((await builder.locator("select:invalid").count()) > 0);
  for (const s of await builder.locator("select[required]").all())
    await s.selectOption({ index: 1 });
  await builder.locator(".btn").click();
  await page.locator("dialog .bagItem").first().waitFor();
  assert.equal(await page.locator("dialog .bagItem").count(), 5);
  await page.keyboard.press("Escape");
  for (const path of ["traditional", "everyday", "lookbook"])
    await visit(page, path);
  await page.locator(".ocPoint").first().focus();
  await page.keyboard.press("Enter");
  await page.locator("dialog .purchase").waitFor();
  await page.keyboard.press("Escape");
  for (let i = 1; i <= 8; i++) {
    await page.getByLabel("Next look", { exact: true }).click();
    await page.waitForFunction(
      () => document.querySelector(".ocPortrait img").naturalWidth > 0,
    );
  }
  for (const path of ["wedding", "traditional", "everyday"])
    await visit(mobile, path);
  await mobile.locator(".ocTopics button").last().tap();
  await mobile.locator(".ocHour2").waitFor();
  await mobile.locator(".ocPicker-layers select").first().selectOption("8");
  assert(
    await mobile
      .locator(".ocFlat img")
      .first()
      .evaluate((img) => img.alt.includes("Luna")),
  );
  await visit(mobile, "lookbook");
  await mobile.bringToFront();
  const client = await mobile.context().newCDPSession(mobile);
  const pos = await mobile.locator(".ocPortrait").boundingBox();
  const touch = (type, x) =>
    client.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: x ? [{ x, y: pos.y + pos.height * 0.62 }] : [],
    });
  await touch("touchStart", 300);
  for (let x = 290; x > 85; x -= 20) await touch("touchMove", x);
  await touch("touchEnd");
  await mobile.locator('.ocPortrait img[src*="traditional"]').waitFor();
  await mobile.locator(".ocPortrait img").evaluate((el) => el.decode());
  await mobile.waitForTimeout(600);
  await mobile.locator(".ocPoint").first().tap();
  await mobile.waitForTimeout(550);
  await snap(mobile, "ocAfterTap");
  await mobile.locator("dialog .purchase").waitFor();
  await mobile.keyboard.press("Escape");
  await mobile.locator(".ocCaption .btn").tap();
  await mobile.locator(".ocOrder").waitFor();
  assert.equal(await mobile.locator(".ocOrder .ocRow").count(), 3);
  assert.deepEqual(errors, []);
  console.log(
    "Wedding scroll, bridal sizes and bag, eight lookbook pages, touch swipe, hotspots and layering passed",
  );
} finally {
  await browser.close();
}
