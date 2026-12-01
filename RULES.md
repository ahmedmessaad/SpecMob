# Specmob rules

Read this before changing pricing, ranking, the home dial, compare, SEO, ads or affiliate links.
Do not change these behaviors without the owner's explicit approval.
If a task conflicts with a rule, stop and ask.

## 1. Product principles
- The home dial is the core product. The phone database is evidence behind it.
- Compare supports up to 4 phones with a verdict. Competitors stop at 2.
- No sponsored picks. Rankings are computed from each phone's listed specs and its stored scores. Affiliate links and ads never change a ranking.
- USD is the default currency everywhere.
- The API runs on a free host: fewer calls are better. Never refetch data
  already present in a payload. Region-dependent ordering is done in the browser.

## 2. Price source
- Single source of truth: the phone_prices DB view. No other code computes a
  phone price. Cards, search, matches, pick, compare and the dial all read it.
- Phone with variants: price = lowest variant price, with or without a retailer
  link. A variant means the price was checked, so it is trusted.
- Phone with no variants: price = phones.price_usd.
- price_history only feeds the chart. It never changes a price.

## 3. Price display
- Headline price is always USD: the lowest price of the selected variant.
- No link: show USD only.
- Local currency appears only when viewer region == offer region exactly
  (DE viewer on Amazon.de shows EUR).
- A viewer from another euro-zone country (FR on Amazon.de) gets the link but
  sees USD.
- Global retailers (amazon.com) always show USD, for every viewer.
- Never switch currency by zone, language or scope. Exact region match only.
- The regional price is shown on the primary buy button, not the headline.

## 4. Offers
- Show every linked offer of the selected variant, including several offers for
  the same variant. Region never hides an offer.
- Primary (default) offer = viewer's exact region, then same zone, then global,
  then europe, then china_version, then others. Remaining offers go in the
  dropdown (AlternateOfferPicker).
- Ordering lives in app/core/market.py (_offer_priority) and lib/offers.ts.
  Keep both identical.
- The detail payload carries all offers once. The browser sorts them by region.
  Do not add a client refetch of offers.
- A buy button needs a linked, available, non-placeholder, retailer-sourced
  offer (isRealOffer).
- Placeholder offers are search links: only used as the "Find on" fallback,
  never as the buy button.
- SEO AggregateOffer uses retailer-sourced offers only. Do not widen it.
- Affiliate tags must match the retailer region. Never attach one region's tag
  to another region's link.

## 5. Home dial
- Dial value V is a ceiling. Range = [0.90 V, 1.05 V]. The 5% tolerance exists
  because prices differ by region. At 2000+ there is no ceiling.
- Constants live only in app/services/recommend_service.py
  (BUDGET_FLOOR_RATIO, BUDGET_CEILING_RATIO). The client never pads a range.
- Ranking: overall_score (or the priority blend) plus a price-position bonus,
  minus a penalty for phones above V.
- Priorities are optional, max 3.
- If nothing matches, widen the floor to 0.85 V once (BUDGET_WIDEN_FLOOR_RATIO).
  Never lower. The ceiling never moves.
- Phones above V are flagged (over_budget) and explained in the UI.
- Home calls recommend with limit=1 only. The top 5 live on /pick.
- Slider scale is piecewise (lib/priceTiers.ts). Do not make it linear. It moves
  in $1 steps and the shown number animates (BudgetDial.tsx).
- Last budget and priorities are stored in localStorage (disclosed in /privacy).

## 6. Scores
- overall_score is tier-relative and not comparable across tiers. Never rank
  across a wide price range by score alone.

## 7. Compare
- Up to 4 phones. Popularity is ranked by whole sets (compare_set_stats),
  not by pairs split from sets. Fallback order: sets, pairs, curated, same-tier.
- Winner: highest overall_score, tie goes to the lower price, then the lower id.
  Independent of the order phones were added. Phones without a score cannot win.
  Backend (compare_service.compare_winner) and frontend (pickWinnerId) must stay
  identical.
- Canonical URL is the sorted full slugs joined by -vs-.
- Only curated pairs (top 3 of each category) or popular pairs (10 or more
  unique sessions in 30 days) are indexable. Everything else is noindex.

## 8. SEO
- One h1 per page, server-rendered. The home h1 lives in PriceDial. Compare pair
  pages use "A vs B".
- A page is indexable only with enough real phones (indexable flags: category 5,
  brand 3). Phones that fail the quality gate are noindex.
- Canonicals derive from NEXT_PUBLIC_SITE_URL.
- /sitemap.xml is an index: sitemap-main (curated, max 100), sitemaps/guides,
  brands, compares, phones-N. Only /sitemap.xml is submitted. Never add noindex
  phones or non-curated compare pairs to any sitemap.
- Scores and verdicts are the unique content. Do not remove them.
- Do not show third-party lab data or hotlink third-party images. Use own
  storage for every image.

## 9. Ads and affiliate
- Affiliate links are the primary income. Ads are temporary, one network at a
  time, behind AdSlot and AdCard, switched by a single config value.
- Ads render only when NEXT_PUBLIC_ADS_ENABLED is true. Never on /support.
- No ads to EEA, UK or Swiss visitors until a certified consent banner exists.
- Do not add a second ad network on the same slot, and do not mix networks that
  require exclusivity.

## 10. Code map
- Price view: phone_prices (DB). Offers and variants: app/services/phone_repo.py
- Region rules: app/core/market.py, lib/offers.ts
- Currency: app/core/currency.py, lib/price.ts
- Dial: app/components/home/PriceDial.tsx, lib/priceTiers.ts
- Recommend: app/services/recommend_service.py, app/routes/phones.py
- Phone page: app/components/phone-detail/PhoneDetailClient.tsx
- Compare winner: app/services/compare_service.py, lib/compare
- Sitemaps: app/sitemap.xml/route.ts, app/sitemaps/[name]/route.ts, lib/sitemap-main.ts, lib/sitemap-guides.ts
- Guides: lib/guides, app/guide

## 11. Style
- No emojis. Comments only where necessary. Senior-level code, no beginner patterns.
- Use tokens from lib/tokens.ts. One black: #121212.
