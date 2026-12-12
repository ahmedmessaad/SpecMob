import { Suspense } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import Navbar from '@/app/components/Navbar'
import Footer from '@/app/components/Footer'
import JsonLd from '@/app/components/JsonLd'
import AllBrandsClient, { type BrandSummary, type FeaturedBrand } from '@/app/components/brand/AllBrandsClient'
import { api } from '@/lib/api'
import { ROUTES } from '@/lib/config'
import { buildMetadata } from '@/lib/seo'
import { buildBreadcrumbList, buildItemList } from '@/lib/structuredData'

export const revalidate = 86400

const FEATURED_COUNT = 8
const PHONES_PER_BRAND = 4

export async function generateMetadata(): Promise<Metadata> {
  const brands = await api.brands.list({ featured: FEATURED_COUNT, perBrand: PHONES_PER_BRAND }).then(d => d.brands).catch(() => [])
  const phones = brands.reduce((sum, b) => sum + b.phone_count, 0)
  return buildMetadata({
    title: 'All Phone Brands: Specs, Prices & Scores',
    description: brands.length
      ? `Browse ${phones.toLocaleString('en-US')} phones from ${brands.length} brands, with specs, prices and scores for every model on Specmob.`
      : 'Browse every smartphone brand on Specmob with specs, prices and scores.',
    path: ROUTES.brands,
  })
}

async function getData(): Promise<{ all: BrandSummary[]; featured: FeaturedBrand[]; totalPhones: number }> {
  const brands = await api.brands.list({ featured: FEATURED_COUNT, perBrand: PHONES_PER_BRAND }).then(d => d.brands).catch(() => [])
  const all: BrandSummary[] = brands.map(b => ({ brand: b.brand, slug: b.brand_slug, count: b.phone_count, path: b.path }))
  const totalPhones = brands.reduce((sum, b) => sum + b.phone_count, 0)
  const featured: FeaturedBrand[] = all.slice(0, FEATURED_COUNT).map((b, i) => ({ ...b, phones: brands[i].phones ?? [] }))

  return { all, featured, totalPhones }
}

export default async function BrandsPage() {
  const { all, featured, totalPhones } = await getData()

  return (
    <div className="br-page">
      <JsonLd data={buildBreadcrumbList([{ name: 'Home', path: ROUTES.home }, { name: 'Brands', path: ROUTES.brands }])} />
      <JsonLd data={all.length ? buildItemList('Phone brands', all.map(b => ({ path: b.path, name: b.brand }))) : null} />

      <Suspense fallback={<div style={{ height: 'var(--nav-h)' }} />}>
        <Navbar />
      </Suspense>

      <main className="br-main">
        <nav aria-label="Breadcrumb" className="br-crumb">
          <Link href={ROUTES.home}>Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Brands</span>
        </nav>

        <header className="br-head">
          <h1 className="br-h1">All phone brands</h1>
          <p className="br-lede">
            {all.length > 0
              ? `${all.length} brands and ${totalPhones.toLocaleString('en-US')} phones tracked. Start with the biggest lineups, or jump to any brand alphabetically.`
              : 'Brands are temporarily unavailable. Please try again in a moment.'}
          </p>
          <Link href={ROUTES.best} className="br-link">Or browse the best phones by category</Link>
        </header>

        {all.length > 0 && <AllBrandsClient featured={featured} all={all} />}
      </main>

      <Footer />

      <style>{`
        .br-page { min-height: 100vh; background: var(--bg); color: var(--text-1); }
        .br-main { max-width: var(--max-w); margin: 0 auto; padding: 28px var(--page-px) 128px; }
        .br-crumb { display: flex; align-items: center; gap: 10px; font-size: 14px; font-weight: 500; color: var(--text-1); }
        .br-crumb a { text-decoration: underline; text-decoration-thickness: 1.5px; text-underline-offset: 4px; }
        .br-crumb a:hover { text-decoration-thickness: 3px; }
        .br-head { padding: 72px 0 64px; }
        .br-h1 { margin: 0; max-width: 12ch; text-wrap: balance; font-family: var(--font-serif); font-weight: 800; font-size: clamp(48px, 8vw, 112px); line-height: 0.94; letter-spacing: -0.045em; }
        .br-lede { margin: 28px 0 20px; max-width: 40rem; font-size: clamp(17px, 1.6vw, 20px); line-height: 1.55; font-weight: 500; }
        .br-link { display: inline-flex; font-size: 15px; font-weight: 600; border-bottom: 2px solid var(--text-1); padding-bottom: 2px; }
        .br-link:focus-visible, .br-crumb a:focus-visible { outline: 3px solid var(--text-1); outline-offset: 3px; }
        @media (max-width: 720px) { .br-head { padding: 48px 0 40px; } .br-main { padding-bottom: 88px; } }
      `}</style>
    </div>
  )
}