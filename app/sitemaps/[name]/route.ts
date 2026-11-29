import { api } from '@/lib/api'
import { SITE_URL } from '@/lib/config'
import { isDuplicateBrandPath } from '@/lib/dupes'
import { mainPaths } from '@/lib/sitemap-main'
import { guideUrls } from '@/lib/sitemap-guides'
import { PHONE_BATCHES_LIVE, PHONE_BATCH_SIZE } from '@/lib/sitemap-config'
import { collect, entryToUrl, notFound, serve } from '@/lib/sitemap-xml'

export const dynamic = 'force-dynamic'

const PHONES = /^phones-(\d{1,3})\.xml$/

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params
  const base = SITE_URL.replace(/\/$/, '')
  const toUrl = entryToUrl(base)

  const batch = PHONES.exec(name)
  if (batch) {
    const n = Number(batch[1])
    if (n < 1 || n > PHONE_BATCHES_LIVE) return notFound()
    return serve(async () => {
      const [main, page] = await Promise.all([mainPaths(), api.seo.sitemap('phones', n, PHONE_BATCH_SIZE)])
      const inMain = new Set(main)
      return page.entries.filter(e => !inMain.has(e.path) && !isDuplicateBrandPath(e.path)).map(toUrl)
    })
  }

  if (name === 'guides.xml') return serve(async () => guideUrls(base))

  if (name === 'brands.xml') {
    return serve(async () => {
      const main = new Set(await mainPaths())
      return (await collect('brands')).filter(e => !main.has(e.path)).map(toUrl)
    })
  }

  if (name === 'compares.xml') {
    return serve(async () => {
      const main = new Set(await mainPaths())
      return (await collect('compares')).filter(e => !main.has(e.path)).map(toUrl)
    })
  }

  return notFound()
}
