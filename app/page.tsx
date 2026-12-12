// app/page.tsx
import type { Metadata } from 'next'
import Navbar from '@/app/components/Navbar'
import Footer from '@/app/components/Footer'
import JsonLd from '@/app/components/JsonLd'
import PriceDial from '@/app/components/home/PriceDial'
import { MostViewed } from '@/app/components/home/TrendingTabs'
import UpcomingTabs from '@/app/components/home/UpcomingTabs'
import { HOME_FAQ, HOME_GUIDE_CSS, HomeFaq, HowPicksWork, PicksByBudget, PicksByPriority } from '@/app/components/home/HomeGuide'
import { BestTiles, BrandsRow, HOME_CSS, MostComparedSets, TradeInBanner, TrustStrip } from '@/app/components/home/HomeSections'
import { api } from '@/lib/api'
import { OG_IMAGES, buildMetadata } from '@/lib/seo'
import { buildFaqPage, buildItemList, buildOrganization, buildWebSite, phoneEntries } from '@/lib/structuredData'
import { DEFAULT_DIAL_VALUE } from '@/lib/priceTiers'
import { c } from '@/lib/tokens'
import type { BestHubTile, ComparePair, FilterStats, HomeBlock, HomeBrandItem, HomeResponse, Phone } from '@/lib/types'

export const revalidate = 21600

export const metadata: Metadata = buildMetadata({
  title: 'Specmob: Pick the Best Phone for Your Budget',
  description:
    'Set a budget and we pick the highest-scoring phone up to that price. Browse top picks, compare up to three phones, ranked on hardware, never on sponsors.',
  path: '/',
  image: OG_IMAGES.home,
  imageAlt: 'Specmob: pick the best phone for your budget',
  absoluteTitle: true,
})

function block<T>(home: HomeResponse | null, id: HomeBlock['id']): T[] {
  const found = home?.blocks.find(b => b.id === id)
  return (found?.items ?? []) as unknown as T[]
}

export default async function HomePage() {
  const [home, stats, pick] = await Promise.all([
    api.discover.home(),
    api.filters.stats().catch((): FilterStats | null => null),
    api.phones.defaultPick(DEFAULT_DIAL_VALUE).then(r => r.phones[0] ?? null).catch(() => null),
  ])

  const tiles = block<BestHubTile>(home, 'categories')
  const compared = block<ComparePair>(home, 'most_compared')
  const viewed = block<Phone>(home, 'most_viewed')
  const upcoming = block<Phone>(home, 'coming_soon')
  const brands = block<HomeBrandItem>(home, 'brands')

  return (
    <div style={{ minHeight: '100vh', background: c.bg }}>
      <JsonLd data={buildWebSite()} />
      <JsonLd data={buildOrganization()} />
      <JsonLd data={buildFaqPage(HOME_FAQ)} />
      <JsonLd data={viewed.length ? buildItemList('Most viewed phones', phoneEntries(viewed)) : null} />

      <Navbar />

      <main>
        <PriceDial initialPick={pick} />
        <TrustStrip stats={stats} />
        <HowPicksWork />
        <BestTiles tiles={tiles} />
        <PicksByBudget />
        <PicksByPriority />
        <MostViewed phones={viewed} />
        <MostComparedSets pairs={compared} />
        <UpcomingTabs phones={upcoming} />
        <BrandsRow brands={brands} />
        <HomeFaq />
        <TradeInBanner />
        <div style={{ height: 0 }} />
      </main>

      <Footer />
      <style>{HOME_CSS}</style>
      <style>{HOME_GUIDE_CSS}</style>
    </div>
  )
}
