import { tierLabel } from '@/lib/tiers'
import type { PhoneDetail } from '@/lib/types'

function joinList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? ''
  const head = items.slice(0, -1).join(', ')
  const link = items.some(i => i.includes(' and ')) ? ', plus' : ' and'
  return `${head}${link} ${items[items.length - 1]}`
}

export function WhoShouldBuy({ phone }: { phone: PhoneDetail }) {
  const bestFor = phone.insights?.best_for ?? []
  const notFor = phone.insights?.not_for_if ?? null
  const score = phone.overall_score
  const tier = tierLabel(phone.tier)

  if (!bestFor.length && !notFor && score == null) return null

  return (
    <div style={{ marginBottom: 32 }}>
      <h3 className="pp-h2 is-sm">Is the {phone.display_name} worth buying?</h3>
      <p className="pp-lede">
        {bestFor.length > 0 && `Choose it if you want ${joinList(bestFor)}. `}
        {notFor && `Skip it if ${notFor}. `}
        {score != null && `It has a Smart Score of ${score.toFixed(1)}/10${tier ? `, rated against other ${tier.toLowerCase()} phones` : ''}.`}
      </p>
    </div>
  )
}

/** Fallback for phones without a written review; ReviewSection renders WhoShouldBuy otherwise. */
export default function PhoneFit({ phone }: { phone: PhoneDetail }) {
  if (phone.analysis?.reasoning?.trim()) return null
  return (
    <section className="pp-sec">
      <WhoShouldBuy phone={phone} />
    </section>
  )
}
