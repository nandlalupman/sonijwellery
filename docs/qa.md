# Boutique QA

The checks use the production Next.js build on Windows, Node 22.19 and installed Chrome in headless mode. Run the commands in the README with a local server. No live provider or physical mobile device was used.

## Coverage

- Build and TypeScript validation succeeded. The site has 38 public page routes plus the custom 404, sitemap, robots file and newsletter handler.
- `tests/boutique.mjs` tests mobile taps with reduced motion, drawer navigation, filtering, sorting, empty results, wishlist persistence, quick view, required size, bag quantity changes and reload, checkout validation, search to product, zoom and removal. It crawls sitemap pages and internal anchors, checks 22 rendered image URLs and confirms an unknown URL returns 404.
- `tests/interactions.mjs` exercises Escape, hero playback, the live canvas, finish selectors, zoom, pointer drag, reset, archive advancement, product-page add to bag and an emulated touch swipe.
- `tests/screens.mjs` records the homepage at widths of 320, 375, 390, 430, 768, 1024, 1440 and 1920 CSS pixels and checks representative desktop shopping pages. It prints overflow, screen positions and axe results for selected WCAG A and AA rule sets. Screenshots include the product, collection, orbit, unboxing and interactive studio.
- `node tests/fallbacks.mjs` checks the image alternative with WebGL disabled and measures 21 additional routes at 320 pixels.
- During development, the browser tests exposed an initial panel reset that wrote empty local storage before hydration. The reset now runs only for an open panel. The headline now has one accessible name on its heading, avoiding invalid labels on SplitText spans.

## Results

All four browser scripts passed on the final build. There was no document-level horizontal overflow in the eight homepage layouts or the 21 narrow-page checks. Chrome reported no application errors in the shopping and interaction flows. Axe reported no violations in its selected rules on the desktop homepage, All Jewellery or Aurelia Ring pages. Those scans do not cover every state.

| Local measurement | Result |
| --- | --- |
| Mobile Lighthouse performance | 79 / 100 |
| Mobile Lighthouse accessibility | 100 / 100 |
| Mobile Lighthouse SEO | 100 / 100 |
| Mobile first contentful paint | 1.4 s |
| Mobile largest contentful paint | 4.5 s |
| Mobile total blocking time | 230 ms |
| Mobile cumulative layout shift | 0 |
| Desktop first-view LCP at 1440 × 900, unthrottled | 1.40 s |
| Desktop first-view CLS | 0.00067 |

The first mobile simulation scored 70 with LCP of 5.6 s. The mobile intro now runs in CSS, the fonts preload locally and the ring and brand images use lighter exports. A repeat during concurrent tests scored 78. The table uses an isolated final run. Mobile performance and LCP remain below the goals. The ring image was the largest paint in the revised version. Further work should profile its rendering delay, stylesheet delivery and JavaScript startup on production hosting.

The Lighthouse JSON is generated in qa-output. To repeat the local mobile simulation, run the following against the preview server.

```sh
npx lighthouse http://127.0.0.1:3100/ --chrome-flags="--headless=new" --only-categories=performance,accessibility,seo --output=json --output-path=./qa-output/lighthouse.json
```

## Scope and limitations

This is local lab evidence. Automated accessibility checks do not establish WCAG conformance. Check physical iOS and Android devices, screen readers, slow connections, production hosting and field Core Web Vitals before release. Interaction to Next Paint and sustained frame rates have not been verified in the field. The Windows WebGL compiler logged a floating-point precision warning in Three.js during environment generation. The test rendered the model and exercised the controls.

Products, prices and imagery are illustrative. The optional documented provenance fields are empty, and no product-offer markup is published. Verified inventory, contact and social channels, fulfilment terms, policies, subscription provider and production checkout remain external dependencies.

