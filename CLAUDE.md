# Specmob frontend changes

Type-check: `npx tsc --noEmit` passes with zero errors. A full `next build` was not run (the sandbox cannot reach Google Fonts or your API).

## Environment variables
- NEXT_PUBLIC_API_URL (existing)
- NEXT_PUBLIC_SITE_URL (production must be https://www.specmob.com , sitemaps and OG URLs derive from it)
- NEXT_PUBLIC_CONTACT_EMAIL (contact@specmob and it formawrd to the owner gmail)
- NEXT_PUBLIC_ADS_ENABLED (ads render only when true; placeholders otherwise)
- INTERNAL_API_KEY (server only; sent as X-Internal-Key on server-side fetches)

## Foundation
- lib/types.ts, lib/api.ts rewritten for the v2 API (display_name, path fields, flat scores, analysis, variants, offers)
- lib/seo.ts (metadata helper), lib/structuredData.ts (BreadcrumbList, ItemList url-only, Product with AggregateOffer from real offers only, WebSite, Organization with sameAs and contactPoint), lib/phone.ts, lib/events.ts
- Sitemaps: app/sitemap.xml/route.ts is an index. app/sitemaps/[name]/route.ts serves guides, brands, compares and phones-N. sitemap-main (lib/sitemap-main.ts) is the curated list. API lastmod and images, indexable pages only
- robots.ts, middleware.ts (308 redirects), next.config.ts (type errors no longer ignored)

## Pages
- Phone page: anchor sections, review from phone_analysis, full specs in HTML, Compare with, similar, price history, next steps. The "Our Tests" block is hidden because it duplicated third-party lab data
- Compare page and landing: pair endpoint, canonical redirect, indexable flag, most compared, matchups. Pair pages have an h1 and a meta description with each phone's Smart Score
- /best hub, /best/{slug}, /methodology
- Guides: /guide and /guide/{slug}, 15 articles in lib/guides/articles, Article and BreadcrumbList schema, listed in sitemaps/guides.xml
- Brand page (server-rendered pagination) and /brands
- /search (noindex), 404 page
- Trade-in: variant price, prefill ?phone=, estimate explanation, API next steps, hero restyled to the design system
- Pick: zero priorities allowed, no match percentage, PickGuide (FAQ and FAQPage schema) under the wizard
- Home: hero (H1 in PriceDial, server-rendered default pick, optional priorities), top rated by tier, compare starter, best tiles, new releases, brands, how we rank, trade-in banner

## Design system
- One black everywhere: #121212, alpha form rgba(18,18,18,x), hover #2C2C2C. Use tokens from lib/tokens.ts, never raw hex
- Hero heights: home and pick 90% of the viewport, static pages, 404 and error 80%
- public/specmob-logo.png is a raster and still needs re-exporting in #121212

## Open items
- Compare page: "People also compare" and "stronger alternative" sections
- Compare table: rows compare unlike benchmarks and pick winners by megapixels or screen size. Pending owner decision to hide rows whose sources differ
- Brand logos are still hotlinked (self-host them in /public/brands). Two home-page images still load from GSMArena servers and need migrating to own storage
- Age-based depreciation in trade-in (needs the owner's percentages)
- Category page: "Coming soon" row, and "Updated" shows the render month
- Amazon links: amazon.in links carry the US tag (specmob-20). Stale offer prices and Product markup that says InStock without a check
- Home page says "1,750 phones" while the database has 1,947
- OG: per-URL cards for phones, compare pairs and categories (opengraph-image routes, Node runtime). Phones and categories are rendered at build from lib/known-slugs.json; the top 30 pairs too, the rest on first request. All cached for a year. Bump OG_VERSION in lib/seo.ts when the design changes. Static defaults: og-image.png, og-home.png, og-compare.png
- Mobile LCP about 5 s on phone and compare pages: image priority, explicit width and height, smaller transform width, lazy-load recharts
- Consent banner (CMP) missing, required before serving ads to EEA, UK and Swiss visitors
- Hardcoded contact email fallback in app/error.tsx instead of CONTACT_EMAIL

## Hosting (Vercel Hobby, 4 Fluid CPU-hours per month)
- Unknown phone, brand, category, compare and sitemap URLs are answered 404 in middleware.ts. The lists come from lib/known-slugs.json, which scripts/build-known-slugs.mjs writes from the API in `prebuild`.
- New phones and brands appear after the next deploy. Trigger a deploy (Vercel Deploy Hook) after the database changes.
- Do not add pages that read searchParams or render per request. Do not add per-page OG routes. Use static cards in /public.
- Compare is limited to 3 phones (MAX_COMPARE in lib/config.ts and MAX_COMPARE_PHONES in middleware.ts).
