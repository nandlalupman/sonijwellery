import { chromium } from "playwright";
import assert from "node:assert/strict";
import sharp from "sharp";
import { mkdirSync } from "node:fs";
mkdirSync("qa-output", { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
try {
  const baseURL = process.env.BASE_URL || "http://127.0.0.1:3102";
  const errors = [];
  for (const width of [1440, 390, 360, 430, 768, 1024, 1280, 1920]) {
    const touch = width < 1024,
      height =
        width === 1920
          ? 1080
          : width === 1024
            ? 720
            : width === 1440
              ? 900
              : 820;
    const p = await browser.newPage({
      baseURL,
      viewport: { width, height },
      isMobile: touch,
      hasTouch: touch,
    });
    p.setDefaultTimeout(9000);
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    const wait = (n) => p.waitForTimeout(n);
    const get = (s) => p.locator(s).first();
    const snap = async (name) =>
      sharp(await p.screenshot())
        .resize({ width: 720, withoutEnlargement: true })
        .jpeg()
        .toFile("qa-output/" + name + width + ".jpg");
    const position = async (selector, fraction = 0) => {
      await p.evaluate(
        ([selector, fraction]) => {
          const el = document.querySelector(selector);
          window.scrollTo(
            0,
            window.scrollY +
              el.getBoundingClientRect().top -
              70 +
              fraction * (el.offsetHeight - el.firstElementChild.offsetHeight),
          );
        },
        [selector, fraction],
      );
      await wait(810);
    };
    const sample = width === 1440 || width === 390;
    await p.goto("/");
    await p.waitForFunction(
      () => document.querySelector(".wheel")?.dataset.angle,
    );
    if (sample) {
      await p.waitForFunction(
        () => document.querySelector(".slideNav span").textContent === "02",
        null,
        { timeout: 16000 },
      );
      await get(".playback").click();
      await wait(340);
      assert.equal(
        await get(".playback").getAttribute("aria-label"),
        "Play motion",
      );
      await get('[aria-label="Previous piece"]').click();
      assert.equal(await get(".slideNav span").textContent(), "01");
    }
    await position(".wheel");
    await snap("wheel");
    const count = await p.locator(".wheelList a").count();
    assert.equal(count, 9);
    const gap = await get(".arrivals").evaluate(
      (el) =>
        el.querySelector(".cards").getBoundingClientRect().top -
        el.querySelector(".sectionTitle").getBoundingClientRect().bottom,
    );
    console.log(width, "gap", gap);
    if (gap < 23 || gap > 49)
      errors.push("arrivals spacing " + width + " " + gap);
    if (sample) {
      if (!touch) await get('[aria-label="Pause wheel"]').click();
      const before = Number(await get(".wheel").getAttribute("data-angle"));
      const b = await get(".wheel .orbitRail").boundingBox();
      const y = b.y + b.height * 0.24;
      if (!touch) {
        await p.mouse.move(b.x + b.width * 0.65, y);
        await p.mouse.down();
        await p.mouse.move(b.x + b.width * 0.35, y, { steps: 13 });
        await p.mouse.up();
      } else {
        const cd = await p.context().newCDPSession(p);
        for (const x of [310, 292, 252, 180, 119, 70, 0]) {
          await cd.send("Input.dispatchTouchEvent", {
            type: x === 310 ? "touchStart" : x ? "touchMove" : "touchEnd",
            touchPoints: x ? [{ x, y }] : [],
          });
          await wait(40);
        }
      }
      await wait(960);
      const after = Number(await get(".wheel").getAttribute("data-angle"));
      console.log("drag", before, after);
      if (Math.abs(before - after) < 0.4) errors.push("drag " + width);
      const btn = p
        .locator(".wheel .orbitItem")
        .nth((Number(await get(".wheel").getAttribute("data-front")) + 1) % 9);
      const destination = await btn.getAttribute("href");
      const rect = await btn.boundingBox();
      const cx = Math.max(10, Math.min(width - 10, rect.x + rect.width / 2)),
        cy = rect.y + rect.height / 2;
      if (touch) await p.touchscreen.tap(cx, cy);
      else await p.mouse.click(cx, cy);
      await p.waitForURL("**" + destination);
      await p.goBack();
      await p.waitForFunction(
        () => document.querySelector(".wheel")?.dataset.angle,
      );
      await wait(1550);
      assert.equal(await p.locator(".wheel .orbitCaption h3").count(), 1);
      assert.equal(
        await get(".wheel .orbitShop").getAttribute("href"),
        destination,
      );
      await position(".arrivals");
      await snap("arrivals");
      await position(".gzCeremony");
      await snap("giftInit");
      if (!touch) {
        for (const f of [0.12, 0.51, 1, 0]) {
          await position(".gzCeremony", f);
          await snap("gift" + f);
          // The independent playback clock can advance mid-scroll when the visitor stops.
          if (f === 0 || f === 1)
            assert.equal(
              await get(".gzOpen").getAttribute("aria-expanded"),
              String(f === 1),
            );
        }
      }
      await position(".chapters", 0.29);
      await snap("chapters");
    }
    for (const [selector, name] of [
      [".study", "craft"],
      [".unwrap", "box"],
    ]) {
      for (const f of touch
        ? [0]
        : width === 1440
          ? [0, 0.36, 0.61, 0.96, 0]
          : [0.96]) {
        await position(selector, f);
        if (sample || width === 1920 || width === 1024) await snap(name + f);
        if (width === 390 && selector === ".unwrap") await snap("mobileOpen");
        if (!touch) {
          const value = await get(selector).evaluate((el) => [
            el.firstElementChild.getBoundingClientRect().y,
            ...Array.from(
              el.querySelectorAll(".craftPanel,.packageWords span"),
              (n) => Number(getComputedStyle(n).opacity),
            ),
          ]);
          console.log(name, width, f, value);
          if (
            Math.abs(value[0] - 70) > 2 ||
            (value[
              f === 0
                ? 1
                : f === 0.96
                  ? value.length - 1
                  : f === 0.36
                    ? 2
                    : name === "craft"
                      ? 3
                      : 2
            ] < 0.75 &&
              !(name === "box" && f === 0.36))
          )
            errors.push([name, width, f, value]);
        }
      }
    }
    if (
      await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)
    )
      errors.push(
        await p.evaluate(() => [
          innerWidth,
          document.documentElement.scrollWidth,
          Array.from(document.querySelectorAll("main *"))
            .filter(
              (n) =>
                n.getBoundingClientRect().right > innerWidth + 1 &&
                !n.closest(".archive, .folio, .wheel, .orbit"),
            )
            .slice(0, 10)
            .map((n) => [
              n.tagName,
              n.className,
              n.getBoundingClientRect().right,
            ]),
        ]),
      );
    await p.close();
  }
  console.log(JSON.stringify(errors));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
