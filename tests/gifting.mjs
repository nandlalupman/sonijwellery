import assert from "node:assert/strict";
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
const baseURL = process.env.BASE_URL || "http://127.0.0.1:3100";
mkdirSync("qa-output", { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const errors = [];
  for (const mobile of [false, true]) {
    const page = await browser.newPage({
      baseURL,
      viewport: mobile
        ? { width: 375, height: 812 }
        : { width: 1440, height: 900 },
      isMobile: mobile,
      hasTouch: mobile,
      reducedMotion: mobile ? "reduce" : "no-preference",
    });
    page.on("pageerror", (error) => errors.push(error.message));
    page.setDefaultTimeout(12000);
    const press = async (loc) => (mobile ? loc.tap() : loc.click());
    const screen = async (name) =>
      page.screenshot({
        path:
          "qa-output/gift-" +
          name +
          "-" +
          (mobile ? "mobile" : "desktop") +
          ".jpg",
        quality: 90,
      });
    await page.goto("/gifting");
    await page.locator(".gzOpen").waitFor();
    await page.waitForTimeout(800);
    await screen("closed");
    if (!mobile) {
      await page.mouse.wheel(0, 450);
      await page.locator('.gzOpen[aria-expanded="true"]').waitFor();
      await page.waitForTimeout(750);
    } else await press(page.locator(".gzOpen"));
    await page.locator(".gzNote").waitFor();
    await screen("open");
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await press(page.locator(".gzOpen"));
    for (const option of [
      "For sister",
      "Graduation",
      "Minimalist",
      "Up to €250",
      "Rose tone",
    ])
      await press(
        page
          .locator(".gzChoices")
          .getByRole("button", { name: option, exact: true }),
      );
    await press(page.locator(".gzMatches button").first());
    await page.locator('.gzSpots img[alt="Rugiada Studs"]').waitFor();
    await page
      .getByLabel("Gift edit", { exact: false })
      .selectOption("For friends");
    await press(page.getByLabel("Add Brezza Hoops to gift box"));
    await page.getByLabel("Box style").selectOption("Ivory");
    await page.getByLabel("Satin ribbon").selectOption("Champagne");
    await page.locator(".gzMessage textarea").fill("Well done!");
    assert.equal(await page.locator(".gzCard p").innerText(), "Well done!");
    const total = () => page.locator(".gzCost p:last-child span").innerText();
    assert.equal(await total(), "€466");
    await page.locator(".gzCheck input").first().uncheck();
    assert.equal(await total(), "€450");
    await page.locator(".gzCheck input").first().check();
    await page.locator(".gzPreview").scrollIntoViewIfNeeded();
    await screen("studio");
    await press(page.locator(".gzConfigure .btn"));
    await page.locator("dialog .giftDetails").first().waitFor();
    await page.goto("/bag");
    await page.locator(".giftDetails").first().waitFor();
    assert.equal(await page.locator(".giftDetails").count(), 2);
    for (const line of await page.locator(".giftDetails").all()) {
      const summary = await line.innerText();
      for (const text of [
        "Ivory",
        "Champagne",
        "Well done!",
        "Price-free receipt",
        "€8",
      ])
        assert(summary.includes(text));
    }
    await page.locator(".bagList").getByText("€466").waitFor();
    await page.goto("/gifting?piece=0");
    await page.locator('.gzSpots img[alt="Aurelia Ring"]').waitFor();
    await press(page.locator(".gzConfigure .btn"));
    assert.equal(await page.locator(".gzRow select:invalid").count(), 1);
    await page.close();
  }
  assert.deepEqual(errors, []);
  console.log(
    "Gift ceremony, finder, studio, fees, deep link and persistence passed",
  );
} finally {
  await browser.close();
}
