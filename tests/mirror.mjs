import assert from "node:assert/strict";
import { chromium } from "playwright";
import sharp from "sharp";
import { mkdirSync } from "node:fs";
mkdirSync("qa-output", { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
try {
  const baseURL = process.env.BASE_URL || "http://127.0.0.1:3102";
  const p = await browser.newPage({
    baseURL,
    viewport: { width: 1440, height: 940 },
  });
  p.setDefaultTimeout(14000);
  const errors = [],
    requests = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") console.log("console", m.text().slice(0, 170));
  });
  p.on("request", (r) => {
    if (
      (r.url().startsWith("http") && !r.url().startsWith(baseURL)) ||
      r.method() !== "GET"
    )
      requests.push(r.url());
  });
  const el = (s) => p.locator(s).first();
  const snap = async (name) =>
    sharp(await p.screenshot())
      .resize({ width: 760, withoutEnlargement: true })
      .jpeg()
      .toFile("qa-output/" + name + ".jpg");
  await p.addInitScript(() => {
    window.calls = 0;
    Object.defineProperty(navigator, "mediaDevices", {
      value: {
        async getUserMedia() {
          window.calls++;
          if (window.calls === 1)
            throw new DOMException("Denied", "NotAllowedError");
          const c = document.createElement("canvas");
          c.width = 640;
          c.height = 800;
          const img = new Image();
          img.src = "/vision/portrait.webp";
          await img.decode();
          c.getContext("2d").drawImage(img, 0, 0, 640, 800);
          window.stream = c.captureStream(10);
          window.videoTimer = setInterval(
            () => c.getContext("2d").drawImage(img, 0, 0, 640, 800),
            100,
          );
          return window.stream;
        },
      },
      configurable: true,
    });
  });
  await p.goto("/virtual-try-on");
  await el(".mirrorStage canvas").waitFor();
  await p.waitForTimeout(800);
  assert.equal(await p.evaluate(() => window.calls), 0);
  await snap("mirror");
  const source = el(".mirrorStage span");
  await el(".sources button:last-child").click();
  await p.getByText(/Camera access unavailable/).waitFor();
  await el(".sources button:first-child").click();
  for (const g of [
    "Earrings",
    "Necklaces",
    "Rings",
    "Pendants",
    "Bangles",
    "Bracelets",
  ]) {
    await el("#category").selectOption(g);
    await p.waitForTimeout(450);
    if (g === "Rings") await snap("hand");
    if (["Earrings", "Necklaces", "Rings"].includes(g)) {
      await el("input[type=file]").setInputFiles(
        "public/vision/" + (g === "Rings" ? "hand" : "portrait") + ".webp",
      );
      await p.waitForFunction(
        () =>
          /Placed|No clear|unavailable/.test(
            document.querySelector(".mirrorStage span").textContent,
          ),
        null,
        { timeout: 30000 },
      );
      console.log(g, await source.innerText());
      await snap("auto-" + g);
      await el(".sources button:first-child").click();
    }
    await p.waitForTimeout(300);
    assert(
      await el("canvas").evaluate((c) =>
        c
          .getContext("2d")
          .getImageData(0, 0, c.width, c.height)
          .data.some((x) => x !== 0),
      ),
      g,
    );
  }
  await el("#category").selectOption("Rings");
  await el(".positioning select").selectOption("1");
  await p.locator("input[type=range]").nth(0).fill("131");
  await p.locator("input[type=range]").nth(1).fill("35");
  const box = await el(".mirrorStage").boundingBox();
  await p.mouse.move(box.x + 150, box.y + 150);
  await p.mouse.down();
  await p.mouse.move(box.x + 190, box.y + 180);
  await p.mouse.up();
  assert.notEqual(
    await p.locator("input[type=range]").nth(2).inputValue(),
    "0",
  );
  await el(".positioning button").click();
  assert.equal(await p.locator("input[type=range]").nth(0).inputValue(), "100");
  await el(".mirrorRow .save").click();
  assert.equal(
    await el(".mirrorRow .save").getAttribute("aria-pressed"),
    "true",
  );
  await el(".mirrorRow select[required]").selectOption("52");
  await el(".mirror form button").click();
  await el("dialog[open]").waitFor();
  await p.keyboard.press("Escape");
  await el("#category").selectOption("Earrings");
  await el(".sources button:last-child").click();
  await p.getByText("Following movement").waitFor({ timeout: 30000 });
  await el(".mirrorRow a").click();
  await p.waitForURL("**/products/fiore");
  await p.waitForFunction(
    () => window.stream?.getTracks()[0].readyState === "ended",
  );
  console.log("Stream stopped on route change");
  await el("a[href*='try-on?piece']").click();
  await el(".mirrorStage").waitFor();
  assert.equal(await el("#category").inputValue(), "Earrings");
  await p.evaluate(() =>
    Object.defineProperty(navigator, "mediaDevices", { value: undefined }),
  );
  await el(".sources button:last-child").click();
  await p.getByText(/Camera unavailable/).waitFor();
  for (const width of [360, 390, 430, 768, 1024, 1280, 1440, 1920]) {
    await p.setViewportSize({ width, height: 850 });
    await p.waitForTimeout(150);
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      width + " mirror overflow",
    );
    if (width === 390) await snap("mirrorMobile");
  }
  await p.goto("/contact");
  assert.equal(await p.locator('a[href="tel:+917014468824"]').count(), 2);
  assert.equal(
    await p.locator('a[href="mailto:Belzarelle9@gmail.com"]').count(),
    2,
  );
  await p.goto("/about");
  await p.getByText(/Prashant Soni and Nandlal Upman/).waitFor();
  console.log({ errors, requests });
  assert.deepEqual(errors, []);
  assert.deepEqual(requests, []);
} finally {
  await browser.close();
}
