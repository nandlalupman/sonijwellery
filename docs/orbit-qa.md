# Golden Orbit browser report

## Check against the 19-part brief

| Brief sections | Result and evidence |
| --- | --- |
| 1–2. Audit and research | Compared the local and deployed builds, checked history and created a restore tag. The [source review](golden-orbit.md) records reuse, licensing and premium access limits. |
| 3. Objects of Desire | Seven pieces, 0.84 measured desktop ratio, reachable final card, native touch swipe, arrows, keyboard, skip and catalogue link. See the measurements below. |
| 4. Golden Orbit | Both shop and portrait modes work. Drag, touch, pause, speed, focus, direct product entry and Back were exercised. |
| 5. Hero | Retained the original silk and typography, with layered motion, masked slides and a visible mobile CTA. The phone opens directly on the hero. |
| 6–7. Editorial and assets | All 17 images opened in the viewer. The [manifest](../lib/photographs.json) leaves unmatched IDs empty. The supplied set does not document other jewellery categories, materials or prices. |
| 8. Collection experiences | Checked the gift case, bridal styling and hotspots, antique cases, heritage, everyday, gold, silver and statement routes. The real ring photos appear as separate styling studies. |
| 9–12. Navigation, device modes and timing | Checked product and portal navigation, history, resizing, reverse movement and reduced motion. Desktop and touch share catalogue data. The main motion values live in [motion.ts](../lib/motion.ts). |
| 13. Shopping interactions | Menu previews, search, filter changes, variants, quick view, wishlist and bag exercised. Sample prices are fixed per item. A size change does not create a price change. |
| 14. Atelier | Verified the real-time demonstration, touch opt-in, context-unavailable fallback and retry. A shader warning remains on the test GPU. |
| 15–16. Performance and branding | Original brand artwork and packaging retained. Throttled mobile frame rate and LCP remain below target. |
| 17–19. Priorities, QA and delivery | The existing store was enhanced in place. Build, lint and type checks passed. Production release remains separate. Checkout still validates a demo form and does not submit orders. |

Run `node tests/brief.mjs` for the final additional checks. The crawl returned 117 pages and 99 unique local media paths, with no failures. At 390 px and 1440 px, the checks also exercised the homepage gift action, selection and second click on the orbit, return to the selected piece, chapter and fullscreen navigation, WebGL disabled and retry, keyboard skip and the full catalogue link. The skip destination was within one CSS pixel of the top at both widths. A separate repeat of the price contrast audit found full text opacity in both samples. The homepage, catalogue and product axe scans were clean after removing competing price opacity effects.

## Reproduction

Tests ran on the local Next.js production server with Google Chrome in headless mode on Windows. The original deployed homepage was checked read-only before changes. The updated site was tested locally. A branch push does not establish that the production origin changed.

Run `npm run build`, then `npm start -- -H 127.0.0.1 -p 3102`. Set `BASE_URL` to `http://127.0.0.1:3102` for the existing tests. Browser scripts use the installed Chrome channel. The recordings are sequences of actual Chrome screencast frames. Their playback timing is illustrative. Frame rates come from a separate browser measurement.

## Objects of Desire

The original 19-piece gallery moved **4.74 horizontal pixels per vertical pixel** at 1440 × 936. The measured rate is **0.84** on all four enhanced desktop layouts, an 82% reduction. Seven cards link to the original shop and the final link opens the whole catalogue.

| Viewport width        | Input        |       Travel | Sticky span including end hold | Measured ratio | Last edge error |
| --------------------- | ------------ | -----------: | -----------------------------: | -------------: | --------------: |
| 360 / 390 / 430 / 768 | Touch        | Native swipe |                           None |              — |            Snap |
| 1024                  | Fine pointer |     1,265 px |                       1,617 px |          0.840 |         0.58 px |
| 1280                  | Fine pointer |     1,582 px |                       2,022 px |          0.840 |         0.05 px |
| 1440                  | Fine pointer |     1,780 px |                       2,275 px |          0.840 |         0.20 px |
| 1920                  | Fine pointer |     2,373 px |                       3,033 px |          0.840 |         0.03 px |

The wheel checks used a 110 px delta, a 530 px delta, seven closely spaced 7 px deltas and a −280 px reverse. The final card was measured 12 px before the end of the sticky interval. The small-delta test simulates trackpad input. Physical trackpads, phones and Safari were not tested.

## Interaction coverage

- [Motion suite](../tests/motion.mjs) covers desktop and touch rotation, ambient motion and pause, speed control, portrait viewing, keyboard navigation, native swipe, resize, product navigation, back restoration, touch 3D activation, overflow, errors and the measurements above.
- [Rendering checks](../tests/rendering.mjs) include orbit dragging, keyboard rail control, 4× CPU throttling, reduced motion at tablet width, and decoding 17 unique photographs in the viewer. Both sizes of all 17 returned successfully.
- Existing suites cover 117 page URLs, menus, search, filtering, saved lists, comparison, size validation, bag and checkout, gift finder, personalisation, wedding builder, shoppable looks, magnifier, metals and the unsupported WebGL poster. The original catalogue remains illustrative. No real payments or shipping were tested.
- The regression run caught a missed touch click following a lookbook swipe and the rail resetting when later images loaded. Both were reproduced and corrected. The selected axe scans for the homepage, listing and product page returned no flagged rules after the fixes. Manual assistive technology testing is still needed.
- Inspected [desktop recording](previews/orbit-1440.webp), [touch recording](previews/orbit-390.webp), [desktop portraits](previews/photos-1440.jpg) and [mobile portraits](previews/photos-390.jpg). Source recordings, screenshots and audit JSON are also generated in the ignored `qa-output` folder.

## Performance

| Mobile Lighthouse simulation | Phase 2 report | Golden Orbit final build |
| ---------------------------- | -------------: | -----------------------: |
| Performance                  |             80 |                       82 |
| Accessibility                |            100 |                      100 |
| SEO                          |            100 |                      100 |
| First contentful paint       |          1.5 s |                    1.5 s |
| Largest contentful paint     |          4.6 s |                    4.3 s |
| Speed index                  |          3.7 s |                    2.4 s |
| Total blocking time          |         170 ms |                   180 ms |
| Cumulative layout shift      |              0 |                        0 |

These are individual local samples with Lighthouse mobile simulation. Timing varies with machine load. Early development builds scored 62–66. The initial audit transferred 1,589 KiB. Generating category thumbnails, delaying the remaining orbit images until approach and removing the mobile cover brought the final transfer to 1,051 KiB. React Suspense boundaries separate the chapters. The compact gift, portrait, orbit entry, packaging and footer timelines now initialize near their sections. The mobile hero is visible immediately. The desktop intro remains skippable.

The final isolated 2.3-second orbit sample measured 128 browser animation callbacks per second on the 1440 px desktop. The 390 px emulation with fourfold CPU slowdown averaged 36 callbacks per second across three piece changes, with 31 intervals longer than 33.5 ms. These are browser frame intervals, not a measure of physical display output. The throttled mobile run fell short of 60 fps. A 4.3 s mobile LCP also leaves room to improve. Actual mobile hardware, a production CDN, field INP and sustainable on-device frame rates remain unverified.

Chrome on Windows logged a shader precision warning in the Three.js environment. The ring rendered and responded to drag, touch, zoom, reset and material controls. The unsupported browser check retained the poster. No real product model was supplied. The rendered ring is the existing demonstration mesh.

ESLint, standalone TypeScript and the Next.js production build completed successfully. The [implementation notes](golden-orbit.md) include the comparison, source assets and licence inventory.
