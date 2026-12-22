import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const baseURL = process.env.BASE_URL || "http://127.0.0.1:3102";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-webgl"],
});
try {
  const p = await browser.newPage({ baseURL, reducedMotion: "reduce" });
  const problems = [];
  p.on("pageerror", (e) => problems.push(e.message));
  const xml = await (await fetch(baseURL + "/sitemap.xml")).text();
  const pages = Array.from(
    xml.matchAll(/<loc>(.*?)<\/loc>/g),
    (m) => new URL(m[1]).pathname,
  );
  const paths = new Set([
    "/collections",
    "/jewellery",
    "/antique-edit",
    ...pages.filter((path) => path.startsWith("/collections/")),
    ...Array.from(
      readFileSync("lib/discovery.ts", "utf8").matchAll(/"(\/[^"]+)": edit\(/g),
      (m) => m[1],
    ),
  ]);
  for (const path of paths) {
    const result = await p.goto(path, { waitUntil: "domcontentloaded" });
    assert.equal(result.status(), 200, path);
    await p.locator("main h1").first().waitFor({ timeout: 7000 });
    await p.evaluate(() => document.fonts.ready);
    for (const width of [360, 768, 1024, 1440]) {
      await p.setViewportSize({ width, height: 860 });
      const extra = await p.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      if (extra > 1) problems.push({ path, width, extra });
    }
  }
  console.log(paths.size, "collection and style routes checked", problems);
  for (const zoom of [0.8, 1, 1.25, 1.5]) {
    const view = await browser.newPage({
      baseURL,
      viewport: {
        width: Math.round(1440 / zoom),
        height: Math.round(900 / zoom),
      },
      deviceScaleFactor: zoom,
    });
    await view.goto("/");
    await view.waitForFunction(
      () => document.querySelector(".wheel")?.dataset.angle,
    );
    await view.waitForTimeout(1500);
    const metrics = await view.evaluate(() => [
      document.documentElement.scrollWidth - innerWidth,
      document.querySelector(".heroFoot").getBoundingClientRect().top -
        document.querySelector(".heroCopy .btn").getBoundingClientRect().bottom,
    ]);
    console.log("zoom equivalent", zoom, metrics);
    if (metrics[0] > 1 || metrics[1] < -1) problems.push({ zoom, metrics });
    await view.close();
  }
  assert.deepEqual(problems, []);
} finally {
  await browser.close();
}
