import Link from 'next/link'
import GuideCards from '@/app/components/guide/GuideCards'
import JsonLd from '@/app/components/JsonLd'
import { buildFaqPage } from '@/lib/structuredData'
import { formatUsd } from '@/lib/price'
import { getBrandInfo } from '@/lib/brandData'
import type { BrandDetail } from '@/lib/types'

export default function BrandGuide({ stats }: { stats: BrandDetail }) {
  const { brand, price_range: { min, max, avg }, latest_phone: latest, top_phones: top, total_phones: total } = stats
  const info = getBrandInfo(stats.brand_slug)

  const faq = [
    min != null && max != null && {
      q: `How much do ${brand} phones cost?`,
      a: `The ${brand} phones we track run from ${formatUsd(min)} to ${formatUsd(max)}${avg != null ? `, with an average of ${formatUsd(avg)}` : ''}. Prices change by region and storage size, so check the phone's page before you order.`,
    },
    latest && {
      q: `What is the newest ${brand} phone?`,
      a: `The latest model in our list is the ${latest.display_name}${stats.latest_year ? `, from ${stats.latest_year}` : ''}.`,
    },
    info && {
      q: `What software do ${brand} phones run?`,
      a: `${brand} phones run ${info.os.replace(' · ', ' with ')}. Update support differs between models, so check the one you plan to buy.`,
    },
    top[0] && {
      q: `Which ${brand} phone is rated highest?`,
      a: `The ${top[0].display_name} is at the top of our ${brand} list. Scores compare a phone with others in its price tier, so a high-scoring budget phone is not equal to a flagship.`,
    },
  ].filter((x): x is { q: string; a: string } => !!x)

  return (
    <>
      <section aria-labelledby="brand-choose" className="bg">
        <h2 id="brand-choose">How to choose a {brand} phone</h2>
        <div className="bg-prose">
          <p>
            Start with your budget, then decide what you use most. We track {total} {brand} models, and many of them are older.
            A recent mid-range phone can suit you better than an old flagship at the same price, especially if you care about software updates.
          </p>
          <p>
            Once you have two or three names, <Link href="/compare">put them side by side</Link>. If you only know your budget,
            {' '}<Link href="/pick">the phone picker</Link> will give you a shortlist from every brand.
          </p>
        </div>
        {faq.length > 0 && (
          <>
            <h2>{brand} questions</h2>
            <div className="bg-qa">
              {faq.map(x => (
                <div key={x.q}>
                  <h3>{x.q}</h3>
                  <p>{x.a}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
      {faq.length >= 3 && <JsonLd data={buildFaqPage(faq)} />}
      <GuideCards title="Buying guides" slugs={['how-much-should-you-spend-on-a-phone', 'how-to-read-a-phone-spec-sheet', 'last-years-flagship-or-this-years-phone']} />
      <style>{`
        .bg { margin-top: 72px; }
        .bg h2 { margin: 0 0 20px; padding-bottom: 14px; border-bottom: 3px solid var(--text-1); font-family: var(--font-serif); font-size: clamp(24px, 2.8vw, 36px); letter-spacing: -0.03em; }
        .bg-prose, .bg-qa { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr)); column-gap: 64px; }
        .bg-prose { margin-bottom: 40px; }
        .bg p { margin: 0 0 16px; font-size: 16px; line-height: 1.7; text-wrap: pretty; }
        .bg-prose a { text-decoration: underline; text-underline-offset: 3px; font-weight: 600; }
        .bg h3 { margin: 8px 0; font-size: 17px; }
      `}</style>
    </>
  )
}
