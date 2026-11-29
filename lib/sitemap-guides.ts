import { GUIDE_ROUTES } from '@/lib/config'
import { GUIDES } from '@/lib/guides'
import type { U } from '@/lib/sitemap-xml'

export function guideUrls(base: string): U[] {
  const latest = GUIDES.reduce((a, g) => (g.updated > a ? g.updated : a), '')
  return [
    { loc: `${base}${GUIDE_ROUTES.index}`, lastmod: latest || undefined },
    ...GUIDES.map(g => ({ loc: `${base}${GUIDE_ROUTES.article(g.slug)}`, lastmod: g.updated })),
  ]
}
