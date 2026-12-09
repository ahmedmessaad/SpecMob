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
