## Build fix: OG cards no longer fail the deploy
- Phone photos are fetched with `cache: 'force-cache'`. `no-store` made the card routes dynamic, so they could not be prerendered.
- The homepage fallback card is read from `public/og-image.png` on disk. It used to fetch the live site, which failed during the build and stopped the deploy.
- Phone lookups retry on rate limits (429) and server errors, with a longer timeout during `next build`.
- Build concurrency lowered to 3 so the free API is not flooded by one card per phone.

## Per-URL OG cards, and keeping non-pages out of search
- OG cards are back for phones, compare pairs and top categories. Each is prerendered at build (Node runtime), so visitors and crawlers never trigger a render for a real URL. Unknown URLs 404.
- OG cards and any URL with a query string send `X-Robots-Tag: noindex`. Query variants such as /pick?budget=500 still work for people, but are not indexed. Their canonical is the clean path.
- Middleware only serves OG cards for real phones, pairs and categories.

## Hosting and cost fixes (Vercel Hobby CPU limit)
- Unknown phone, brand, category, compare and sitemap URLs now return 404 in middleware, before any server render or API call. The lists come from lib/known-slugs.json, written from the API in `prebuild` (scripts/build-known-slugs.mjs). If the API is unreachable at build time, that check is skipped rather than 404ing real pages.
- Per-page OG image routes removed. Static cards in /public: og-image.png (site default), og-home.png, og-compare.png. Phone, brand and category pages use the default card. lib/og and its unused fonts removed.
- Compare is limited to 3 phones (MAX_COMPARE in lib/config.ts, MAX_COMPARE_PHONES in middleware). Four-phone pairs return 404.
- Sitemaps are cached (revalidate 1h, 24h for the gone list) instead of rendered on every request.
- New phones and brands appear after the next deploy (set a Deploy Hook for database updates).

# Specmob UI changes

Scope: home page and `/pick` page only.

## Home page hero (`app/components/home/PriceDial.tsx`)
- Redesigned the hero to align with the `/pick` page's cleaner, editorial visual direction.
- Added a compact brand/independence overline and a small section eyebrow.
- Replaced the previous headline with “A better phone. Picked for you.”
- Rewrote the supporting copy to explain the budget + priorities flow and the independent ranking approach.
- Improved headline scale, spacing, and responsive treatment while keeping the hero background neutral and consistent.
- Changed “See top 5 picks” to “See top picks”.

## Shared dial field (`app/components/dial/field.ts`)
- Centralized the hero and `/pick` panel on one neutral field color.
- Kept tier colors available for small tier indicators rather than changing large page backgrounds.

## `/pick` page (`app/pick/page.tsx`)
- Kept the page naming and flow centered on “Pick”, “top picks”, and “we pick for you”.
- Uses the shared neutral field color for the sidebar/hero area.
- Preserves the step-based budget and priorities experience and the supporting buying guidance.

## Brand marks
- The supplied project already contains monochrome brand logo styling in `app/components/home/HomeSections.tsx` and the `BrandMark` component: logos display in one color and return to their original colors on hover/focus. These files did not need changes in this update.

## Notes
- Only the files listed in this package were edited for this delivery.
- Build/browser verification has not been run in this environment.

## Audit, hero heights, SEO and black unification

- One black everywhere: `#121212` (was `#0E0E10` in CSS, `#15151F` in `lib/tokens.ts`, SVG logos, OG images and theme color, `#1A1A2E` in banners, `#1d1d1f` in the home and pick guides). Alpha forms `rgba(18,18,18,x)`. Hover is `#2C2C2C`. `public/specmob-logo.png` is a raster and still needs re-exporting.
- Hero heights: home and pick end at 90% of the viewport (height-aware sizing so short laptops and small phones also peek), static pages, 404 and error at 80%. Title blocks are centered instead of pinned to the bottom.
- Static page spacing tightened (hero padding, section rhythm).
- `/pick`: removed the dead `pick.css` (60 unused classes), restored `PickGuide` (FAQ and FAQPage schema) under the page, mapped its palette to tokens.
- Home guides and `UpcomingTabs` moved from the leftover grey and blue palette to tokens, invalid `variant` prop removed (fixes the type error).
- Trade-in hero restyled to the design system (neutral, heavy left-aligned title), no forced height because the tool sits directly below it.
- SEO: About, Privacy, Terms now use `buildMetadata` (full OG, Twitter, canonical, correct `og:url`), `WebPage` schema with `dateModified` for Privacy and Terms, richer Organization schema (sameAs, contactPoint), sitemap now lists fund, contact, privacy, terms, four titles shortened under 60 characters, Apple icon is now a PNG, OG image dimensions corrected, root title uses a colon not an em dash.
- Removed unused files: `components/sm/*`, `components/dial/field.ts`, `components/home/home.css`, `pick/pick.css`.
