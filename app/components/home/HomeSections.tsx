import Link from 'next/link'
import { ArrowRight, Smartphone } from 'lucide-react'
import { ROUTES } from '@/lib/config'
import BrandMark from '@/app/components/home/BrandMark'
import type { BestHubTile, ComparePair, FilterStats, HomeBrandItem } from '@/lib/types'

const wrap: React.CSSProperties = { maxWidth: 'var(--max-w)', marginLeft: 'auto', marginRight: 'auto', paddingLeft: 'var(--page-px)', paddingRight: 'var(--page-px)' }

export function SectionHeading({ id, title, sub, href, hrefLabel }: { id: string; title: string; sub?: string; href?: string; hrefLabel?: string }) {
  return (
    <div className="home-sh">
      <div>
        <h2 id={id} className="home-h2">{title}</h2>
        {sub && <p className="home-sub">{sub}</p>}
      </div>
      {href && hrefLabel && (
        <Link href={href} className="home-link">
          {hrefLabel} <ArrowRight size={16} strokeWidth={1.5} />
        </Link>
      )}
    </div>
  )
}

// Shown as a floor ("1,900+") because the catalog keeps growing; bump it when the count passes the next hundred.
const CATALOG_COUNT_LABEL = '1,900+'

export function TrustStrip({ stats }: { stats: FilterStats | null }) {
  return (
    <div className="home-trust" style={wrap}>
      {stats && <span><b>{CATALOG_COUNT_LABEL}</b> phones</span>}
      {stats && <span><b>{stats.total_brands}</b> brands</span>}
      <span>Scored within each price tier</span>
      <Link href={ROUTES.methodology} className="home-link home-trust-link">How we score</Link>
    </div>
  )
}

