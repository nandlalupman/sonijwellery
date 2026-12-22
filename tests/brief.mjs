import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const baseURL = process.env.BASE_URL || "http://127.0.0.1:3102";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--disable-webgl"],
});
const errors = [];
try {
  const urls = new Set(["/", "/wishlist", "/checkout", "/bag", "/search"]),
    media = new Set();
  const map = await (await fetch(baseURL + "/sitemap.xml")).text();
  for (const m of map.matchAll(/<loc>(.*?)<\/loc>/g))
    urls.add(new URL(m[1]).pathname);
  for (const path of urls) {
    const r = await fetch(baseURL + path);
    assert.equal(r.status, 200, path);
    const html = await r.text();
    for (const m of html.matchAll(/<a [^>]*href="(\/[^"#?]*)/g)) urls.add(m[1]);
    for (const m of html.matchAll(
      /(?:src|href)="(\/(?:images|thumbs|campaign|portraits)\/[^"]+)"/g,
    ))
      media.add(m[1]);
  }
  for (const dir of ["thumbs", "portraits"])
    for (const file of fs.readdirSync("public/" + dir))
      media.add("/" + dir + "/" + file);
  for (const src of media) {
    let r = await fetch(baseURL + src, { method: "HEAD" });
    if (!r.ok) errors.push([src, r.status]);
  }
  console.log(urls.size, "pages", media.size, "local image paths", errors);
  for (const width of [390, 1440]) {
    const touch = width === 390;
    const p = await b.newPage({
      viewport: { width, height: 880 },
      baseURL,
      hasTouch: touch,
      isMobile: touch,
    });
    p.setDefaultTimeout(8400);
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push([r.url(), r.status()]);
    });
    const cd = await p.context().newCDPSession(p),
      wait = (ms) => p.waitForTimeout(ms);
    const focus = async (s) => {
      await p
        .locator(s)
        .first()
        .evaluate((el) => el.scrollIntoView({ block: "center" }));
      await wait(900);
    };
    const swipe = async (s) => {
      const box = await p.locator(s).first().boundingBox();
      let y = box.y + box.height / 2;
      for (const [type, x] of [
        ["touchStart", 299],
        ...Array.from({ length: 10 }, (_, i) => ["touchMove", 290 - 22 * i]),
        ["touchEnd", 0],
      ]) {
        await cd.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: x ? [{ x, y }] : [],
        });
        await wait(28);
      }
      await wait(670);
    };
    await p.goto("/");
    await p.waitForFunction(
      () => document.querySelector(".orbit")?.dataset.angle,
    );
    await focus(".gzOpen");
    await p.locator(".gzOpen").click();
    await p.locator('.gzOpen[aria-expanded="true"]').waitFor();
    await focus(".orbit");
    if (!touch) await p.getByLabel("Pause orbit").click();
    const selected = p.locator(".orbit .orbitItem").nth(1);
    if (touch) {
      const rect = await selected.boundingBox();
      await p.touchscreen.tap(width - 14, rect.y + rect.height / 2);
    } else await selected.click();
    await wait(950);
    assert.equal(await selected.getAttribute("aria-pressed"), "true");
    await selected.click();
    await p.waitForURL("**/products/fiore");
    await p.locator(".purchase").waitFor();
    await p.goBack();
    await p.locator(".orbit").waitFor();
    await wait(1100);
    console.log(
      width,
      "orbit select and open, back",
      await p.locator(".orbit .orbitCaption h3").innerText(),
    );
    await focus(".portraitGrid button");
    let chapter = await p.locator(".folio h2").innerText();
    if (touch) await swipe(".portraitGrid button");
    else await p.getByLabel("Next chapter").click();
    assert.notEqual(chapter, await p.locator(".folio h2").innerText());
    await p.locator(".portraitGrid button").first().click();
    await p.locator(".portraitViewer").waitFor();
    const src = await p.locator(".portraitViewer img").getAttribute("src");
    if (touch) await swipe(".portraitViewer img");
    else await p.keyboard.press("ArrowRight");
    assert.notEqual(
      src,
      await p.locator(".portraitViewer img").getAttribute("src"),
    );
    await p.keyboard.press("Escape");
    await focus(".atelier");
    if (touch) await p.getByText("Open 3D study").click();
    await p.getByText(/Interactive rendering is unavailable/).waitFor();
    await p.getByText("Retry interactive view").click();
    await p.getByText(/Interactive rendering is unavailable/).waitFor();
    console.log(width, "chapter, viewer, disabled WebGL and retry passed");
    await focus(".archive");
    await p.locator(".archive .skip").focus();
    await p.keyboard.press("Enter");
    await wait(1900);
    const gap = await p
      .locator("#after-objects")
      .evaluate((el) => el.getBoundingClientRect().top);
    console.log(width, "skip gallery offset", gap);
    assert(Math.abs(gap) < 120);
    await focus(".railFoot");
    await p.locator(".railFoot a").click();
    await p.waitForURL("**/jewellery");
    await p.locator(".card").first().waitFor();
    await p.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
