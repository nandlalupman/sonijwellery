# BELZARELLE

Next.js App Router boutique with a local, illustrative catalogue. No keys are required to explore it.

![BELZARELLE campaign homepage](docs/previews/home.jpg)

## Flagship and Virtual Mirror

See the [implementation, asset manifest and test notes](docs/flagship.md). Open `/virtual-try-on` for camera, photo or model preview. Use `npm run dev` or `npm run build` to prepare local MediaPipe runtime files.

## The Golden Orbit

See the [implementation and licence notes](docs/golden-orbit.md), [browser report](docs/orbit-qa.md) and [editable photography manifest](lib/photographs.json). The interactive gallery appears on the homepage and at `/collections`. Choose **Ring portraits** for the supplied images or **Shop pieces** for catalogue links. The complete photo study is on `/type/rings`.

[Desktop recording](docs/previews/orbit-1440.webp) · [Touch recording](docs/previews/orbit-390.webp) · [Desktop portraits](docs/previews/photos-1440.jpg) · [Touch portraits](docs/previews/photos-390.jpg)

To reproduce the new checks with Google Chrome installed, start the production build on port 3102 and run `node tests/motion.mjs` and `node tests/rendering.mjs`. Both accept a different origin in `BASE_URL`. The first script also accepts individual widths, for example `node tests/motion.mjs 390 1440`.

[Collection gallery](docs/previews/gallery.jpg) · [Gifting](docs/previews/gifting.jpg) · [Wedding atelier](docs/previews/wedding.jpg) · [Mobile lookbook](docs/previews/lookbook.jpg)

## Phase 2

The home gallery connects eight destinations. Go directly to `/gifting`, `/wedding`, `/antique`, `/traditional`, `/everyday`, `/gold`, `/silver` or `/statement`. The eight shoppable editorials are at `/lookbook`. The directory at `/collections` includes all enabled styles, types, occasions and finish studies as well as the original orbit. Other collections and every original product link remain available.

The illustrative catalogue contains 22 designs. `lib/discovery.ts` defines the enabled routes and item IDs for each. Colours and effects describe the visuals only. Personal engraving, birthstones, consultations, limited editions and verified metal or antique filters remain unavailable without supporting records. Most Loved is an editorial edit. The gallery matches visually related concepts, with approximate styling previews for compatible pieces. Sizing and inventory are illustrative.

The gift studio supports one to three different designs in a demo arrangement. Wrapping adds a sample €8 per piece. A shared group ID connects those bag lines. The box style, ribbon, message and receipt preference are retained with each piece. The browser also stores up to eight recent IDs, three compared pieces and wishlist collection names. Use fictional details only. Empty the bag and clear site data to remove the local preview state.

Read the [Phase 2 checks](docs/phase-2-qa.md), [research notes](docs/phase-2-research.md) and [campaign manifest and ImageGen prompts](docs/phase-2-assets.md). The original Phase 1 report below is retained as a baseline.

## Run locally

Use Node 22.19 or newer in the Node 22 line and npm. From the project directory run

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For a production preview run

```sh
npm run build
npm run typecheck
npm run lint
npm run start -- -p 3100
```

With that server running and Chrome installed, use another terminal for the browser checks. Set BASE_URL to change the test origin.

```sh
npm run qa
node tests/screens.mjs
node tests/interactions.mjs
node tests/fallbacks.mjs
node tests/shop-spec.mjs
node tests/gifting.mjs
node tests/occasions.mjs
node tests/salons.mjs
```

Screenshots are written to qa-output. See [test notes](docs/qa.md), [reference research](docs/research.md) and [campaign assets and prompts](docs/imagery.md).

## Implementation

- The route map in `lib/content.ts` supplies metadata, static paths, journal entries and provisional service copy. `app/[...slug]/page.tsx` selects the appropriate page template. Unknown routes use the custom 404.
- Edit the collection and product records in `lib/catalogue.ts`. The initial designs, sizes, prices in EUR and category selections are samples. The optional provenance fields are for documented records only.
- `components/Shell.tsx` owns Lenis, the header and modal navigation. `Hero.tsx`, `Galleries.tsx`, `StoriesInMotion.tsx` and `Experience.tsx` handle the session intro, layered campaign, orbit, archive, editorial choreography and hinged CSS presentation box. `Studio.tsx` renders the original demonstration model and simulates gemstone reflections. The studio loads near the viewport and suspends offscreen. It uses no external HDRI, model or configurator services.
- `components/Shop.tsx` and `lib/store.ts` handle the commerce UI and browser-local choices. The checkout form uses native validation and has no payment or order submission endpoint.
- `components/Destination.tsx` selects a campaign, with `GiftCeremony.tsx`, `Gifting.tsx`, `Occasions.tsx`, `Exhibition.tsx` and `SurfaceGL.ts` providing the interactive chapters. `lib/motion.ts` contains shared timing and easing. Motion handles component state transitions while GSAP manages the coordinated scroll sequences.
- Fonts are served locally through Fontsource. Brand colours and spacing live in `app/globals.css`. Replace the transparent wordmark and monogram in `public/images` with approved master exports matching their aspect ratios. The existing files preserve the shapes extracted from the supplied raster. Gallery close-ups reuse concept images. Replace these with separate approved photographs before launch.

## Deployment

Use a Next.js hosting environment with a Node runtime, such as a Node web service with build command `npm ci && npm run build` and start command `npm start`. For a managed Next.js host, import this directory, use its Next.js preset and supply environment values before the build. Keep demos private until the assets, catalogue and store policies are approved. A static-only host will not run the newsletter route.

Copy `.env.example` to `.env.local` for local overrides. Set NEXT_PUBLIC_SITE_URL to the canonical origin without a trailing slash and rebuild. Business details are in `lib/content.ts`. NEXT_PUBLIC_CONTACT_EMAIL overrides the supplied address. Set NEXT_PUBLIC_INSTAGRAM only after verifying ownership. Newsletter requests return unavailable when NEWSLETTER_ENDPOINT is unset. To connect it, use a server-side subscription endpoint accepting JSON with an email field and returning a 2xx on acceptance. Add provider authentication, consent, abuse protection and double opt-in as appropriate before enabling it. Replace the provisional content in `lib/content.ts` with approved policies.

## Connecting commerce

1. Implement a server-side catalogue loader for Shopify Storefront or another backend. Map provider product and variant IDs, collection handles, availability, images, currency and money amounts to the local view model. Use a build-time snapshot or pass server data to client components. Keep backend secrets on the server.
2. Replace the local adapter, numeric image lookups and curated sample ID lists with this data. Use stable variant IDs for persisted bag lines, migrate the storage key and revalidate discontinued items. Add Product JSON-LD only for verified live records. The preview emits breadcrumbs only.
3. Create and update the provider cart on the server, recalculate availability, discounts, shipping, taxes and totals there, and handle stale variants. Never trust client prices or the demo subtotal.
4. Replace the preview checkout with a redirect to the provider’s hosted checkout. Keep payment fields off this application. Confirm orders only from verified backend state. Test cancellations, failed payments, refunds and webhook handling in the provider sandbox.
5. Update the demo labels only after verifying inventory, media, claims, checkout and policies. Re-run the browser suite against a test store with fixture data, then check the deployed origin and its sitemap.

