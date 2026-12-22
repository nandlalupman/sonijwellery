# Golden Orbit release notes

The baseline is `da0f13b`. The local restore tag is `restore/pre-golden-orbit-da0f13b`. The initial eight-piece orbit was present on the homepage at `86b60c8` and still used in the collection directory at the baseline. Both routes now share the upgraded component.

## What changed

The local and hosted homepages initially had 19 objects. At 1440 × 936 CSS pixels the rail measured 8,398 px, its visible width was 1,296 px and sticky travel was 1,498 px. A real wheel delta of 100 moved the rail 474.1 px. A further 500 and then −500 returned to the same position.

The seven-piece edit now measures the content and clip widths in the browser. Movement ends at the difference divided by 0.84. There is a short final hold equal to 12% of the clip width. CSS sticky supplies the pin and ScrollTrigger owns the linear transform with 0.68 s scrub. The item at the centre gets a slight enlargement. The arrows, keyboard focus, skip link and full catalogue link offer other ways through the section. Native horizontal scroll snapping takes over on touch, reduced motion and short viewports. Resize, font readiness and image load checks remeasure the layout. Changes in travel invalidate the animation. This avoids resetting the end position when a lazy image finishes loading.

The shared settings in [motion.ts](../lib/motion.ts) select enhanced motion at 1024 px and above with a fine pointer, hover support and motion enabled. The rail also needs 620 px of height. Lenis uses the GSAP ticker. The orbit uses the same clock and disconnects offscreen. Drag rotates the original sine and cosine layout. Touch uses a short arc with snap and no automatic rotation. Only the shop mode routes to individual products.

The existing silk hero keeps the original art and SplitText. The light pass uses the outline of each transparent product. The presentation case adds two folds of fabric and reads the shopper's own gift message. Wedding layers a photographic floral edge under the arch. The antique cases use measured travel and depth. The metal shader moves the reflection without displacing product coordinates. Existing jali, daylight styling, lookbook, inspection and runway components continue to serve their own routes.

The original WebGL preview rendered on the local desktop. The hosted page still showed the loading message at the four-second sample. This does not establish a universal GPU failure. The R3F model uses procedural meshes and a local environment. It has no external model or texture download. The viewer now handles slow startup, context loss, retry, offscreen rendering and sustained slow frames. The swatch controls describe a demonstration. Touch and reduced-motion users can opt in. The poster remains when WebGL 2 cannot start.

## Photography

The [editable manifest](../lib/photographs.json) lists all 17 supplied JPEGs with resolution, title, type, collection, use, focal points and alt text. All are ring studies or styling references. No SKU evidence accompanied the ZIP. Each product ID stays null. The gold, wedding and antique groupings are visual themes. They make no claim about materials, age, price or availability.

- Unmodified files are in [originals](../assets/editorial/originals). Run `node scripts/photographs.mjs` to generate two WebP sizes each under [portraits](../public/portraits). Small files use 480 px width and full files respect the source dimensions. The responsive exports total 2.25 MB for the complete set. Individual views load the selected chapter on demand.
- Five homepage chapters present 15 images. The `/type/rings` route adds the multi-design contact sheet and presentation-box reference. The second case is not a promise of packaging. The wedding page also uses the floral edge of portrait 17. Eight ring details are in the portrait orbit. The full-screen viewer uses the complete aspect ratio. The narrow and wide focal points preserve the same design. No backgrounds were generated or replaced and no cutouts were required.
- Existing product cutouts, category images and the original BELZARELLE packaging remain where a supplied image could identify the wrong item. No new images were supplied for other jewellery types or a verified silver collection. Confirm photo rights and exact product associations before commercial release.

## Reuse and reference review

No new runtime dependencies or premium templates were installed. The versions below come from the checked-out packages.

| Existing component or library                                               | Use                                                                        | Licence                                                     |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------- |
| BELZARELLE Orbit, Archive, Art, GiftCeremony, Occasions, Portals and Studio | Original layout, shop links, bespoke sections, shared artwork and controls | Existing project assets                                     |
| GSAP 3.15.1 with ScrollTrigger, SplitText, CustomEase and Flip              | Timelines, scrub, headline masks and shared image transitions              | [GSAP standard licence](https://gsap.com/standard-license/) |
| Motion 15.0.3                                                               | Spring gestures, panels, wishlist and bag interactions                     | MIT                                                         |
| Lenis 1.3.32                                                                | Desktop smoothing                                                          | MIT                                                         |
| Three.js 0.181.2, React Three Fiber 9.8.2 and Drei 10.7.9                   | Studio, controls and metal surfaces                                        | MIT                                                         |
| Sharp 0.34.5                                                                | Responsive image encoding and QA strips                                    | Apache-2.0                                                  |
| Lucide React 0.559.0                                                        | Controls                                                                   | ISC                                                         |

The public descriptions of [Velara Vortex](https://threeui.com/hero/velara-vortex), [Vow Atelier](https://threeui.com/landing-pages/vow-atelier-landing-page) and [Astral Atlas](https://threeui.com/landing-pages/astral-atlas-landing-page) informed the depth and hierarchy review. [Installation](https://threeui.com/installation) and [MCP](https://threeui.com/mcp) were reviewed. No paid ThreeUI, React Bits Pro or Motion+ entitlement was assumed. The existing shop already has the required rendering and motion libraries.

The review covered [React Bits](https://reactbits.dev/), its [Circular Gallery](https://reactbits.dev/components/circular-gallery), [Circle Gallery Pro](https://pro.reactbits.dev/docs/components/circle-gallery), [Motion examples](https://motion.dev/examples), [Motion tooling](https://motion.dev/docs/ai), [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) and [Lenis](https://lenis.darkroom.engineering/). [Awwwards](https://www.awwwards.com/), [Aceternity](https://ui.aceternity.com/), [Magic UI](https://magicui.design/) and [Hover](https://www.hover.dev/) were design references only.

The four Codrops articles informed layered depth, restrained rotations, a DOM rail and the thumbnail-to-preview transition. The gallery has fixed ends so that normal page scrolling continues.

- [Building a Scroll-Reactive 3D Gallery with Three.js, Velocity, and Mood-Based Backgrounds](https://tympanus.net/codrops/2026/03/09/building-a-scroll-reactive-3d-gallery-with-three-js-velocity-and-mood-based-backgrounds/)
- [Exploring 3D Image Rotations on Scroll](https://tympanus.net/codrops/2026/06/18/exploring-3d-image-rotations-on-scroll/)
- [Creating a Smooth Horizontal Parallax Gallery: From DOM to WebGL](https://tympanus.net/codrops/2026/02/19/creating-a-smooth-horizontal-parallax-gallery-from-dom-to-webgl/)
- [Building an Infinite GSAP Scroll Gallery with Parallax and Flip Transitions](https://tympanus.net/codrops/2026/07/30/building-an-infinite-gsap-scroll-gallery-with-parallax-and-flip-transitions/)
