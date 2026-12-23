import assert from "node:assert/strict";
import { chromium } from "playwright";
import sharp from "sharp";
import { mkdirSync } from "node:fs";
mkdirSync("qa-output", { recursive: true });
const baseURL = process.env.BASE_URL || "http://127.0.0.1:3102";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const errors = [];
  for (const width of [1440, 390, 340, 360, 430, 768, 1024, 1280, 1920]) {
    const touch = width < 1024,
      height =
        width === 340
          ? 656
          : width === 1920
            ? 1080
            : width === 1440
              ? 900
              : touch
                ? 812
                : 768;
    const p = await browser.newPage({
      baseURL,
      viewport: { width, height },
      isMobile: touch,
      hasTouch: touch,
    });
    p.setDefaultTimeout(10000);
    p.on("pageerror", (e) => errors.push(e.message));
    const wait = (t) => p.waitForTimeout(t);
    const snap = async (name) => {
      const file = "qa-output/" + name + "-" + width + ".jpg";
      const data = await p.screenshot({ path: file, quality: 94 });
      await sharp(data)
        .resize({ width: 820, withoutEnlargement: true })
        .jpeg({ quality: 90 })
        .toFile(file.replace(".jpg", "-small.jpg"));
    };
    await p.goto("/");
    await p.locator(".heroOrbit a").first().waitFor();
    await wait(2400);
    const orbit = () => p.locator(".heroOrbit a").first().boundingBox();
    const a = await orbit();
    await wait(750);
    const b = await orbit();
    assert(Math.hypot(b.x - a.x, b.y - a.y) > 4, "stationary orbit " + width);
    const bounds = await p.evaluate(() => {
      const el = document.querySelector(".heroOrbit"),
        r = el.getBoundingClientRect();
      const radius = el.offsetWidth / 2 + el.firstElementChild.offsetWidth / 2;
      const x = (r.left + r.right) / 2,
        y = (r.top + r.bottom) / 2;
      const header = document.querySelector("header").getBoundingClientRect(),
        foot = document.querySelector(".heroFoot").getBoundingClientRect();
      const copy = document.querySelector(".heroCopy").getBoundingClientRect();
      return [
        x - radius,
        innerWidth - x - radius,
        y - radius - header.bottom,
        (innerWidth <= 700 ? copy.top : foot.top) - y - radius,
        document.documentElement.scrollWidth - innerWidth,
      ].map(Math.round);
    });
    console.log(width, "orbit clearances", bounds);
    if (touch) {
      const foot = await p.locator(".heroFoot").boundingBox();
      assert(foot.y + foot.height <= height, "controls below fold " + width);
    }
    if (bounds.slice(0, 4).some((n) => n < -2) || bounds[4])
      errors.push([width, bounds]);
    if ([390, 1440, 1024, 1920].includes(width)) await snap("first-screen");
    if ([390, 1440].includes(width)) {
      const gift = p.locator(".gzOpen");
      const automatic = async () => {
        assert.equal(await p.locator(".gzOpenHint").count(), 0);
        await p
          .locator('.gzOpen[aria-expanded="true"]')
          .waitFor({ timeout: 7000 });
        await p.locator(".gzNote").waitFor({ timeout: 4000 });
        await wait(680);
        assert(
          !/open the gift|close the box/i.test(
            await p.locator(".gzOpening").innerText(),
          ),
        );
      };
      await p
        .locator(".gzCeremony")
        .evaluate(
          (el, top) =>
            scrollTo(0, scrollY + el.getBoundingClientRect().top - top),
          touch ? 300 : 70,
        );
      await wait(230);
      assert.equal(await gift.getAttribute("aria-expanded"), "false");
      await automatic();
      await snap("no-click");
      await p
        .locator(".gzCeremony")
        .evaluate((el) =>
          scrollTo(
            0,
            scrollY + el.getBoundingClientRect().top - innerHeight * 0.78,
          ),
        );
      await p.locator('.gzOpen[aria-expanded="false"]').waitFor();
      await p.evaluate(() => scrollTo(0, document.body.scrollHeight));
      await wait(1800);
      const word = p.locator("footer .word");
      await word.evaluate((img) => img.decode());
      assert((await word.getAttribute("src")).endsWith(".svg"));
      await snap("signature");
      await p.goto("/gifting");
      await automatic();
      console.log(
        width,
        "homepage and gifting autoplay, reverse and footer verified",
      );
    }
    await p.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
