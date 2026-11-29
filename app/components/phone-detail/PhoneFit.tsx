import { formatPrice } from '@/lib/config'
import { tierLabel } from '@/lib/tiers'
import type { PhoneDetail } from '@/lib/types'

function joinList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? ''
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

function releaseAnswer(phone: PhoneDetail): string | null {
  const name = phone.display_name
  const date = phone.release_date_full ? new Date(phone.release_date_full) : null
  if (date && !Number.isNaN(date.getTime())) {
    const label = date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
    return date.getTime() > Date.now() ? `The ${name} is expected on ${label}.` : `The ${name} was released on ${label}.`
  }
  if (phone.release_year) {
    return phone.release_year > new Date().getFullYear()
      ? `The ${name} is expected in ${phone.release_year}.`
      : `The ${name} was released in ${phone.release_year}.`
  }
  return null
}

function priceAnswer(phone: PhoneDetail): string | null {
  if (!phone.price_usd || phone.price_usd <= 0 || phone.price_basis === 'placeholder') return null
  return `Specmob tracks the ${phone.display_name} from ${formatPrice(phone.price_usd)}, the lowest recorded price across its storage options. Prices vary by region and retailer.`
}

function worthAnswer(phone: PhoneDetail): string | null {
  if (phone.overall_score == null) return null
  const tier = tierLabel(phone.tier)
  const score = `It has a Smart Score of ${phone.overall_score.toFixed(1)}/10${tier ? `, rated against other ${tier.toLowerCase()} phones` : ''}.`
  return phone.insights?.summary ? `${score} ${phone.insights.summary}` : score
}

/** "Who should buy" copy. Shown inside the review, above Strengths / Weaknesses. */
export function WhoShouldBuy({ phone }: { phone: PhoneDetail }) {
  const bestFor = phone.insights?.best_for ?? []
  const notFor = phone.insights?.not_for_if ?? null

  if (!bestFor.length && !notFor) return null

  return (
    <div className="pp-who" style={{ margin: '32px 0 8px' }}>
      <h3 className="pp-h2 is-sm">Who should buy the {phone.name}</h3>
      {bestFor.length > 0 && <p className="pp-lede">Choose it if you want {joinList(bestFor)}.</p>}
      {notFor && <p className="pp-lede" style={{ marginTop: 10 }}>Skip it if {notFor}.</p>}
    </div>
  )
}

/** True when ReviewSection shows the full review (and so renders WhoShouldBuy itself). */
export function reviewShowsWho(phone: PhoneDetail): boolean {
  return !!(phone.analysis && phone.analysis.reasoning?.trim())
}

export default function PhoneFit({ phone }: { phone: PhoneDetail }) {
  const bestFor = phone.insights?.best_for ?? []
  const notFor = phone.insights?.not_for_if ?? null
  const whoInReview = reviewShowsWho(phone)

  const answers = [
    { q: `Is the ${phone.display_name} worth buying?`, a: worthAnswer(phone) },
    { q: `How much does the ${phone.display_name} cost?`, a: priceAnswer(phone) },
    { q: `When was the ${phone.display_name} released?`, a: releaseAnswer(phone) },
  ].filter((x): x is { q: string; a: string } => !!x.a)

  const showWho = !whoInReview && (bestFor.length > 0 || !!notFor)

  if (!showWho && !answers.length) return null

  return (
    <section className="pp-sec" aria-label={`Questions about the ${phone.display_name}`}>
      {showWho && (
        <>
          <h2 className="pp-h2 is-sm">Who should buy the {phone.name}</h2>
          {bestFor.length > 0 && <p className="pp-lede">Choose it if you want {joinList(bestFor)}.</p>}
          {notFor && <p className="pp-lede" style={{ marginTop: 10 }}>Skip it if {notFor}.</p>}
        </>
      )}

      {answers.length > 0 && (
        <div style={{ marginTop: showWho ? 32 : 0 }}>
          {answers.map(({ q, a }) => (
            <div key={q} style={{ marginBottom: 18 }}>
              <h3 className="pp-label">{q}</h3>
              <p className="pp-lede">{a}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
