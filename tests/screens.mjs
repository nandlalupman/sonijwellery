import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { AxeBuilder } from "@axe-core/playwright";
const baseURL = process.env.BASE_URL || "http://localhost:3100";
mkdirSync("qa-output", { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();
  await page.addInitScript(() =>
    new PerformanceObserver((l) => {
      for (const e of l.getEntries())
        if (!e.hadRecentInput)
          console.warn(
            "shift",
            e.value,
            e.startTime,
            JSON.stringify(
              e.sources.map((t) => [
                t.node?.nodeName,
                t.node?.className,
                t.previousRect,
                t.currentRect,
              ]),
            ),
          );
    }).observe({ type: "layout-shift", buffered: true }),
  );
  page.on("pageerror", (e) => console.log("error", e.message));
  page.on("console", (m) => {
    if (["warning", "error"].includes(m.type()))
      console.log(m.text().slice(0, 250));
  });
  await page.addInitScript(() => {
    window.cls = 0;
    new PerformanceObserver((l) => {
      for (const entry of l.getEntries())
        if (!entry.hadRecentInput) window.cls += entry.value;
    }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver(
      (l) => (window.lcp = l.getEntries().at(-1).startTime),
    ).observe({ type: "largest-contentful-paint", buffered: true });
  });
  await page.goto("/");
  await page.waitForTimeout(2900);
  const snap = async (name) => {
    await page.screenshot({ path: "qa-output/" + name + ".jpg", quality: 88 });
  };
  await snap("home");
  console.log(
    "metrics",
    await page.evaluate(() => [
      window.lcp,
      window.cls,
      performance
        .getEntriesByType("resource")
        .reduce((n, r) => n + r.transferSize, 0),
    ]),
  );
  const audit = async () =>
    console.log(
      "axe",
      JSON.stringify(
        (
          await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
            .analyze()
        ).violations.map((v) => [
          v.id,
          v.nodes.slice(0, 4).map((n) => n.target),
        ]),
      ),
    );
  await audit();
  for (const [width, height] of [
    [320, 640],
    [375, 812],
    [390, 844],
    [430, 932],
    [768, 1024],
    [1024, 768],
    [1440, 900],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(620);
    console.log(
      width,
      await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - innerWidth,
        bottom: Math.round(
          document.querySelector(".heroFoot").getBoundingClientRect().top -
            document.querySelector(".actions").getBoundingClientRect().bottom,
        ),
      })),
    );
    await snap(width);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const selector of [".portals", ".dual", ".atelier", ".unwrap"]) {
    await page
      .locator(selector)
      .evaluate((e) =>
        window.scrollTo(
          0,
          e.getBoundingClientRect().top +
            scrollY +
            (e.offsetHeight - innerHeight) / 2,
        ),
      );
    await page.waitForTimeout(selector === ".atelier" ? 3400 : 1000);
    await snap(selector.slice(1));
  }
  for (const path of ["/jewellery", "/products/aurelia"]) {
    await page.goto(path);
    await page.waitForTimeout(700);
    await snap(path.split("/").at(-1));
    await audit();
  }
} finally {
  await browser.close();
}
