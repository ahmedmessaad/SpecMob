// app/components/category/CategoryPageClient.tsx
'use client'

import { useState, useEffect, Fragment, Suspense } from 'react'
import Link from 'next/link'
import { Smartphone, Info, ArrowRight, Check, Scale } from 'lucide-react'
import Navbar from '@/app/components/Navbar'
import CompareBar from '@/app/components/CompareBar'
import Footer from '@/app/components/Footer'
import AdSlot from '@/app/components/ads/AdSlot'
import { useToast } from '@/app/components/Toast'
import { shortLabel } from '@/app/components/category/categoryVisuals'
import { MAX_COMPARE, ROUTES } from '@/lib/config'
import { categoryHeading } from '@/lib/categoryCopy'
import { tierStyle } from '@/lib/tiers'
import { formatUsd } from '@/lib/price'
import { analytics } from '@/lib/analytics'
import { cleanNextSteps } from '@/lib/nextSteps'
import { trackNextStep, trackPageView } from '@/lib/events'
import type { CategoryDetail, CategoryListItem, CategoryPhone, Phone } from '@/lib/types'

export interface BuyOffer {
  url: string
  retailer: string
}

interface Props {
  data: CategoryDetail
  categories: CategoryListItem[]
  year: number
  updatedLabel: string
  lede: string
  tradeOff: string | null
  buy: Record<number, BuyOffer | undefined>
  answers?: React.ReactNode
  guides?: React.ReactNode
}

