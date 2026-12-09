// app/components/brand/BrandPageClient.tsx
'use client'

import { useEffect, Suspense } from 'react'
import Link from 'next/link'
import { Smartphone, ArrowRight } from 'lucide-react'
import Navbar from '@/app/components/Navbar'
import Footer from '@/app/components/Footer'
import CompareBar from '@/app/components/CompareBar'
import BrandMark from '@/app/components/home/BrandMark'
import PhoneCard from '@/app/components/PhoneCard'
import AdSlot from '@/app/components/ads/AdSlot'
import UpcomingCard from '@/app/components/upcoming/UpcomingCard'
import { useToast } from '@/app/components/Toast'
import { useCompare } from '@/lib/compareStore'
import { MAX_COMPARE, ROUTES } from '@/lib/config'
import { formatUsd } from '@/lib/price'
import { tierStyle } from '@/lib/tiers'
import { getBrandInfo } from '@/lib/brandData'
import { cleanNextSteps } from '@/lib/nextSteps'
import { trackNextStep, trackPageView } from '@/lib/events'
import type { BrandDetail, Phone } from '@/lib/types'

interface Props {
  stats: BrandDetail
  phones: Phone[]
  guide?: React.ReactNode
}

function Stat({ label, value, sub, href }: { label: string; value: string; sub?: string; href?: string }) {
  const body = (
    <>
      <span className="bp-stat-label">{label}</span>
      <span className="bp-stat-value">{value}</span>
      {sub && <span className="bp-stat-sub">{sub}</span>}
    </>
  )
  return href
    ? <Link href={href} prefetch={false} className="bp-stat is-link">{body}</Link>
    : <div className="bp-stat">{body}</div>
}

function TopRow({ phone, rank }: { phone: Phone; rank: number }) {
  const tier = tierStyle(phone.tier)
  return (
    <li>
      <Link href={phone.path} prefetch={false} className="bp-top">
        <span className="bp-top-rank" aria-hidden="true">{rank}</span>
        <span className="bp-top-img">
          {phone.main_image_url
            ? <img src={phone.main_image_url} alt="" loading="lazy" decoding="async" />
            : <Smartphone size={24} strokeWidth={1} />}
        </span>
        <span className="bp-top-text">
          <b>{phone.name}</b>
          <small>
            <span className="bp-sr">#{rank} top rated. </span>
            {phone.overall_score != null && <>Score {phone.overall_score.toFixed(1)}</>}
            {tier && (
              <span className="bp-tier">
                <i style={{ background: tier.color }} aria-hidden="true" />
                {tier.label}
              </span>
            )}
          </small>
        </span>
        <span className="bp-top-price">{formatUsd(phone.price_usd)}</span>
        <ArrowRight size={24} strokeWidth={1.5} className="bp-top-arrow" aria-hidden="true" />
      </Link>
    </li>
  )
}

