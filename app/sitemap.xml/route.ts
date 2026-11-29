import { api } from '@/lib/api'
import { SITE_URL } from '@/lib/config'
import { PHONE_BATCHES_LIVE, PHONE_BATCH_SIZE } from '@/lib/sitemap-config'
import { serveIndex } from '@/lib/sitemap-xml'

export const dynamic = 'force-dynamic'

export const GET = () =>
  serveIndex(async () => {
    const base = SITE_URL.replace(/\/$/, '')
    const phones = await api.seo.sitemap('phones', 1, PHONE_BATCH_SIZE)
    const batches = Math.min(PHONE_BATCHES_LIVE, phones.pages)

    return [
      { loc: `${base}/sitemap-main.xml` },
      { loc: `${base}/sitemaps/guides.xml` },
      { loc: `${base}/sitemaps/brands.xml` },
      { loc: `${base}/sitemaps/compares.xml` },
      ...Array.from({ length: batches }, (_, i) => ({ loc: `${base}/sitemaps/phones-${i + 1}.xml` })),
    ]
  })