export function BestTiles({ tiles }: { tiles: BestHubTile[] }) {
  if (!tiles.length) return null
  return (
    <section aria-labelledby="best-tiles" className="home-section" style={wrap}>
      <SectionHeading id="best-tiles" title="Best phones by what matters" sub="Ranked lists built from listed specs" href={ROUTES.best} hrefLabel="All rankings" />
      <ul className="home-index">
        {tiles.slice(0, 6).map(tile => {
          const top = tile.top_phone
          return (
            <li key={tile.slug}>
              <Link href={tile.path} prefetch={false} className="home-idx">
                <span className="home-idx-title">{tile.title}</span>
                <span className="home-idx-top">
                  <span className="home-idx-img">
                    {top?.main_image_url
                      ? <img src={top.main_image_url} alt="" loading="lazy" decoding="async" />
                      : <Smartphone size={20} strokeWidth={1} />}
                  </span>
                  <span className="home-idx-text">
                    <b>{top ? top.display_name : `${tile.ranked_count} ranked`}</b>
                    <small>{top ? `Number 1 of ${tile.ranked_count}` : 'Ranked'}</small>
                  </span>
                </span>
                <ArrowRight size={24} strokeWidth={1.5} className="home-idx-arrow" aria-hidden="true" />
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export function MostComparedSets({ pairs }: { pairs: ComparePair[] }) {
  if (!pairs.length) return null
  return (
    <section aria-labelledby="most-compared" className="home-section" style={wrap}>
      <SectionHeading id="most-compared" title="Most compared" sub="What other people are putting side by side" />
      <ul className="home-pairs">
        {pairs.slice(0, 6).map(pair => (
          <li key={pair.path}>
            <Link href={pair.path} prefetch={false} className="home-pair">
              <span className="home-pair-imgs">
                {pair.phones.map(p => (
                  <span key={p.id} className="home-pair-img">
                    {p.main_image_url
                      ? <img src={p.main_image_url} alt="" loading="lazy" decoding="async" />
                      : <Smartphone size={16} strokeWidth={1} />}
                  </span>
                ))}
              </span>
              <span className="home-pair-names">{pair.phones.map(p => p.display_name).join(' vs ')}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="home-sub" style={{ marginTop: 32 }}>
        Compare up to three phones at once, with a verdict.{' '}
        <Link href={ROUTES.compare} className="home-ul">Build your own</Link>
      </p>
    </section>
  )
}

export function BrandsRow({ brands }: { brands: HomeBrandItem[] }) {
  const unique = Array.from(new Map(brands.map(b => [b.brand_slug, b])).values())
  if (!unique.length) return null
  return (
    <section aria-labelledby="brands-row" className="home-section" style={wrap}>
      <SectionHeading id="brands-row" title="Shop by brand" href={ROUTES.brands} hrefLabel="All brands" />
      <ul className="home-brands">
        {unique.slice(0, 10).map(b => (
          <li key={b.brand_slug}>
            <Link href={b.path} prefetch={false} className="home-brand brand-host">
              <BrandMark slug={b.brand_slug} name={b.brand} size={24} />
              <span className="home-brand-name">
                {b.brand}
                <sup>{b.phone_count}</sup>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function TradeInBanner() {
  return (
    <section aria-labelledby="trade-in" className="home-tradein-band">
      <div className="home-tradein" style={wrap}>
        <h2 id="trade-in" className="home-tradein-h">Got an old phone? See what it&apos;s worth</h2>
        <div className="home-tradein-side">
          <p>Rate its screen, body and battery and get an estimated range in under a minute, then see what that value buys.</p>
          <Link href={ROUTES.tradein} className="home-btn">Get my estimate</Link>
        </div>
      </div>
    </section>
  )
}

export const HOME_CSS = `
  .home-section { padding-top: 120px; }
  .home-sh { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px 32px; flex-wrap: wrap; margin-bottom: 32px; }
  .home-h2 { text-wrap: balance; font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: clamp(24px, 2.6vw, 36px); line-height: 1.05; letter-spacing: -0.03em; color: var(--text-1); margin: 0; }
  .home-sub { font-size: 16px; line-height: 1.55; color: var(--text-2); margin: 12px 0 0; }
  .home-link { display: inline-flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 600; color: var(--text-1); border-bottom: 2px solid var(--text-1); padding-bottom: 2px; }
  .home-ul { color: var(--text-1); font-weight: 600; text-decoration: underline; text-underline-offset: 4px; }
  .home-link:focus-visible, .home-idx:focus-visible, .home-pair:focus-visible, .home-brand:focus-visible, .home-btn:focus-visible, .home-card:focus-visible { outline: 3px solid var(--text-1); outline-offset: 3px; }

  .home-trust { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 32px; padding-top: 20px; padding-bottom: 20px; font-size: 14px; color: var(--text-2); }
  .home-trust b { font-weight: 700; color: var(--text-1); font-variant-numeric: tabular-nums; }
  .home-trust-link { margin-left: auto; font-size: 14px; }

  .home-index { list-style: none; margin: 0; padding: 0; border-top: 3px solid var(--text-1); }
  .home-idx { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr) 24px; align-items: center; gap: 32px; padding: 20px 0; border-bottom: 1px solid var(--border-hover); transition: padding-left 220ms cubic-bezier(.22,1,.36,1); }
  .home-idx:hover { padding-left: 12px; }
  .home-idx-title { font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: clamp(22px, 2.6vw, 38px); line-height: 1.05; letter-spacing: -0.03em; color: var(--text-1); }
  .home-idx-top { display: flex; align-items: center; gap: 16px; min-width: 0; }
  .home-idx-img { width: 64px; height: 64px; flex-shrink: 0; border-radius: 16px; background: var(--surface); display: flex; align-items: center; justify-content: center; overflow: hidden; color: var(--text-3); }
  .home-idx-img img { width: 82%; height: 82%; object-fit: contain; }
  .home-idx-text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .home-idx-text b { font-size: 16px; font-weight: 600; color: var(--text-1); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .home-idx-text small { font-size: 13px; color: var(--text-2); }
  .home-idx-arrow { color: var(--text-1); }

  .home-pairs { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px 64px; }
  .home-pair { display: flex; align-items: center; gap: 16px; padding: 8px 0; }
  .home-pair-imgs { display: flex; flex-shrink: 0; }
  .home-pair-img { width: 56px; height: 56px; border-radius: 16px; background: var(--surface); border: 3px solid var(--bg); display: flex; align-items: center; justify-content: center; overflow: hidden; margin-left: -12px; color: var(--text-3); }
  .home-pair-img:first-child { margin-left: 0; }
  .home-pair-img img { width: 80%; height: 80%; object-fit: contain; }
  .home-pair-names { font-family: var(--font-serif); font-weight: 600; font-size: 20px; line-height: 1.2; letter-spacing: -0.02em; color: var(--text-1); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .home-pair:hover .home-pair-names { text-decoration: underline; text-underline-offset: 4px; }

  .home-brands { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 8px 32px; }
  .home-brand { display: inline-flex; align-items: center; gap: 14px; font-family: var(--font-serif); font-weight: 600; font-stretch: 85%; font-size: clamp(28px, 3.2vw, 44px); line-height: 1.1; letter-spacing: -0.035em; color: var(--text-1); }
  .home-brand sup { margin-left: 6px; font-family: var(--font-sans); font-size: 14px; font-weight: 500; letter-spacing: 0; color: var(--text-3); font-variant-numeric: tabular-nums; vertical-align: top; position: relative; top: 0.6em; }
  .home-brand:hover .home-brand-name { text-decoration: underline; text-decoration-thickness: 4px; text-underline-offset: 8px; }
  .home-brand { --bm: clamp(22px, 2.4vw, 32px); }
  .home-brand .brand-mark { height: var(--bm) !important; width: calc(var(--bm) * 3.6) !important; max-width: none !important; object-position: left center; }

  .home-tradein-band { margin-top: 120px; border-top: 2px solid var(--text-1); color: var(--text-1); }
  .home-tradein { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 48px; align-items: end; padding-top: 72px; padding-bottom: 96px; }
  .home-tradein-h { text-wrap: balance; font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: clamp(28px, 3.2vw, 44px); line-height: 1.05; letter-spacing: -0.035em; margin: 0; }
  .home-tradein-side p { font-size: 17px; line-height: 1.55; color: rgba(18,18,18,.76); margin: 0 0 24px; max-width: 28rem; }
  .home-btn { display: inline-flex; align-items: center; justify-content: center; height: 52px; padding: 0 32px; background: var(--text-1); color: #fff; border-radius: var(--r-full); font-size: 15px; font-weight: 600; transition: background 160ms cubic-bezier(.22,1,.36,1); }
  .home-btn:hover { background: #2C2C2C; }
  .home-btn:active { transform: scale(.98); }

  .home-card { transition: background 160ms cubic-bezier(.22,1,.36,1); }
  .home-card:hover { background: var(--surface-2); }

  @media (max-width: 1023px) { .home-pairs { grid-template-columns: minmax(0, 1fr); } .home-tradein { grid-template-columns: minmax(0, 1fr); gap: 32px; } }
  @media (max-width: 720px) {
    .home-section { padding-top: 88px; }
    .home-idx { grid-template-columns: minmax(0, 1fr) 24px; gap: 12px 16px; padding: 20px 0; }
    .home-idx-top { grid-column: 1; grid-row: 2; }
    .home-idx-title { grid-column: 1; }
    .home-idx-arrow { grid-column: 2; grid-row: 1 / span 2; }
    .home-tradein-band { margin-top: 88px; }
    .home-tradein { padding-top: 64px; padding-bottom: 64px; }
    .home-btn { width: 100%; }
    .home-trust-link { margin-left: 0; }
  }
  @media (prefers-reduced-motion: reduce) { .home-idx, .home-btn, .home-card { transition: none; } .home-idx:hover { padding-left: 0; } }
`
