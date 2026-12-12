// Runs before `next build` (the "prebuild" script in package.json).
// Writes lib/known-slugs.json from the live API, so middleware can answer 404 for unknown
// phone, brand, category and compare URLs without starting a server render.
//
// If the API cannot be reached, or returns a suspiciously small list, the existing file is kept.
// A null list makes middleware skip that check (fail open), so a bad build never 404s real pages.
import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const API = (process.env.NEXT_PUBLIC_API_URL || 'https://renderphones-11.onrender.com').replace(/\/+$/, '')
const OUT = fileURLToPath(new URL('../lib/known-slugs.json', import.meta.url))
const MIN_PHONES = 100
const headers = process.env.INTERNAL_API_KEY ? { 'X-Internal-Key': process.env.INTERNAL_API_KEY } : {}

async function get(path) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(`${API}${path}`, { headers, signal: AbortSignal.timeout(90_000) })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return await res.json()
    } catch (err) {
      console.warn(`[known-slugs] ${path} attempt ${attempt} failed: ${err.message}`)
      if (attempt < 3) await new Promise(r => setTimeout(r, 5_000 * attempt))
    }
  }
  return null
}

function build(slugs, brands, categories) {
  const phones = new Set()
  const parts = new Set()
  for (const row of slugs.phones ?? []) {
    const brand = row.brand_slug
    const slug = row.slug
    if (!brand || !slug) continue
    phones.add(`${brand}/${slug}`)
    // Legacy URLs such as /brand/apple/apple-iphone-15 still redirect, so they must pass the gate.
    const legacy = slug.startsWith(`${brand}-`) ? null : `${brand}-${slug}`
    if (legacy) phones.add(`${brand}/${legacy}`)
    for (const key of [row.full_slug, slug, legacy]) if (key) parts.add(key)
  }
  return {
    phones: [...phones].sort(),
    compareParts: [...parts].sort(),
    brands: (brands?.brands ?? []).map(b => b.brand_slug).filter(Boolean).sort(),
    categories: (categories?.categories ?? []).map(c => c.slug).filter(Boolean).sort(),
  }
}

const [slugs, brands, categories] = await Promise.all([
  get('/phones/slugs'),
  get('/brands?compact=true'),
  get('/categories'),
])

if (!slugs || !brands || !categories) {
  console.warn('[known-slugs] API unreachable; keeping the existing lib/known-slugs.json')
  process.exit(0)
}

const data = build(slugs, brands, categories)
if (data.phones.length < MIN_PHONES || data.brands.length === 0 || data.categories.length === 0) {
  console.warn('[known-slugs] list looks incomplete; keeping the existing lib/known-slugs.json')
  process.exit(0)
}

await writeFile(OUT, JSON.stringify({ generatedAt: new Date().toISOString(), ...data }, null, 2) + '\n')
console.log(
  `[known-slugs] ${data.phones.length} phone paths, ${data.compareParts.length} compare parts, ` +
  `${data.brands.length} brands, ${data.categories.length} categories`,
)
