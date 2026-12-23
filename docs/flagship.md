# BELZARELLE flagship

This release extends the existing App Router store on `codex/golden-orbit`. The homepage and Mirror share the same catalogue, size options, bag, wishlist and product URLs. The order flow still uses sample euro prices and has no payment or fulfilment integration.

## Experience

- Six linked pieces now orbit the featured design directly on the first screen. The main campaign runs on a six-second GSAP clock. Pause sits with the counter. Pointer interaction moves the artwork and silk at different rates. No dimensionally accurate 3D catalogue models were supplied. The separate Three.js atelier remains a demonstration.
- The Jewellery Wheel reuses the orbit from `86b60c8` and the drag, inertia and touch work in `0acb9ed`. Nine categories follow a 40-second ellipse on a desktop with a fine pointer. Touch devices have a swipeable arc. Select a piece anywhere on either orbit to open the category, product or photograph directly. A drag only rotates the display. A separate link list works independently. The eight-piece Golden Orbit and ring photography remain available.
- Objects of Desire measures seven pieces. The travel calculation is the rail width minus the visible clip width, clamped to zero, divided by 0.74 for the active scroll span. An extra 12% of the clip width holds the final piece. The desktop scrub lasts 0.76 seconds. Touch and reduced motion use a native horizontal rail.
- GiftCeremony holds the wrap through 15%, loosens the ribbon through 35%, opens the lid through 60%, reveals the jewel through 80% and lights it over the final fifth. Pausing in view lets the full sequence play without further input. The box surface remains available for keyboard and reduced-motion use. There are no floating open or close prompts. StoriesInMotion owns the separate signature case, stationery and ring macro. Four craftsmanship studies and the overlapping collection pages use sticky positioning on desktops. Small screens get stacked pages and short unpinned box reveals.
- The Lookbook includes eight chapters with linked product thumbnails, hotspots, quick previews and the existing coordinated bag builder. Gold and silver use existing still-life photographs.
- The business contact record is in [content.ts](../lib/content.ts). No WhatsApp use, store address, roles or business hours were assumed.

## Mirror assets and privacy

The entry point is `/virtual-try-on`. A compatible product can supply its slug through `?piece=rubino`. The neutral portrait and hand are generated WebP studies stored in `public/vision`. The two studies only illustrate placement. [fittings.ts](../lib/fittings.ts) is the allowlist for the existing transparent artwork in `public/images`. [placement.ts](../lib/placement.ts) maps finger, wrist, ear and shoulder anchors to frame coordinates. The canvas preserves artwork proportions, separates paired earrings and masks the rear clasp of the choker.

| Group | Catalogue image IDs | Placement |
| --- | --- | --- |
| Earrings | 1, 9, 14, 5, 11 | Face sides |
| Rings | 3, 7 | Selected finger |
| Necklaces | 18, 19 | Shoulders |
| Pendants | 8, 4 | Shoulders |
| Bracelets | 2, 12 | Wrist |
| Bangles | 6, 20 | Wrist |

The [17 original photograph records](../lib/photographs.json) still have no confirmed product IDs. They are used for the editorial ring study and portrait viewer. They have not been assigned to catalogue prices or fittings. The supplied screenshots were used for review only.

Camera access starts on the Live Camera button. Video and chosen files stay in the browser. Changing sources releases the old object URL or stops the stream. Leaving or hiding the page stops the camera. Only the chosen product and shopping state use the existing storefront persistence. No face matching or identity features are enabled. On unsupported devices, manual controls and the built-in models still work. Use HTTPS or localhost for live camera access.

The detector bundle loads after photo or camera selection. The local server supplies [Face Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker/web_js), [Hand Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker/web_js) or [Pose Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker/web_js) on demand. The model bundles are Google's float16 revision 1 [face](https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task), [hand](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task) and [lite pose](https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task) files. The npm predev and prebuild steps copy matching WASM files from the pinned MediaPipe package. Run the npm scripts when preparing a clean checkout.

Placement is an estimate. Use frontal photos with ears or shoulders visible, or the back of an open hand. Hair, sleeves, pose changes, low light and tightly cropped pictures can cause drift. Manual adjustments are always available. The overlay cannot measure size, model physical fit or reproduce full 3D occlusion.

## Design references

The implementation reuses project assets and the installed animation libraries. [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/), [SplitText](https://gsap.com/docs/v3/Plugins/SplitText/) and [Flip](https://gsap.com/docs/v3/Plugins/Flip/) provide scroll choreography, hero masks and preview transitions. [Motion](https://motion.dev/examples) handles interface transitions. Lenis stays on one GSAP ticker.

The editorial treatment draws on Codrops examples for [sticky sections](https://tympanus.net/codrops/2024/01/31/on-scroll-animation-ideas-for-sticky-sections/), [smooth panels](https://tympanus.net/codrops/2022/10/12/smooth-panel-scroll-effect/), [scroll layouts](https://tympanus.net/codrops/2023/07/20/scroll-based-layout-animations/) and [3D rotations](https://tympanus.net/codrops/2026/06/18/exploring-3d-image-rotations-on-scroll/). [React Bits](https://reactbits.dev/components/circular-gallery) and [ThreeUI](https://threeui.com/) were visual references. No paid templates, models or premium source code were copied.

## Verification

Run `npm run lint`, `npm run typecheck` and `npm run build`. Start the preview with `npm run start -- -H 127.0.0.1 -p 3102`. Set `BASE_URL` to the local origin before running the Chrome tests in `tests`.

- `hero-gift.mjs` verifies the orbit inside the hero, gift playback with no clicks on both pages and the scalable [brand lettering](../public/images/belzarelle.svg).
- `flagship.mjs` checks the hero, category wheel, spacing, forward and reverse scenes, and page overflow. `motion.mjs` measures physical CSS pixel travel from wheel inputs and exercises native touch scrolling.
- `mirror.mjs` uses actual local image inference and a simulated browser camera stream. It checks denial, unsupported devices, stream teardown, shopping, contact links and requests leaving the local origin.
- `collections.mjs` checks collection layouts and desktop zoom equivalents through viewport and pixel-ratio changes. `brief.mjs` walks the sitemap, linked routes and local assets.
- `rendering.mjs` samples frame callbacks on the Golden Orbit. It includes a 4× CPU slowdown on the mobile profile. These headless Chrome measurements do not predict frame rate on a particular customer's phone.

Hardware camera behaviour, physical trackpads and real iOS and Android browsers still need an on-device check before launch. The feature branch is separate from production.

### Local production results

The browser checks covered 360, 390, 430, 768, 1024, 1280, 1440 and 1920 CSS pixels. New Arrivals heading gaps measured 24, 24, 24, 24, 25.1, 31.4, 35.3 and 47.0 CSS pixels respectively. The collection audit checked 77 routes for overflow at 360, 768, 1024 and 1440. Equivalent 80%, 100%, 125% and 150% desktop viewports kept the hero controls separate.

At 1440 × 900 the horizontal rail travels 1,780 CSS pixels. Desktop wheel events are scaled by 0.78 before smoothing. Touch scrolling remains native. The gift stayed closed through its settling portion, opened at the end and returned to closed on reverse scroll. The four desktop craftsmanship frames were checked at 0%, 36%, 61% and 96% of the sticky span. The signature case was checked at the same offsets and on return.

The tests detected landmarks for the supplied test inputs in all three detector modes. No external request or non-GET request was observed in the mirror test. The simulated camera track ended on navigation to product details. MediaPipe can print an informational CPU delegate initialization message to stderr. This is separate from application exceptions.
