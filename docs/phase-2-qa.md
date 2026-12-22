# Phase 2 verification

Local Windows production build with Next.js 16.5.3 and headless Google Chrome. The browser tests use desktop viewports and mobile touch emulation. The browser scripts and commands are listed in the [README](../README.md). The original [Phase 1 report](qa.md) is historical.

## Engineering and browser checks

- ESLint, Next.js production build and standalone TypeScript validation passed.
- The crawler visited 117 page URLs, verified 34 image URLs found in rendered page markup and confirmed the missing-page response returns 404. The public catalogue has 22 demo products.
- Desktop and touch checks exercised the four-column menu, category, price and finish selection, sorting, search suggestions, saved collections, comparison, recently viewed products, size validation, cart persistence, quantity changes and checkout validation.
- Gifting checks exercised scroll and tap opening, a five-answer search, filtered choices, the live message card, packaging, receipt selection, a two-piece gift, sample wrapping totals, cart reload and direct product preselection.
- Occasion checks covered the wedding door and five chapters, size selection in the builder, six looks, a keyboard hotspot, swipe then tap, the complete-look panel, time of day and layering. The multi-tab test focuses the emulated phone before issuing touch input.
- Tested the portal gallery, exhibition controls, magnifier, ring rotation, quick view, gold and silver shader rendering and mobile finish control. Reviewed the eight primary collection previews at desktop and mobile sizes. The homepage had zero horizontal overflow at 320, 375, 390, 430, 768, 1024, 1440 and 1920 CSS pixels. Automated axe scans found no flagged rules in the selected WCAG sets on the homepage, jewellery listing and Aurelia detail page.

## Measurements

| Production homepage | Result |
| --- | --- |
| Lighthouse mobile performance | 80 / 100 |
| Lighthouse accessibility | 100 / 100 |
| Lighthouse SEO | 100 / 100 |
| First contentful paint | 1.5 seconds |
| Largest contentful paint | 4.6 seconds |
| Speed index | 3.7 seconds |
| Total blocking time | 170 ms |
| Cumulative layout shift | 0 |
| Desktop initial LCP in screenshot run, unthrottled | 1.51 seconds |

The isolated Lighthouse mobile simulation missed the performance and LCP targets. No field INP or sustained frame rate is claimed. The results describe a local server with browser emulation. Real-device tests, production CDN behaviour, assistive technology review and field metrics remain unverified. Chrome's Windows WebGL compiler produced a precision warning during the Three.js studio test. The studio rendered and accepted input.

## Launch dependencies

This is a preview. All metal, pearl and jewel effects, product dimensions, packaging, charges and combinations are illustrative. The lookbook matches similar items in the demo catalogue. It does not perform fitting. The project uses a procedural demonstration ring and a CSS and SVG box animation. No real fulfilment, engraving, consultation scheduling, subscription provider, contact address, verified provenance, product reviews, sales rankings or payment backend were supplied. Optional sound remains off. Review approved assets, materials, sizing, policies and integration instructions before launch.