function RankCard({
  phone, rank, isBest, categoryLabel, tradeOff, buy, onCompare, isCompared,
}: {
  phone: CategoryPhone
  rank: number
  isBest: boolean
  categoryLabel: string
  tradeOff: string | null
  buy?: BuyOffer
  onCompare: (p: Phone) => void
  isCompared: boolean
}) {
  const tier = tierStyle(phone.tier)
  const facts = [phone.reason, ...(phone.best_for ?? [])].filter(Boolean) as string[]

  return (
    <article className={`rk${isBest ? ' is-best' : ''}`}>
      <div className="rk-rank" aria-hidden="true">{rank}</div>

      <Link href={phone.path} aria-label={phone.display_name} className="rk-img">
        {phone.main_image_url
          ? <img
              src={phone.main_image_url}
              alt={phone.display_name}
              loading={isBest ? 'eager' : 'lazy'}
              fetchPriority={isBest ? 'high' : 'auto'}
              decoding="async"
            />
          : <Smartphone size={28} strokeWidth={1} />}
      </Link>

      <div className="rk-id">
        {isBest && <span className="rk-best">Best {categoryLabel}</span>}
        <h2 className="rk-name">
          <Link href={phone.path}>
            {!isBest && <span className="rk-sr">#{rank} </span>}
            {phone.display_name}
          </Link>
        </h2>
        <div className="rk-meta">
          {phone.release_year && <span>{phone.release_year}</span>}
          {tier && (
            <span className="rk-tier">
              <i style={{ background: tier.color }} aria-hidden="true" />
              {tier.label}
            </span>
          )}
          {phone.metric && <span className="rk-metric">{phone.metric}</span>}
        </div>
      </div>

      <div className="rk-body">
        {phone.summary && <p data-nosnippet className="rk-summary">{phone.summary}</p>}

        {isBest ? (
          facts.length > 0 && (
            <ul className="rk-facts">
              {facts.map((fact, i) => (
                <li key={i}><Check size={16} strokeWidth={2} aria-hidden="true" /><span>{fact}</span></li>
              ))}
            </ul>
          )
        ) : (
          facts.length > 0 && <p className="rk-why">{facts.join(' · ')}</p>
        )}

        {isBest && tradeOff && (
          <p className="rk-trade">
            <Info size={16} strokeWidth={1.5} aria-hidden="true" />
            <span><b>Trade-off:</b> {tradeOff}</span>
          </p>
        )}

        <div className="rk-foot">
          <div className="rk-price">{formatUsd(phone.price_usd)}</div>
          <div className="rk-actions">
            {buy && (
              <a
                href={buy.url}
                onClick={() => analytics.affiliateClick({
                  phone_id: phone.id, phone_name: phone.display_name, retailer: buy.retailer,
                  price: phone.price_usd ?? undefined, location: 'category_rank',
                })}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="rk-btn is-primary"
              >
                Buy now
                <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
              </a>
            )}
            <Link href={phone.path} className={`rk-btn${buy ? '' : ' is-primary'}`}>
              View specs
              {!buy && <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />}
            </Link>
            <button type="button" className={`rk-btn${isCompared ? ' is-active' : ''}`} onClick={() => onCompare(phone)} aria-pressed={isCompared}>
              {isCompared ? <Check size={16} strokeWidth={2} aria-hidden="true" /> : <Scale size={16} strokeWidth={1.5} aria-hidden="true" />}
              {isCompared ? 'In compare' : 'Compare'}
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}

function CategoryPageContent({ data, categories, year, updatedLabel, lede, tradeOff, buy, answers, guides }: Props) {
  const { toast } = useToast()
  const [comparePhones, setComparePhones] = useState<Phone[]>([])

  const label = shortLabel(data.title)
  const phones = data.phones
  const top3 = phones.slice(0, 3)

  useEffect(() => {
    analytics.categoryView(data.slug)
    trackPageView('category', data.path)
  }, [data.slug, data.path])

  const handleCompare = (phone: Phone) => {
    setComparePhones(prev => {
      if (prev.find(p => p.id === phone.id)) { toast('Removed from compare', 'info'); return prev.filter(p => p.id !== phone.id) }
      if (prev.length >= MAX_COMPARE) { toast(`Maximum ${MAX_COMPARE} phones in compare`, 'error'); return prev }
      toast('Added to compare', 'success')
      analytics.compareAddPhone(phone, prev.length + 1)
      return [...prev, phone]
    })
  }

  const compareIds = comparePhones.map(p => p.id)
  const otherCats = categories.filter(cat => cat.slug !== data.slug)

  const budgetLinks = (() => {
    const cap = (slug: string) => parseInt(slug.replace('under-', ''), 10)
    if (!data.slug.startsWith('under-')) return []
    const bands = categories.filter(cat => cat.slug.startsWith('under-')).sort((a, b) => cap(a.slug) - cap(b.slug))
    const i = bands.findIndex(b => b.slug === data.slug)
    const links: { slug: string; lead: string; label: string }[] = []
    if (i > 0) links.push({ slug: bands[i - 1].slug, lead: 'Looking for something cheaper? See the', label: `best phones under $${cap(bands[i - 1].slug)}` })
    if (i >= 0 && i < bands.length - 1) links.push({ slug: bands[i + 1].slug, lead: 'Have more to spend? See the', label: `best phones under $${cap(bands[i + 1].slug)}` })
    return links
  })()

  return (
    <div className="cp-page">
      <Navbar />

      <div className="cp-main">
        <nav aria-label="Breadcrumb" className="cp-crumb">
          <Link href={ROUTES.home}>Home</Link>
          <span aria-hidden="true">/</span>
          <Link href={ROUTES.best}>Best phones</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{data.title}</span>
        </nav>

        <header className="cp-head">
          <h1 className="cp-h1">{categoryHeading(data, year)}</h1>

          <div className="cp-head-side">
            <p className="cp-lede">
              {lede || data.description}{' '}
              <a href="#methodology" data-nosnippet className="cp-ul">How we score</a>
            </p>
            {budgetLinks.length > 0 && (
              <p className="cp-budget">
                {budgetLinks.map((l, i) => (
                  <span key={l.slug}>
                    {i > 0 && ' '}
                    {l.lead} <Link href={ROUTES.category(l.slug)} className="cp-ul">{l.label}</Link>.
                  </span>
                ))}
              </p>
            )}
            <p data-nosnippet className="cp-facts">
              <span>Updated {updatedLabel}</span>
              <span><b>Top 10</b> ranked</span>
              <span>Limited phones per brand</span>
            </p>
            {top3.length >= 2 && (
              <Link href={ROUTES.comparePair(...top3.map(p => p.full_slug))} className="cp-cta">
                <Scale size={18} strokeWidth={1.5} aria-hidden="true" />
                Compare top {top3.length}
              </Link>
            )}
          </div>
        </header>

        {phones.length === 0 ? (
          <div className="cp-empty">
            <h2>No phones ranked yet</h2>
            <p>This list has no ranked phones right now. Try another ranking below.</p>
          </div>
        ) : (
          <div className="rk-list">
            {phones.map((phone, i) => (
              <Fragment key={phone.id}>
                <RankCard
                  phone={phone}
                  rank={phone.position ?? i + 1}
                  isBest={i === 0}
                  categoryLabel={label}
                  tradeOff={i === 0 ? tradeOff : null}
                  buy={buy[phone.id]}
                  onCompare={handleCompare}
                  isCompared={compareIds.includes(phone.id)}
                />
                {i === 4 && phones.length >= 7 && <AdSlot id="category-1" />}
                {i === 9 && phones.length >= 12 && <AdSlot id="category-2" />}
              </Fragment>
            ))}
          </div>
        )}

        {answers}

        <section id="methodology" className="cp-method">
          <h2 className="cp-h2">How we score {label.toLowerCase()}</h2>
          <p data-nosnippet className="cp-method-text">{data.description}</p>
          <p className="cp-note">
            Rankings use listed specifications, not hands-on testing, so real-world results can differ. No brand sponsors these rankings.
          </p>
          <Link href={ROUTES.methodology} className="cp-link">How we score</Link>
        </section>

        {phones.length > 0 && phones.length < 7 && <AdSlot id="category-1" />}

        {data.next_steps.length > 0 && (
          <section aria-label="Next steps" data-nosnippet className="cp-section">
            <h2 className="cp-h2">Where to next</h2>
            <div className="cp-pills">
              {cleanNextSteps(data.next_steps).map(step => (
                <Link
                  key={step.slot + step.href}
                  href={step.href}
                  onClick={() => trackNextStep(step.slot, step.href, 'category')}
                  className="cp-pill"
                >
                  {step.label}
                  <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
                </Link>
              ))}
            </div>
          </section>
        )}

        <section aria-label="More rankings" data-nosnippet className="cp-section">
          <h2 className="cp-h2">More rankings</h2>
          <ul className="cp-more">
            {otherCats.map(cat => (
              <li key={cat.slug}>
                <Link href={cat.path} className="cp-more-row">
                  <span>{cat.title}</span>
                  <ArrowRight size={20} strokeWidth={1.5} aria-hidden="true" />
                </Link>
              </li>
            ))}
            <li>
              <Link href={ROUTES.pick} className="cp-more-row">
                <span>Pick a phone for your budget</span>
                <ArrowRight size={20} strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </li>
            <li>
              <Link href={ROUTES.tradein} className="cp-more-row">
                <span>Trade-in value</span>
                <ArrowRight size={20} strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </li>
          </ul>
        </section>
        {guides}
      </div>

      <Footer />

      <CompareBar
        phones={comparePhones}
        onRemove={id => setComparePhones(prev => prev.filter(p => p.id !== id))}
        onClear={() => setComparePhones([])}
      />

      <style>{`
        .cp-page { min-height: 100vh; background: var(--bg); color: var(--text-1); }
        .cp-main { max-width: var(--max-w); margin: 0 auto; padding: 28px var(--page-px) 128px; }
        .cp-crumb { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; font-size: 14px; font-weight: 500; }
        .cp-crumb a { text-decoration: underline; text-decoration-thickness: 1.5px; text-underline-offset: 4px; }
        .cp-crumb a:hover { text-decoration-thickness: 3px; }

        .cp-head { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); gap: 32px 80px; align-items: end; padding: 72px 0 72px; }
        .cp-h1 { margin: 0; text-wrap: balance; font-family: var(--font-serif); font-weight: 800; font-size: clamp(44px, 7vw, 104px); line-height: 0.94; letter-spacing: -0.045em; }
        .cp-head-side { min-width: 0; }
        .cp-lede { margin: 0 0 16px; font-size: clamp(17px, 1.5vw, 19px); line-height: 1.55; font-weight: 500; }
        .cp-budget { margin: 0 0 16px; font-size: 15px; line-height: 1.6; color: var(--text-2); }
        .cp-ul { font-weight: 600; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
        .cp-facts { display: flex; flex-wrap: wrap; gap: 4px 20px; margin: 0 0 24px; font-size: 14px; color: var(--text-2); }
        .cp-facts b { color: var(--text-1); font-weight: 700; }
        .cp-cta { display: inline-flex; align-items: center; gap: 10px; height: 52px; padding: 0 28px; background: var(--text-1); color: #fff; border-radius: var(--r-full); font-size: 15px; font-weight: 600; white-space: nowrap; transition: background 160ms cubic-bezier(.22,1,.36,1); }
        .cp-cta:hover { background: #2C2C2C; }
        .cp-cta:active { transform: scale(.98); }

        .cp-h2 { margin: 0 0 24px; text-wrap: balance; font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: clamp(30px, 3.6vw, 48px); line-height: 1; letter-spacing: -0.035em; }
        .cp-section { margin-top: 96px; }
        .cp-link { display: inline-flex; font-size: 15px; font-weight: 600; border-bottom: 2px solid var(--text-1); padding-bottom: 2px; }
        .cp-empty { padding: 56px 0; border-top: 3px solid var(--text-1); }
        .cp-empty h2 { margin: 0 0 8px; font-family: var(--font-serif); font-weight: 600; font-size: 28px; letter-spacing: -0.03em; }
        .cp-empty p { margin: 0; font-size: 16px; color: var(--text-2); }

        /* Ranked list */
        .rk-list { border-top: 3px solid var(--text-1); }
        .rk { display: grid; grid-template-columns: 96px 128px minmax(0, 1fr); grid-template-areas: "rank img id" "rank img body"; column-gap: 32px; row-gap: 0; align-items: start; padding: 40px 0; border-bottom: 1px solid var(--border-hover); }
        .rk.is-best { grid-template-columns: 96px 208px minmax(0, 1fr); padding: 48px 0; }
        .rk-rank { grid-area: rank; font-family: var(--font-serif); font-weight: 800; font-size: clamp(56px, 6vw, 88px); line-height: 0.85; letter-spacing: -0.05em; font-variant-numeric: tabular-nums; }
        .rk-img { grid-area: img; display: flex; align-items: center; justify-content: center; aspect-ratio: 1 / 1; border-radius: 20px; background: var(--surface); color: var(--text-3); overflow: hidden; transition: background 160ms cubic-bezier(.22,1,.36,1); }
        .rk-img:hover { background: var(--surface-2); }
        .rk-img img { width: 78%; height: 88%; object-fit: contain; }
        .rk-id { grid-area: id; min-width: 0; }
        .rk-body { grid-area: body; min-width: 0; margin-top: 20px; }
        .rk-best { display: inline-flex; margin-bottom: 12px; padding: 5px 14px; border: 2px solid var(--text-1); border-radius: var(--r-full); font-size: 13px; font-weight: 700; }
        .rk-name { margin: 0 0 12px; font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: clamp(26px, 2.8vw, 38px); line-height: 1.02; letter-spacing: -0.035em; overflow-wrap: anywhere; }
        .rk.is-best .rk-name { font-size: clamp(34px, 4.4vw, 64px); line-height: 0.98; }
        .rk-name a:hover { text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: 6px; }
        .rk-sr { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
        .rk-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 16px; font-size: 14px; color: var(--text-2); }
        .rk-tier { display: inline-flex; align-items: center; gap: 8px; font-weight: 600; color: var(--text-1); }
        .rk-tier i { width: 8px; height: 8px; border-radius: 50%; }
        .rk-metric { padding: 2px 12px; font-size: 13px; font-weight: 700; color: var(--text-1); border: 1.5px solid var(--text-1); border-radius: var(--r-full); }
        .rk-summary { margin: 0; max-width: 62ch; font-size: 16px; line-height: 1.6; color: var(--text-2); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        .rk-why { margin: 12px 0 0; max-width: 62ch; font-size: 15px; line-height: 1.6; color: var(--text-2); }
        .rk-facts { list-style: none; margin: 16px 0 0; padding: 0; display: grid; gap: 10px; max-width: 62ch; }
        .rk-facts li { display: flex; gap: 12px; align-items: flex-start; font-size: 16px; line-height: 1.55; color: var(--text-1); }
        .rk-facts svg { flex-shrink: 0; margin-top: 3px; }
        .rk-trade { display: flex; gap: 10px; align-items: flex-start; max-width: 62ch; margin: 16px 0 0; padding-left: 16px; border-left: 3px solid var(--text-1); font-size: 15px; line-height: 1.55; color: var(--text-1); }
        .rk-trade svg { flex-shrink: 0; margin-top: 3px; }
        .rk-foot { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 16px 24px; margin-top: 24px; }
        .rk-price { font-family: var(--font-serif); font-weight: 700; font-size: 36px; line-height: 1; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
        .rk-actions { display: flex; flex-wrap: wrap; gap: 8px; }
        .rk-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 48px; padding: 0 24px; font-size: 15px; font-weight: 600; white-space: nowrap; color: var(--text-1); background: transparent; border: 2px solid var(--text-1); border-radius: var(--r-full); cursor: pointer; transition: background 160ms cubic-bezier(.22,1,.36,1), color 160ms cubic-bezier(.22,1,.36,1); }
        .rk-btn:hover { background: var(--text-1); color: #fff; }
        .rk-btn:active { transform: scale(.98); }
        .rk-btn.is-primary { color: #fff; background: var(--text-1); }
        .rk-btn.is-primary:hover { background: #2C2C2C; border-color: #2C2C2C; }
        .rk-btn.is-active { background: var(--surface); }
        .rk-btn.is-active:hover { background: var(--text-1); color: #fff; }

        /* Methodology */
        .cp-method { margin-top: 96px; padding-top: 32px; border-top: 3px solid var(--text-1); display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); gap: 16px 80px; align-items: start; }
        .cp-method .cp-h2 { grid-column: 1; grid-row: 1 / span 3; margin: 0; }
        .cp-method > :not(.cp-h2) { grid-column: 2; }
        .cp-method-text { margin: 0; max-width: 62ch; font-size: 17px; line-height: 1.7; color: var(--text-2); }
        .cp-note { margin: 0; max-width: 62ch; padding-left: 16px; border-left: 3px solid var(--text-1); font-size: 15px; line-height: 1.6; color: var(--text-1); }
        .cp-method .cp-link { justify-self: start; }

        /* Next steps + more rankings */
        .cp-pills { display: flex; flex-wrap: wrap; gap: 12px; }
        .cp-pill { display: inline-flex; align-items: center; gap: 8px; height: 48px; padding: 0 24px; border: 2px solid var(--text-1); border-radius: var(--r-full); font-size: 15px; font-weight: 600; transition: background 160ms cubic-bezier(.22,1,.36,1), color 160ms cubic-bezier(.22,1,.36,1); }
        .cp-pill:hover { background: var(--text-1); color: #fff; }
        .cp-pill:active { transform: scale(.98); }
        .cp-more { list-style: none; margin: 0; padding: 0; border-top: 3px solid var(--text-1); display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 64px; }
        .cp-more-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 20px 0; border-bottom: 1px solid var(--border-hover); font-family: var(--font-serif); font-weight: 600; font-size: 22px; line-height: 1.2; letter-spacing: -0.02em; transition: padding-left 220ms cubic-bezier(.22,1,.36,1); }
        .cp-more-row:hover { padding-left: 12px; }

        .cp-crumb a:focus-visible, .cp-ul:focus-visible, .cp-link:focus-visible, .cp-cta:focus-visible, .cp-pill:focus-visible, .cp-more-row:focus-visible,
        .rk-btn:focus-visible, .rk-img:focus-visible, .rk-name a:focus-visible { outline: 3px solid var(--text-1); outline-offset: 3px; }

        @media (max-width: 1023px) {
          .cp-head { grid-template-columns: minmax(0, 1fr); padding: 56px 0 56px; }
          .cp-method { grid-template-columns: minmax(0, 1fr); }
          .cp-method .cp-h2 { grid-row: auto; margin-bottom: 8px; }
          .cp-method > :not(.cp-h2) { grid-column: 1; }
          .rk { grid-template-columns: 72px 112px minmax(0, 1fr); column-gap: 24px; }
          .rk.is-best { grid-template-columns: 72px 160px minmax(0, 1fr); }
        }
        @media (max-width: 720px) {
          .cp-main { padding-bottom: 88px; }
          .cp-head { padding: 40px 0 40px; }
          .cp-section, .cp-method { margin-top: 72px; }
          .cp-more { grid-template-columns: minmax(0, 1fr); }
          .cp-cta { width: 100%; justify-content: center; }
          .rk, .rk.is-best { grid-template-columns: 40px 88px minmax(0, 1fr); grid-template-areas: "rank img id" "body body body"; column-gap: 16px; padding: 28px 0; }
          .rk.is-best { grid-template-columns: 40px 112px minmax(0, 1fr); }
          .rk-rank { font-size: 40px; }
          .rk-img { border-radius: 16px; }
          .rk-body { margin-top: 20px; }
          .rk-foot { flex-direction: column; align-items: stretch; }
          .rk-actions .rk-btn { flex: 1; padding: 0 12px; }
          .rk-price { font-size: 32px; }
        }
        @media (prefers-reduced-motion: reduce) { .rk-img, .rk-btn, .cp-cta, .cp-pill, .cp-more-row { transition: none; } .cp-more-row:hover { padding-left: 0; } }
      `}</style>
    </div>
  )
}

export default function CategoryPageClient(props: Props) {
  return (
    <Suspense fallback={null}>
      <CategoryPageContent {...props} />
    </Suspense>
  )
}