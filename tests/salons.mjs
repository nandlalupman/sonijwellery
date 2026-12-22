import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import sharp from "sharp";
const baseURL = process.env.BASE_URL || "http://127.0.0.1:3100";
mkdirSync("qa-output", { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const errors = [];
try {
  for (const width of [1440, 390]) {
    const mob = width === 390;
    const p = await browser.newPage({
      baseURL,
      viewport: { width, height: mob ? 844 : 900 },
      hasTouch: mob,
      isMobile: mob,
    });
    p.setDefaultTimeout(16000);
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 360));
    });
    const goto = async (path) => {
      await p.goto("/" + path);
      await p.locator("h1").first().waitFor();
      await p.waitForTimeout(1050);
      if (
        await p.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        )
      )
        errors.push("Overflow " + path + width);
    };
    const snap = async (name) => {
      const buffer = await p.screenshot({
        type: "jpeg",
        quality: 88,
        path: "qa-output/" + name + "-" + width + ".jpg",
      });
      await sharp(buffer)
        .resize(mob ? 240 : 480)
        .toFile("qa-output/s-" + name + "-" + width + ".jpg");
    };
    await goto("");
    await p.waitForTimeout(1100);
    await snap("home2");
    await p.locator(".dual").scrollIntoViewIfNeeded();
    if (mob) await p.locator(".dualToggle button").last().tap();
    else {
      const r = p.locator(".metals input");
      await r.focus();
      await p.keyboard.press("ArrowRight");
      assert.equal(await r.inputValue(), "51");
    }
    await p
      .locator(".metalSide img")
      .evaluateAll((images) => Promise.all(images.map((img) => img.decode())));
    await p.waitForTimeout(850);
    await snap("duo");
    await p.locator(".portals").scrollIntoViewIfNeeded();
    await p.waitForTimeout(900);
    await snap("doors");
    await p.getByLabel("Next collection").click();
    await p.waitForTimeout(800);
    await p.locator('.doors a[href="/antique"]').click();
    await p.waitForURL("**/antique");
    await p.waitForTimeout(1200);
    await snap("antique");
    await p
      .locator(".exhibition")
      .evaluate((el) =>
        window.scrollTo(0, el.getBoundingClientRect().top + scrollY),
      );
    await p.waitForTimeout(500);
    await p.getByLabel("Next exhibit").click();
    await p.waitForTimeout(1000);
    await snap("cases");
    await p.getByLabel("Magnify detail").click();
    await p.locator(".samples button").last().click();
    assert((await p.locator(".inspect h2").innerText()) === "Notte Ring");
    for (const route of [
      "gold",
      "silver",
      "statement",
      "rose",
      "pearl",
      "most-loved",
      "modern-muse",
      "unisex",
      "men",
      "festive",
      "new-arrivals",
      "type/rings",
      "type/necklaces",
      "type/sets",
      "type/earrings",
      "type/bracelets",
      "type/bangles",
      "type/anklets",
      "type/charms",
      "type/pendants",
    ]) {
      await goto(route);
      await snap(route.split("/").at(-1));
      assert((await p.locator(".inventory .card").count()) > 0, route);
      if (route === "gold" || route === "silver") {
        await p.locator(".surface").scrollIntoViewIfNeeded();
        if (!mob) await p.locator(".surface canvas").waitFor();
        await snap(route + "-shader");
      }
      if (route === "type/rings") {
        await p.getByLabel("Rotate selection").click();
        await p.waitForTimeout(1000);
        await p.locator(".typeStage button").first().click();
        await p.locator("dialog[open]").waitFor();
        await p.keyboard.press("Escape");
      }
    }
    console.log(width, "gallery checks finished");
    await p.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
