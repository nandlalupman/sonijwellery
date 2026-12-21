# BELZARELLE

Next.js App Router boutique with a local, illustrative catalogue. No keys are required to explore it.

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
npm run start -- -p 3100
```

With that server running and Chrome installed, use another terminal for the browser checks. Set BASE_URL to change the test origin.

```sh
npm run qa
node tests/screens.mjs
node tests/interactions.mjs
```

Screenshots are written to qa-output. See [test notes](docs/qa.md), [reference research](docs/research.md) and [campaign assets and prompts](docs/imagery.md).

## Implementation

- The route map in `lib/content.ts` supplies metadata, static paths, journal entries and provisional service copy. `app/[...slug]/page.tsx` selects the appropriate page template. Unknown routes use the custom 404.
- Edit the collection and product records in `lib/catalogue.ts`. The initial designs, sizes, prices in EUR and category selections are samples. The optional provenance fields are for documented records only.
- `components/Shell.tsx` owns Lenis, the header and modal navigation. `Hero.tsx` and `Experience.tsx` handle the session intro, layered campaign, orbit, archive, editorial choreography and hinged CSS presentation box. `Studio.tsx` renders the original demonstration model and simulates gemstone reflections. The studio loads near the viewport and suspends offscreen. It uses no external HDRI, model or configurator services.
- `components/Shop.tsx` and `lib/store.ts` handle the commerce UI and browser-local choices. Only saved product IDs and bag lines persist. The checkout form uses native validation and has no payment or order submission endpoint.
- Fonts are served locally through Fontsource. Brand colours and spacing live in `app/globals.css`. Replace the transparent wordmark and monogram in `public/images` with approved master exports matching their aspect ratios. The existing files preserve the shapes extracted from the supplied raster. Gallery close-ups reuse concept images. Replace these with separate approved photographs before launch.

## Deployment

Use a Next.js hosting environment with a Node runtime, such as a Node web service with build command `npm ci && npm run build` and start command `npm start`. For a managed Next.js host, import this directory, use its Next.js preset and supply environment values before the build. Keep demos private until the assets, catalogue and store policies are approved. A static-only host will not run the newsletter route.

Copy `.env.example` to `.env.local` for local overrides. Set NEXT_PUBLIC_SITE_URL to the canonical origin without a trailing slash and rebuild. Set NEXT_PUBLIC_CONTACT_EMAIL and NEXT_PUBLIC_INSTAGRAM only after verifying ownership. Newsletter requests return unavailable when NEWSLETTER_ENDPOINT is unset. To connect it, use a server-side subscription endpoint accepting JSON with an email field and returning a 2xx on acceptance. Add provider authentication, consent, abuse protection and double opt-in as appropriate before enabling it. Replace the provisional content in `lib/content.ts` with approved policies.

## Connecting commerce

1. Implement a server-side catalogue loader for Shopify Storefront or another backend. Map provider product and variant IDs, collection handles, availability, images, currency and money amounts to the local view model. Use a build-time snapshot or pass server data to client components. Keep backend secrets on the server.
2. Replace the local adapter, numeric image lookups and curated sample ID lists with this data. Use stable variant IDs for persisted bag lines, migrate the storage key and revalidate discontinued items. Add Product JSON-LD only for verified live records. The preview emits breadcrumbs only.
3. Create and update the provider cart on the server, recalculate availability, discounts, shipping, taxes and totals there, and handle stale variants. Never trust client prices or the demo subtotal.
4. Replace the preview checkout with a redirect to the provider’s hosted checkout. Keep payment fields off this application. Confirm orders only from verified backend state. Test cancellations, failed payments, refunds and webhook handling in the provider sandbox.
5. Update the demo labels only after verifying inventory, media, claims, checkout and policies. Re-run the browser suite against a test store with fixture data, then check the deployed origin and its sitemap.

