// app/guide/page.tsx
import { Suspense } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import Navbar from '@/app/components/Navbar'
import Footer from '@/app/components/Footer'
import JsonLd from '@/app/components/JsonLd'
import GuideList from '@/app/components/guide/GuideList'
import { GUIDES } from '@/lib/guides'
import { GUIDE_ROUTES } from '@/lib/guides/routes'
import { ROUTES } from '@/lib/config'
import { buildMetadata } from '@/lib/seo'
import { buildBreadcrumbList, buildItemList } from '@/lib/structuredData'

export const metadata: Metadata = buildMetadata({
  title: 'Phone Buying Guides: Plain-English Help Before You Buy',
  description:
    'Clear guides to buying a phone: when to buy, last year’s model or this year’s, how long a phone lasts, refurbished phones, switching to Android and how to read a Smart Score.',
  path: GUIDE_ROUTES.index,
})

export default function GuidesPage() {
  // Newest first. The sort is stable, so guides with the same date keep the order they have in lib/guides/index.ts.
  const guides = [...GUIDES].sort((a, b) => b.updated.localeCompare(a.updated))

  return (
    <div className="gd-page">
      <JsonLd data={buildBreadcrumbList([{ name: 'Home', path: ROUTES.home }, { name: 'Guides', path: GUIDE_ROUTES.index }])} />
      <JsonLd data={buildItemList('Phone buying guides', guides.map(g => ({ path: GUIDE_ROUTES.article(g.slug), name: g.title })))} />

      <Suspense fallback={<div style={{ height: 'var(--nav-h)' }} />}>
        <Navbar />
      </Suspense>

      <main className="gd-main">
        <nav aria-label="Breadcrumb" className="gd-crumb">
          <Link href={ROUTES.home}>Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Guides</span>
        </nav>

        <header className="gd-head">
          <h1 className="gd-h1">Phone buying guides</h1>
          <p className="gd-lede">
            Short, specific guides for buyers in the US, Canada, the UK and Europe. Each one is built from tracked prices
            and scores, and links to the tools that put it into practice.
          </p>
        </header>

        <GuideList guides={guides} />

        <section aria-label="Next steps" className="gd-steps">
          <p className="gd-steps-label">Ready to choose?</p>
          <div className="gd-pills">
            <Link href={ROUTES.pick} className="gd-pill is-solid">
              Pick a phone for your budget
              <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
            </Link>
            <Link href={ROUTES.best} className="gd-pill">Browse the best phones</Link>
            <Link href={ROUTES.compare} className="gd-pill">Compare phones</Link>
          </div>
        </section>
      </main>

      <Footer />

      <style>{`
        .gd-page { min-height: 100vh; background: var(--bg); color: var(--text-1); }
        .gd-main { max-width: var(--max-w); margin: 0 auto; padding: 28px var(--page-px) 128px; }
        .gd-crumb { display: flex; align-items: center; gap: 10px; font-size: 14px; font-weight: 500; }
        .gd-crumb a { text-decoration: underline; text-decoration-thickness: 1.5px; text-underline-offset: 4px; }
        .gd-crumb a:hover { text-decoration-thickness: 3px; }
        .gd-head { padding: 72px 0 72px; }
        .gd-h1 { margin: 0; max-width: 12ch; text-wrap: balance; font-family: var(--font-serif); font-weight: 800; font-size: clamp(48px, 9vw, 128px); line-height: 0.94; letter-spacing: -0.045em; }
        .gd-lede { margin: 28px 0 0; max-width: 42rem; font-size: clamp(17px, 1.6vw, 20px); line-height: 1.55; font-weight: 500; }
        .gd-steps { margin-top: 96px; }
        .gd-steps-label { margin: 0 0 20px; font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: clamp(28px, 3.4vw, 44px); line-height: 1; letter-spacing: -0.035em; }
        .gd-pills { display: flex; flex-wrap: wrap; gap: 12px; }
        .gd-pill { display: inline-flex; align-items: center; gap: 8px; min-height: 48px; padding: 0 24px; border: 2px solid var(--text-1); border-radius: var(--r-full); font-size: 15px; font-weight: 600; transition: background 160ms cubic-bezier(.22,1,.36,1), color 160ms cubic-bezier(.22,1,.36,1); }
        .gd-pill:hover { background: var(--text-1); color: #fff; }
        .gd-pill.is-solid { background: var(--text-1); color: #fff; }
        .gd-pill.is-solid:hover { background: var(--primary-hover); border-color: var(--primary-hover); }
        .gd-pill:active { transform: scale(.98); }
        .gd-crumb a:focus-visible, .gd-pill:focus-visible { outline: 3px solid var(--text-1); outline-offset: 3px; }
        @media (max-width: 720px) {
          .gd-head { padding: 48px 0 48px; }
          .gd-main { padding-bottom: 88px; }
          .gd-steps { margin-top: 72px; }
          .gd-pill { width: 100%; justify-content: space-between; }
        }
        @media (prefers-reduced-motion: reduce) { .gd-pill { transition: none; } }
      `}</style>
    </div>
  )
}