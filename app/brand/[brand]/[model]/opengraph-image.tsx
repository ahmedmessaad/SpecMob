// app/brand/[brand]/[model]/opengraph-image.tsx
import { ImageResponse } from 'next/og'
import known from '@/lib/known-slugs.json'
import { isDuplicateBrandPath } from '@/lib/dupes'
import { api, APIError } from '@/lib/api'
import {
  OG_SIZE, COLORS, TIER_COLORS, TIER_LABELS,
  loadOgFonts, toPositive, stripBrand,
  fetchImageDataUri, homepageOgFallback, Wordmark,
} from '@/lib/og/shared'
import { PhoneOg, PHONE_CARD_IMAGE_BOX } from '@/lib/og/PhoneOg'


export const size = OG_SIZE

export const contentType = 'image/png'

// Every real phone's card is rendered at build and cached as a static file. Any phone not in the
// list is stopped by middleware.ts before it reaches this route. If the build could not reach the
// API (list is null), cards render on first request and are cached from then on. Node runtime,
// because prerendering needs it.
const KNOWN = known as unknown as { phones: string[] | null; categories: string[] | null }

export function generateStaticParams() {
  return (KNOWN.phones ?? [])
    .filter(path => !isDuplicateBrandPath(`/brand/${path}`))
    .map(path => {
      const [brand, model] = path.split('/')
      return { brand, model }
    })
}

export const alt = 'Phone specs and price on Specmob'

// Social crawlers give up after a few seconds, so don't wait for the API's
// default 45s timeout (+ cold-start retry) when rendering a card.
// During `next build` the API is hit by many cards at once. Allow a cold start, and retry the
// rate limit (429) and server errors below instead of baking a fallback card into the build.
const PHONE_FETCH_TIMEOUT_MS = process.env.NEXT_PHASE === 'phase-production-build' ? 30_000 : 6_000
const PHONE_FETCH_ATTEMPTS = 4

/** Fields this card reads. Numerics can arrive as numbers or "799.00" strings. */
type OgPhone = {
  brand: string
  name: string
  main_image_url?: string | null
  price_usd?: number | string | null
  price_from_usd?: number | string | null
  overall_score?: number | string | null
  tier?: string | null
  release_year?: number | string | null
}

/**
 * Load the phone with a short timeout. 404 -> null (renders the plain
 * wordmark card). Any other failure throws, so the caller falls back to the
 * homepage image instead of caching a broken card.
 */
async function loadPhone(brand: string, model: string): Promise<OgPhone | null> {
  for (let attempt = 1; ; attempt++) {
    try {
      const phone = await api.phones.bySlug(
        brand,
        model,
        undefined,
        AbortSignal.timeout(PHONE_FETCH_TIMEOUT_MS)
      )
      return phone as unknown as OgPhone
    } catch (err) {
      if (err instanceof APIError && err.isNotFound) return null
      const retryable = err instanceof APIError && (err.isRateLimit || err.isServerError)
      if (!retryable || attempt >= PHONE_FETCH_ATTEMPTS) throw err
      await new Promise(resolve => setTimeout(resolve, 2_000 * attempt))
    }
  }
}

export default async function Image({
  params,
}: {
  params: Promise<{ brand: string; model: string }>
}) {
  const { brand, model } = await params

  try {
    const [phone, fonts] = await Promise.all([loadPhone(brand, model), loadOgFonts()])

    /* Phone wasn't found: just the wordmark on the paper background. */
    if (!phone) {
      return new ImageResponse(
        (
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: COLORS.bg,
            }}
          >
            <Wordmark size={96} />
          </div>
        ),
        { ...size, fonts }
      )
    }

    const image = await fetchImageDataUri(
      phone.main_image_url,
      Math.min(1200, Math.round(PHONE_CARD_IMAGE_BOX.height * 1.6))
    )

    // Live "from" price (cheapest offer) wins over the catalog price.
    const fromPrice = toPositive(phone.price_from_usd)
    const price = fromPrice ?? toPositive(phone.price_usd)

    const score = toPositive(phone.overall_score)

    return new ImageResponse(
      (
        <PhoneOg
          brand={phone.brand}
          model={stripBrand(phone.name, phone.brand)}
          tierText={phone.tier ? TIER_LABELS[phone.tier] ?? '' : ''}
          tierColor={phone.tier ? TIER_COLORS[phone.tier] ?? COLORS.inkMuted : COLORS.inkMuted}
          year={toPositive(phone.release_year)}
          priceLabel={fromPrice ? 'From' : 'Price'}
          priceText={price != null ? `$${Math.round(price).toLocaleString('en-US')}` : ''}
          scoreText={score != null ? score.toFixed(1) : ''}
          image={image}
        />
      ),
      { ...size, fonts }
    )
  } catch (err) {
    console.error('OG image failed for model route:', err)

    return homepageOgFallback()
  }
}
