import { api } from '@/lib/api'
import type { SitemapEntry, SitemapSection } from '@/lib/types'

export type U = { loc: string; lastmod?: string }

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export const xml = (urls: U[]) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls
    .map(u => `<url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`)
    .join('\n') +
  `\n</urlset>`

export const indexXml = (urls: U[]) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls
    .map(u => `<sitemap><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</sitemap>`)
    .join('\n') +
  `\n</sitemapindex>`

export const respond = (body: string) =>
  new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  })

export const gone = () =>
  new Response('Gone', {
    status: 410,
    headers: { 'Cache-Control': 'public, s-maxage=86400', 'Content-Type': 'text/plain; charset=utf-8' },
  })

export const notFound = () =>
  new Response('Not found', {
    status: 404,
    headers: { 'Cache-Control': 'public, s-maxage=3600', 'Content-Type': 'text/plain; charset=utf-8' },
  })

const unavailable = () =>
  new Response('Sitemap temporarily unavailable', {
    status: 503,
    headers: { 'Retry-After': '300', 'Cache-Control': 'no-store' },
  })

/** W3C date (YYYY-MM-DD) from an API timestamp, or undefined when it is missing or invalid. */
export function lastmodOf(value: string | null | undefined): string | undefined {
  if (!value) return undefined
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString().slice(0, 10)
}

export const entryToUrl = (base: string) => (e: SitemapEntry): U => ({ loc: `${base}${e.path}`, lastmod: lastmodOf(e.lastmod) })

export async function collect(section: SitemapSection['section']): Promise<SitemapEntry[]> {
  const out: SitemapEntry[] = []
  const first = await api.seo.sitemap(section, 1, 5000)
  out.push(...first.entries)
  for (let p = 2; p <= first.pages; p++) {
    out.push(...(await api.seo.sitemap(section, p, 5000)).entries)
  }
  return out
}

export async function serve(build: () => Promise<U[]>) {
  try {
    return respond(xml(await build()))
  } catch {
    return unavailable()
  }
}

export async function serveIndex(build: () => Promise<U[]>) {
  try {
    return respond(indexXml(await build()))
  } catch {
    return unavailable()
  }
}
