// app/compare/[phones]/opengraph-image.tsx
import { ImageResponse } from 'next/og'
import { api, getComparePair } from '@/lib/api'
import type { PhoneDetail } from '@/lib/types'
import {
  OG_SIZE, COLORS, TIER_COLORS,
  loadOgFonts, toPositive, stripBrand,
  fetchImageDataUri, homepageOgFallback, Wordmark,
} from '@/lib/og/shared'
import { CompareOg, compareGeometry, type CompareOgPhone } from '@/lib/og/CompareOg'


export const size = OG_SIZE

export const contentType = 'image/png'

export const alt = 'Phone comparison on Specmob'

// The 30 most-compared pairs are rendered at build. Other real pairs render on first request
// (middleware already rejects unknown phones and more than three phones), then stay cached.
export async function generateStaticParams() {
  try {
    const landing = await api.discover.compareLanding()
    return landing.most_compared
      .slice(0, 30)
      .map(p => ({ phones: p.path.replace(/^\/compare\//, '') }))
      .filter(p => p.phones && !p.phones.includes('/'))
  } catch {
    return []
  }
}

const RENDER_TIMEOUT_MS = 10_000

/**
 * Load the pair. If the slug is not the canonical one the API answers with a
 * redirect, so follow it once instead of rendering an empty card.
 */
async function loadPair(slug: string) {
  let res = await getComparePair(slug).catch(() => null)

  if (res && 'redirect' in res) {
    const next = String(res.redirect).split('/').filter(Boolean).pop()
    res = next && next !== slug ? await getComparePair(next).catch(() => null) : null
  }

  return res && 'phones' in res ? res : null
}

async function buildResponse(phonesSlug: string | undefined): Promise<Response> {
  const fonts = await loadOgFonts()

  const pair = phonesSlug?.trim() ? await loadPair(phonesSlug) : null
  const shown: PhoneDetail[] = (pair ? pair.phones : []).slice(0, 4)

  if (shown.length === 0) {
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

  const geo = compareGeometry(shown.length)
  const fetchPx = Math.min(1200, Math.round(Math.max(geo.imgW, geo.imgH) * 1.6))

  const images = await Promise.all(shown.map((p) => fetchImageDataUri(p.main_image_url, fetchPx)))

  const phones: CompareOgPhone[] = shown.map((phone, i) => {
    const price = toPositive(phone.price_usd as unknown as number | string | null)

    return {
      id: phone.id,
      brand: phone.brand ?? '',
      model: stripBrand(phone.name, phone.brand ?? ''),
      tierColor: phone.tier ? TIER_COLORS[phone.tier] ?? null : null,
      priceText: price != null ? `$${Math.round(price).toLocaleString('en-US')}` : 'TBA',
      score: toPositive(phone.overall_score as unknown as number | string | null),
      image: images[i],
    }
  })

  return new ImageResponse(<CompareOg phones={phones} />, { ...size, fonts })
}

export default async function Image({ params }: { params: Promise<{ phones: string }> }) {
  const { phones: phonesSlug } = await params

  try {
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Compare OG render timeout')), RENDER_TIMEOUT_MS)
    )

    return await Promise.race([buildResponse(phonesSlug), timeoutPromise])
  } catch (err) {
    console.error('OG image failed for compare route:', err)

    return homepageOgFallback()
  }
}
