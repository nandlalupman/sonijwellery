import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const baseURL = process.env.BASE_URL || "http://127.0.0.1:3102";
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
try {
  for (const mobile of [false, true]) {
    const width = mobile ? 390 : 1440;
    const p = await browser.newPage({
      baseURL,
      viewport: { width, height: mobile ? 844 : 900 },
      isMobile: mobile,
      hasTouch: mobile,
    });
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(12000);
    const cd = await p.context().newCDPSession(p);
    if (mobile) await cd.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await p.goto("/");
    await p.waitForFunction(
      () => document.querySelector(".orbit")?.dataset.angle,
    );
    await p.waitForTimeout(1400);
    await p
      .locator(".orbit")
      .evaluate((el) => el.scrollIntoView({ block: "center" }));
    await p.waitForTimeout(1250);
    const timing = p.evaluate(
      () =>
        new Promise((resolve) => {
          let start = performance.now(),
            prev = start,
            frames = 0,
            long = 0;
          const sample = (t) => {
            if (t - prev > 33.5) long++;
            frames++;
            prev = t;
            if (t - start > 2300)
              resolve({
                fps: Math.round((frames * 1000) / (t - start)),
                long,
                frames,
              });
            else requestAnimationFrame(sample);
          };
          requestAnimationFrame(sample);
        }),
    );
    if (mobile)
      for (let i = 0; i < 3; i++) {
        await p.getByLabel("Next orbit piece").tap();
        await p.waitForTimeout(550);
      }
    console.log(width, await timing);
    if (!mobile) {
      const rail = await p.locator(".orbit .orbitRail").boundingBox();
      const angle = () =>
        p.locator(".orbit").getAttribute("data-angle").then(Number);
      const before = await angle();
      await p.mouse.move(rail.x + rail.width * 0.5, rail.y + 150);
      await p.mouse.down();
      await p.mouse.move(rail.x + rail.width * 0.25, rail.y + 135, {
        steps: 11,
      });
      await p.mouse.up();
      await p.waitForTimeout(900);
      assert(Math.abs((await angle()) - before) > 0.6);
      await p.locator(".archive").evaluate((el) => el.scrollIntoView());
      await p.waitForTimeout(650);
      await p.getByLabel("Next object").focus();
      await p.keyboard.press("ArrowRight");
      await p.waitForTimeout(950);
      assert((await p.locator(".archiveRail").boundingBox()).x < 0);
      await p.keyboard.press("ArrowLeft");
      await p.waitForTimeout(960);
      assert((await p.locator(".archiveRail").boundingBox()).x > 0);
    }
    await p.close();
  }
  const p = await browser.newPage({
    baseURL,
    reducedMotion: "reduce",
    hasTouch: true,
    viewport: { width: 1024, height: 768 },
  });
  await p.goto("/type/rings");
  await p.locator(".folio .portraitGrid button").first().click();
  const seen = new Set();
  for (let i = 0; i < 17; i++) {
    const src = await p.locator(".portraitViewer img").evaluate(async (img) => {
      await img.decode();
      return img.src;
    });
    seen.add(src);
    await p.keyboard.press("ArrowRight");
  }
  assert.equal(seen.size, 17);
  await p.keyboard.press("Escape");
  const manifest = JSON.parse(readFileSync("lib/photographs.json", "utf8"));
  for (const { id } of manifest)
    for (const suffix of ["", "-sm"])
      assert((await p.request.get("/portraits/" + id + suffix + ".webp")).ok());
  await p.goto("/");
  await p.waitForFunction(
    () => document.querySelector(".orbit")?.dataset.angle,
  );
  assert.equal(await p.locator(".archive.mapped,.atelier canvas").count(), 0);
  await p.getByLabel("Next orbit piece").click();
  assert.equal(await p.locator(".orbit").getAttribute("data-angle"), "1");
  console.log(
    "17 portraits, 34 renditions, keyboard rail, drag and reduced motion passed",
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
