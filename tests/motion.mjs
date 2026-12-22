import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import sharp from "sharp";
const baseURL = process.env.BASE_URL || "http://127.0.0.1:3102";
const browser = await chromium.launch({ channel: "chrome" });
mkdirSync("qa-output", { recursive: true });
const errors = [];
const sizes = [1440, 390, 360, 430, 768, 1024, 1280, 1920];
async function record(session, width) {
  const frames = [];
  session.on("Page.screencastFrame", (e) => {
    session
      .send("Page.screencastFrameAck", { sessionId: e.sessionId })
      .catch(() => {});
    if (frames.length < 50) frames.push(Buffer.from(e.data, "base64"));
  });
  await session.send("Page.startScreencast", {
    format: "jpeg",
    quality: 78,
    maxWidth: 720,
    maxHeight: 640,
    everyNthFrame: 2,
  });
  return async () => {
    await session.send("Page.stopScreencast");
    const w = width < 700 ? 270 : 540,
      h = width < 700 ? 540 : 338;
    assert(frames.length > 1);
    const strips = await Promise.all(
      frames.map((f) =>
        sharp(f)
          .resize(w, h, { fit: "contain" })
          .removeAlpha()
          .raw()
          .toBuffer(),
      ),
    );
    await sharp(Buffer.concat(strips), {
      raw: { width: w, height: h * strips.length, channels: 3, pageHeight: h },
    })
      .webp({ delay: 50, loop: 0 })
      .toFile("qa-output/orbit-" + width + ".webp");
    await sharp({
      create: { width: w * 2, height: h * 2, channels: 3, background: "white" },
    })
      .composite(
        [0, 0.32, 0.65, 1].map((t, i) => ({
          input: strips[Math.round(t * (strips.length - 1))],
          raw: { width: w, height: h, channels: 3 },
          top: Math.floor(i / 2) * h,
          left: (i % 2) * w,
        })),
      )
      .jpeg()
      .toFile("qa-output/strip-" + width + ".jpg");
  };
}
async function test(width) {
  const touch = width < 1024,
    height = touch ? (width === 768 ? 1024 : 844) : width === 1024 ? 768 : 900;
  const page = await browser.newPage({
    baseURL,
    viewport: { width, height },
    hasTouch: touch,
    isMobile: touch,
  });
  page.setDefaultTimeout(9000);
  const cd = await page.context().newCDPSession(page);
  const wait = (n) => page.waitForTimeout(n),
    get = (selector) => page.locator(selector).first();
  const check = (ok, title) => {
    if (!ok) errors.push(width + " " + title);
  };
  page.on("pageerror", (e) => errors.push(width + " " + e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(width + " " + m.text().slice(0, 180));
  });
  const point = async (selector, offset = 0) =>
    get(selector).evaluate(
      (el, n) => scrollTo(0, el.getBoundingClientRect().top + scrollY + n),
      offset,
    );
  const swipe = async (selector) => {
    const box = await get(selector).boundingBox(),
      y = Math.min(height - 70, box.y + box.height * 0.5);
    const send = (type, x) =>
      cd.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: x ? [{ x, y }] : [],
      });
    await send("touchStart", width * 0.77);
    for (let i = 1; i <= 9; i++) {
      await send("touchMove", width * (0.77 - i * 0.057));
      await wait(20);
    }
    await send("touchEnd");
  };
  const snap = async (name) =>
    page.screenshot({
      path: "qa-output/" + name + "-" + width + ".jpg",
      quality: 82,
    });
  try {
    await page.goto("/");
    await page.waitForFunction(
      () => document.querySelector(".orbit")?.dataset.angle,
    );
    await wait(1350);
    check(
      await page.evaluate(
        () => document.documentElement.scrollWidth === innerWidth,
      ),
      "page overflow",
    );
    const sample = width === 1440 || width === 390;
    if (sample) await snap("start");
    await point(
      ".orbit",
      -(height - (await get(".orbit").boundingBox()).height) / 2,
    );
    await wait(1100);
    if (sample) await snap("ring");
    const angle = async () =>
      Number(await get(".orbit").getAttribute("data-angle"));
    let a = await angle();
    if (!touch) {
      await wait(420);
      check((await angle()) > a, "ambient rotation");
      await page.getByLabel("Pause orbit").click();
      a = await angle();
      await wait(180);
      check((await angle()) === a, "pause");
      await page.getByLabel("Rotation speed").selectOption("1.5");
    }
    const stop = sample ? await record(cd, width) : null;
    if (touch) await swipe(".orbit .orbitRail");
    else {
      await get('[aria-label="Next orbit piece"]').click();
      await page.keyboard.press("ArrowRight");
    }
    await wait(910);
    if (stop) await stop();
    check(Math.abs((await angle()) - a) > 0.35, "orbit advance");
    await get(".orbitMode button:last-child").click();
    await wait(300);
    if (sample) await snap("photos");
    await get(".orbit .orbitCaption .line").click();
    await get(".portraitViewer").waitFor();
    await page.keyboard.press("Escape");
    await get(".orbitMode button").click();
    if (sample) {
      const prev = await angle();
      await get(".orbit .orbitShop").click();
      await get(".purchase").waitFor();
      await wait(600);
      await page.goBack();
      await get(".orbit").waitFor();
      await wait(1200);
      check(Math.abs((await angle()) - prev) < 0.4, "history selection");
      check(
        Math.abs((await get(".orbit").boundingBox()).y) < height * 0.45,
        "history position",
      );
    }
    await point(".folio", -60);
    await wait(820);
    if (sample) await snap("editorial");
    await get(".portraitGrid button").click();
    await get(".portraitViewer").waitFor();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Escape");
    if (touch)
      check(
        (await page.locator(".atelier canvas").count()) === 0,
        "eager webgl",
      );
    await point(".archive");
    await wait(950);
    const measure = () =>
      page.evaluate(() => {
        const rail = document.querySelector(".archiveRail"),
          clip = rail.parentElement,
          section = document.querySelector(".archive");
        return {
          x: clip.getBoundingClientRect().x - rail.getBoundingClientRect().x,
          y: scrollY,
          travel: rail.scrollWidth - clip.clientWidth,
          span: section.offsetHeight - innerHeight,
          mapped: section.classList.contains("mapped"),
          end:
            rail.lastElementChild.getBoundingClientRect().right -
            clip.getBoundingClientRect().right,
        };
      });
    const m = await measure();
    check(m.mapped !== touch, "device strategy");
    if (touch) {
      await swipe(".railClip");
      await wait(760);
      check((await measure()).x > 40, "native swipe");
    } else {
      await page.mouse.move(100, 300);
      await page.mouse.wheel(0, 110);
      await wait(1450);
      const n = await measure();
      const ratio = (n.x - m.x) / (n.y - m.y);
      check(ratio > 0.69 && ratio < 1.02, "ratio " + ratio);
      await page.mouse.wheel(0, 530);
      for (let i = 0; i < 7; i++) await page.mouse.wheel(0, 7);
      await wait(1150);
      const f = await measure();
      await page.mouse.wheel(0, -280);
      await wait(1150);
      const rev = await measure();
      check(f.x > n.x && rev.x < f.x, "reverse");
      await point(".archive", m.span - 12);
      await wait(1150);
      const result = await measure();
      console.log("Position at end", result.y - m.y, result.x);
      check(Math.abs(result.end) < 2, "end " + result.end);
      console.log(
        width,
        "ratio",
        ratio.toFixed(3),
        "travel",
        m.travel,
        "sticky span",
        m.span,
        "end",
        result.end.toFixed(2),
      );
    }
    if (sample) await snap("rail");
    if (width === 1440) {
      await page.setViewportSize({ width: 800, height: 900 });
      await wait(650);
      check(!(await measure()).mapped, "resize");
      await page.setViewportSize({ width, height });
      await wait(850);
      check((await measure()).mapped, "resize back");
    }
    if (width === 390) {
      await point(".atelier");
      await get(".atelier .line").click();
      await get(".atelier canvas").waitFor({ timeout: 18000 });
      await swipe(".atelier canvas");
      await snap("touch-model");
    }
    console.log("checked", width, errors.slice(-2));
  } finally {
    await page.close();
  }
}
try {
  for (const width of sizes) {
    if (process.argv.length > 2 && !process.argv.includes(String(width)))
      continue;
    try {
      await test(width);
    } catch (e) {
      console.error(width, e.message.slice(0, 350));
      errors.push(width + " " + e.message.slice(0, 150));
    }
  }
} finally {
  await browser.close();
}
assert.deepEqual(errors, []);
