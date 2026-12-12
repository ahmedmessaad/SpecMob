import type { FaqItem } from '@/lib/phoneCopy'
import type { PhoneDetail } from '@/lib/types'

import GuideCards from '@/app/components/guide/GuideCards'

function guideSlugs(phone: PhoneDetail): string[] {
  const slugs: string[] = []
  if (phone.is_foldable) slugs.push('are-foldable-phones-worth-it')
  if ((phone.fast_charging_w ?? 0) >= 45) slugs.push('fast-charging-explained')
  if ((phone.refresh_rate_hz ?? 0) >= 90) slugs.push('oled-lcd-and-refresh-rate-explained')
  if (phone.main_camera_mp) slugs.push('choose-a-phone-camera-by-what-you-shoot')
  slugs.push('how-to-read-a-phone-spec-sheet', 'what-a-smart-score-means', 'how-much-should-you-spend-on-a-phone')
  return slugs
}

export default function PhoneFaq({ phone, items }: { phone: PhoneDetail; items: FaqItem[] }) {
  return (
    <>
      {items.length >= 3 && (
        <section aria-labelledby="phone-faq" className="pp-sec">
          <h2 id="phone-faq" className="pp-h2 is-sm">{phone.display_name}: quick answers</h2>
          <div className="pp-qa">
            {items.map(item => (
              <div key={item.q}>
                <h3>{item.q}</h3>
                <p>{item.a}</p>
              </div>
            ))}
          </div>
        </section>
      )}
      <GuideCards title="Before you buy" slugs={guideSlugs(phone)} />
    </>
  )
}