function BrandContent({ stats, phones, guide }: Props) {
  const { toast } = useToast()
  const { phones: comparePhones, add, remove } = useCompare()
  const info = getBrandInfo(stats.brand_slug) ?? getBrandInfo(stats.brand)

  useEffect(() => { trackPageView('brand', stats.path) }, [stats.path])

  const priceLine =
    stats.price_range.min != null && stats.price_range.max != null
      ? `from ${formatUsd(stats.price_range.min)} to ${formatUsd(stats.price_range.max)}`
      : null
  const topName = stats.top_phones[0]?.display_name
  const generatedIntro =
    `${stats.brand} has ${stats.total_phones} phone${stats.total_phones === 1 ? '' : 's'} in the Specmob catalog` +
    `${priceLine ? `, priced ${priceLine}` : ''}` +
    `${stats.latest_year ? `, with releases up to ${stats.latest_year}` : ''}.` +
    `${topName ? ` The highest-rated model is the ${topName}.` : ''}`

  const handleCompare = (phone: Phone) => {
    if (comparePhones.find(p => p.id === phone.id)) { remove(phone.id); toast('Removed from compare', 'info'); return }
    if (comparePhones.length >= MAX_COMPARE) { toast(`Maximum ${MAX_COMPARE} phones`, 'error'); return }
    add(phone)
    toast('Added to compare', 'success')
  }

  const facts = [
    `${stats.total_phones} phones`,
    stats.latest_year ? `Latest: ${stats.latest_year}` : null,
    info ? `Founded ${info.founded}` : null,
    info ? info.hq : null,
  ].filter(Boolean) as string[]

  return (
    <div className="bp-page">
      <Navbar />

      <div className="bp-main">
        <nav aria-label="Breadcrumb" className="bp-crumb">
          <Link href={ROUTES.home}>Home</Link>
          <span aria-hidden="true">/</span>
          <Link href={ROUTES.brands}>Brands</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{stats.brand}</span>
        </nav>

        <header className="bp-head">
          <div className="bp-title">
            <div className="bp-logo brand-host"><BrandMark slug={stats.brand_slug} name={stats.brand} size={44} /></div>
            <h1 className="bp-h1">{stats.brand} phones</h1>
          </div>
          <div className="bp-head-side">
            <p className="bp-facts">{facts.map(f => <span key={f}>{f}</span>)}</p>
            <p className="bp-lede">{info?.description ?? generatedIntro}</p>
            {info && info.highlights.length > 0 && (
              <ul className="bp-tags">
                {info.highlights.map(h => <li key={h}>{h}</li>)}
              </ul>
            )}
          </div>
        </header>

        {(stats.upcoming?.length ?? 0) > 0 && (
          <section aria-labelledby="brand-upcoming" className="bp-section">
            <h2 id="brand-upcoming" className="bp-h2">Upcoming {stats.brand} phones</h2>
            <div className="bp-scroll scrollbar-none">
              {stats.upcoming.map(p => <UpcomingCard key={p.id} phone={p} showStage prefetch={false} />)}
            </div>
          </section>
        )}

        <div className="bp-stats">
          <Stat label="Average price" value={stats.price_range.avg != null ? formatUsd(stats.price_range.avg) : '—'} sub={`Across ${stats.total_phones} models`} />
          <Stat label="Price range" value={priceLine ? `${formatUsd(stats.price_range.min)} – ${formatUsd(stats.price_range.max)}` : '—'} />
          <Stat label="Latest model" value={stats.latest_phone?.name ?? '—'} sub={stats.latest_year ? `Released ${stats.latest_year}` : undefined} href={stats.latest_phone?.path} />
          <Stat label="Average battery" value={stats.avg_battery != null ? `${Math.round(stats.avg_battery).toLocaleString()} mAh` : '—'} sub="Across the lineup" />
        </div>

        {stats.top_phones.length > 0 && (
          <section aria-labelledby="top-rated" className="bp-section">
            <h2 id="top-rated" className="bp-h2">Top rated {stats.brand} phones</h2>
            <ul className="bp-top-list">
              {stats.top_phones.map((p, i) => <TopRow key={p.id} phone={p} rank={i + 1} />)}
            </ul>
          </section>
        )}

        {stats.categories.length > 0 && (
          <section aria-labelledby="best-of" className="bp-section">
            <h2 id="best-of" className="bp-h2">Where {stats.brand} ranks</h2>
            <div className="bp-pills">
              {stats.categories.map(cat => (
                <Link key={cat.slug} href={cat.path} className="bp-pill">
                  {cat.title}
                  <span className="bp-pill-n">best #{cat.best_rank}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section id="latest-phones" aria-labelledby="latest-heading" className="bp-section">
          <h2 id="latest-heading" className="bp-h2">Latest {stats.brand} phones</h2>

          {phones.length === 0 ? (
            <p className="bp-empty">No {stats.brand} phones to show right now.</p>
          ) : (
            <div className="bp-grid">
              {phones.map(p => (
                <PhoneCard
                  key={p.id}
                  phone={p}
                  prefetch={false}
                  compareIds={comparePhones.map(x => x.id)}
                  onCompareToggle={handleCompare}
                />
              ))}
            </div>
          )}

          <p className="bp-hint">Looking for another {stats.brand} model? Search for it by name in the search bar.</p>
        </section>

        {guide}

        <AdSlot id="brand-1" />

        {stats.similar_brands.length > 0 && (
          <section aria-labelledby="similar-brands" className="bp-section">
            <h2 id="similar-brands" className="bp-h2">Similar brands</h2>
            <div className="bp-pills">
              {stats.similar_brands.map(b => (
                <Link key={b.brand_slug} href={b.path} className="bp-pill">
                  {b.brand}
                  <span className="bp-pill-n">{b.phone_count} phones</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {stats.next_steps.length > 0 && (
          <section aria-label="Next steps" className="bp-section bp-pills">
            {cleanNextSteps(stats.next_steps).map(step => (
              <Link
                key={step.slot + step.href}
                href={step.href}
                onClick={() => trackNextStep(step.slot, step.href, 'brand')}
                className="bp-pill is-solid"
              >
                {step.label}
                <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
              </Link>
            ))}
          </section>
        )}
      </div>

      <Footer />
      <CompareBar />

      <style>{`
        .bp-page { min-height: 100vh; background: var(--bg); color: var(--text-1); }
        .bp-main { max-width: var(--max-w); margin: 0 auto; padding: 28px var(--page-px) 128px; }
        .bp-crumb { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; font-size: 14px; font-weight: 500; }
        .bp-crumb a { text-decoration: underline; text-decoration-thickness: 1.5px; text-underline-offset: 4px; }
        .bp-crumb a:hover { text-decoration-thickness: 3px; }
        .bp-sr { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

        .bp-head { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); gap: 32px 80px; align-items: end; padding: 72px 0 72px; }
        .bp-title { min-width: 0; }
        .bp-logo { margin-bottom: 28px; }
        .bp-logo:empty { display: none; }
        .bp-h1 { margin: 0; text-wrap: balance; font-family: var(--font-serif); font-weight: 800; font-size: clamp(48px, 8vw, 120px); line-height: 0.93; letter-spacing: -0.045em; overflow-wrap: anywhere; }
        .bp-head-side { min-width: 0; }
        .bp-facts { display: flex; flex-wrap: wrap; gap: 4px 20px; margin: 0 0 16px; font-size: 14px; font-weight: 600; }
        .bp-lede { margin: 0 0 20px; max-width: 40rem; font-size: clamp(16px, 1.4vw, 18px); line-height: 1.6; color: var(--text-2); }
        .bp-tags { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 8px; }
        .bp-tags li { padding: 4px 14px; border: 1.5px solid var(--text-1); border-radius: var(--r-full); font-size: 13px; font-weight: 600; }

        .bp-section { margin-top: 96px; }
        .bp-h2 { margin: 0 0 32px; text-wrap: balance; font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: clamp(30px, 3.8vw, 50px); line-height: 1; letter-spacing: -0.035em; }
        .bp-empty { padding: 32px 0; font-size: 17px; }
        .bp-hint { margin: 40px 0 0; font-size: 15px; color: var(--text-2); }
        .bp-scroll { display: flex; gap: 24px; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 8px; }

        .bp-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); border-top: 3px solid var(--text-1); border-bottom: 1px solid var(--border-hover); }
        .bp-stat { display: flex; flex-direction: column; gap: 6px; padding: 24px 24px 28px 0; min-width: 0; color: var(--text-1); }
        .bp-stat + .bp-stat { padding-left: 24px; border-left: 1px solid var(--border-hover); }
        .bp-stat-label { font-size: 14px; color: var(--text-2); }
        .bp-stat-value { font-family: var(--font-serif); font-weight: 700; font-size: clamp(24px, 2.6vw, 38px); line-height: 1.05; letter-spacing: -0.03em; overflow-wrap: anywhere; font-variant-numeric: tabular-nums; }
        .bp-stat-sub { font-size: 13px; color: var(--text-2); }
        .bp-stat.is-link:hover .bp-stat-value { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 5px; }

        .bp-top-list { list-style: none; margin: 0; padding: 0; border-top: 3px solid var(--text-1); }
        .bp-top { display: grid; grid-template-columns: 72px 72px minmax(0, 1fr) auto 24px; align-items: center; gap: 24px; padding: 20px 0; border-bottom: 1px solid var(--border-hover); transition: padding-left 220ms cubic-bezier(.22,1,.36,1); }
        .bp-top:hover { padding-left: 12px; }
        .bp-top-rank { font-family: var(--font-serif); font-weight: 800; font-size: 56px; line-height: 0.85; letter-spacing: -0.05em; }
        .bp-top-img { width: 72px; height: 72px; display: flex; align-items: center; justify-content: center; border-radius: 16px; background: var(--surface); color: var(--text-3); overflow: hidden; }
        .bp-top-img img { width: 82%; height: 82%; object-fit: contain; }
        .bp-top-text { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
        .bp-top-text b { font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: clamp(22px, 2.6vw, 34px); line-height: 1.05; letter-spacing: -0.03em; }
        .bp-top-text small { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 14px; font-size: 14px; color: var(--text-2); }
        .bp-tier { display: inline-flex; align-items: center; gap: 6px; }
        .bp-tier i { width: 7px; height: 7px; border-radius: 50%; }
        .bp-top-price { font-family: var(--font-serif); font-weight: 700; font-size: 26px; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }

        .bp-pills { display: flex; flex-wrap: wrap; gap: 12px; }
        .bp-pill { display: inline-flex; align-items: center; gap: 10px; min-height: 48px; padding: 0 24px; border: 2px solid var(--text-1); border-radius: var(--r-full); font-size: 15px; font-weight: 600; transition: background 160ms cubic-bezier(.22,1,.36,1), color 160ms cubic-bezier(.22,1,.36,1); }
        .bp-pill:hover { background: var(--text-1); color: #fff; }
        .bp-pill:active { transform: scale(.98); }
        .bp-pill-n { font-size: 13px; font-weight: 500; opacity: .72; font-variant-numeric: tabular-nums; }

        .bp-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 48px 24px; }

        .bp-crumb a:focus-visible, .bp-stat:focus-visible, .bp-top:focus-visible, .bp-pill:focus-visible { outline: 3px solid var(--text-1); outline-offset: 3px; }

        @media (max-width: 1023px) {
          .bp-head { grid-template-columns: minmax(0, 1fr); padding: 56px 0 56px; }
          .bp-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .bp-stat:nth-child(3) { padding-left: 0; border-left: 0; }
          .bp-stat:nth-child(n+3) { border-top: 1px solid var(--border-hover); }
        }
        @media (max-width: 720px) {
          .bp-logo { margin-bottom: 20px; }
          .bp-main { padding-bottom: 88px; }
          .bp-head { padding: 40px 0 40px; }
          .bp-section { margin-top: 72px; }
          .bp-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 36px 16px; }
          .bp-top { grid-template-columns: 40px 64px minmax(0, 1fr) 24px; gap: 16px; padding: 18px 0; }
          .bp-top-rank { font-size: 40px; }
          .bp-top-img { width: 64px; height: 64px; }
          .bp-top-price { grid-column: 3; grid-row: 2; font-size: 20px; }
          .bp-top-arrow { grid-column: 4; grid-row: 1 / span 2; }
          .bp-pill { width: 100%; justify-content: space-between; }
        }
        @media (prefers-reduced-motion: reduce) { .bp-top, .bp-pill { transition: none; } .bp-top:hover { padding-left: 0; } }
      `}</style>
    </div>
  )
}

export default function BrandPageClient(props: Props) {
  return (
    <Suspense fallback={null}>
      <BrandContent {...props} />
    </Suspense>
  )
}