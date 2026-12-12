import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { isDuplicateBrandPath } from '@/lib/dupes'
import known from '@/lib/known-slugs.json'

const PERMANENT = 308
const SLUG = /^[a-z0-9][a-z0-9._+-]*$/
const MAX_SLUG_LEN = 100
// Keep in sync with MAX_COMPARE in lib/config.ts.
const MAX_COMPARE_PHONES = 3
const PAIR_SEPARATOR = '-vs-'
const SITEMAP_NAME = /^(guides|brands|compares)\.xml$|^phones-\d{1,3}\.xml$/
const OG_CARD = /^\/(brand\/[^/]+\/[^/]+|compare\/[^/]+|best\/[^/]+)\/opengraph-image\/?$/

// lib/known-slugs.json is written from the live API by scripts/build-known-slugs.mjs on every
// build. A null list means that build could not reach the API, so the check is skipped
// (fail open) instead of 404ing real pages.
type KnownSlugs = {
  phones: string[] | null        // "brand/model" paths
  compareParts: string[] | null  // phone segments allowed inside /compare/a-vs-b
  brands: string[] | null
  categories: string[] | null
}
const KNOWN = known as unknown as KnownSlugs
const toSet = (list: string[] | null) => (list ? new Set(list) : null)
const PHONES = toSet(KNOWN.phones)
const COMPARE_PARTS = toSet(KNOWN.compareParts)
const BRANDS = toSet(KNOWN.brands)
const CATEGORIES = toSet(KNOWN.categories)

function notFound() {
  return new NextResponse('Not found', {
    status: 404,
    headers: {
      'X-Robots-Tag': 'noindex',
      'Cache-Control': 'public, s-maxage=86400',
      'Content-Type': 'text/plain; charset=utf-8',
    },
  })
}

const validSlug = (s: string) => s.length <= MAX_SLUG_LEN && SLUG.test(s)

const phoneExists = (brand: string, model: string) =>
  validSlug(brand) && validSlug(model) && (!PHONES || PHONES.has(`${brand}/${model}`))
const brandExists = (brand: string) => validSlug(brand) && (!BRANDS || BRANDS.has(brand))
const categoryExists = (slug: string) => validSlug(slug) && (!CATEGORIES || CATEGORIES.has(slug))

// Splits a /compare/<pair> segment into its decoded raw form and its lowercase phone parts.
function splitPair(segment: string): { raw: string; parts: string[] } | null {
  let raw: string
  try {
    raw = decodeURIComponent(segment)
  } catch {
    return null
  }
  const parts = raw.toLowerCase().split(PAIR_SEPARATOR).map(p => p.trim()).filter(Boolean)
  return { raw, parts }
}

const pairExists = (parts: string[]) =>
  parts.length >= 1 &&
  parts.length <= MAX_COMPARE_PHONES &&
  parts.every(validSlug) &&
  (!COMPARE_PARTS || parts.every(p => COMPARE_PARTS.has(p)))

// Answers unknown or malformed URLs at the edge, so they never start a server render or an API call.
function gate(pathname: string, request: NextRequest): NextResponse | null {
  // OG cards exist only for real phones, pairs and categories.
  const card = pathname.match(OG_CARD)
  if (card) {
    const base = card[1]
    if (base.startsWith('brand/')) {
      const [, brand, model] = base.split('/')
      return phoneExists(brand, model) ? null : notFound()
    }
    if (base.startsWith('best/')) {
      return categoryExists(base.slice('best/'.length)) ? null : notFound()
    }
    const pair = splitPair(base.slice('compare/'.length))
    return pair && pairExists(pair.parts) ? null : notFound()
  }

  // Paths one level deeper than any real route.
  if (/^\/brand\/[^/]+\/[^/]+\/.+/.test(pathname) || /^\/(compare|best|sitemaps)\/[^/]+\/.+/.test(pathname)) {
    return notFound()
  }

  const phone = pathname.match(/^\/brand\/([^/]+)\/([^/]+)\/?$/)
  if (phone) return phoneExists(phone[1], phone[2]) ? null : notFound()

  const brandPage = pathname.match(/^\/brand\/([^/]+)\/?$/)
  if (brandPage) return brandExists(brandPage[1]) ? null : notFound()

  const category = pathname.match(/^\/best\/([^/]+)\/?$/)
  if (category) return categoryExists(category[1]) ? null : notFound()

  const sitemap = pathname.match(/^\/sitemaps\/([^/]+)\/?$/)
  if (sitemap) return SITEMAP_NAME.test(sitemap[1]) ? null : notFound()

  const compare = pathname.match(/^\/compare\/([^/]+)\/?$/)
  if (!compare) return null

  const pair = splitPair(compare[1])
  if (!pair || !pairExists(pair.parts)) return notFound()

  if (pair.parts.length >= 2 && new Set(pair.parts).size === pair.parts.length) {
    const canonical = [...pair.parts].sort().join(PAIR_SEPARATOR)
    if (canonical !== pair.raw) return NextResponse.redirect(new URL(`/compare/${canonical}`, request.url), PERMANENT)
  }
  return null
}

export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl

  // Kill duplicate-brand URLs: no redirect, just gone.
  if (isDuplicateBrandPath(pathname)) {
    return new NextResponse('Gone', {
      status: 410,
      headers: {
        'X-Robots-Tag': 'noindex',
        'Cache-Control': 'public, max-age=3600',
        'Content-Type': 'text/plain; charset=utf-8',
      },
    })
  }

  if (pathname === '/trade-in' || pathname.startsWith('/trade-in/')) {
    return new NextResponse('Gone', {
      status: 410,
      headers: {
        'X-Robots-Tag': 'noindex',
        'Cache-Control': 'public, max-age=3600',
        'Content-Type': 'text/plain; charset=utf-8',
      },
    })
  }

  const gated = gate(pathname, request)
  if (gated) return gated

  if (pathname === '/') {
    const compare = searchParams.get('compare')
    if (compare) {
      return NextResponse.redirect(new URL(`/compare/${compare}`, request.url), PERMANENT)
    }

    const q = searchParams.get('q')
    if (q) {
      return NextResponse.redirect(new URL(`/search?q=${encodeURIComponent(q)}`, request.url), PERMANENT)
    }

    const brand = searchParams.get('brand')
    if (brand) {
      const slug = brand.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
      if (slug) {
        const target = new URL(`/brand/${slug}`, request.url)
        const page = searchParams.get('page')
        if (page && /^\d+$/.test(page) && page !== '1') target.searchParams.set('page', page)
        return NextResponse.redirect(target, PERMANENT)
      }
    }
  }

  // Query-string variants (/pick?budget=500, ?utm_source=...) still work for people, but
  // search engines are told not to index them. Their canonical URL is the clean path.
  const response = NextResponse.next()
  if (request.nextUrl.search) response.headers.set('X-Robots-Tag', 'noindex, follow')
  return response
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\..*).*)'],
}
