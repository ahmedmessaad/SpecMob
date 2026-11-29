import { SectionHeading } from './HomeSections'
import PhoneCard from '@/app/components/PhoneCard'
import type { Phone } from '@/lib/types'

export function MostViewed({ phones }: { phones: Phone[] }) {
  if (!phones.length) return null

  return (
    <section aria-labelledby="most-viewed" className="home-section home-most-viewed" style={{ maxWidth: 'var(--max-w)', margin: '0 auto', paddingLeft: 'var(--page-px)', paddingRight: 'var(--page-px)' }}>
      <SectionHeading id="most-viewed" title="Phones people are looking at" sub="The models getting the most attention this week" />
      <div className="home-phone-rail">
        {phones.map(phone => (
          <div key={phone.id} className="home-phone-item">
            <PhoneCard phone={phone} prefetch={false} />
          </div>
        ))}
      </div>
      <style>{`
        .home-most-viewed { padding-top:84px; }
        .home-phone-rail { display:flex; gap:24px; overflow-x:auto; padding-bottom:8px; scroll-snap-type:x mandatory; scrollbar-width:thin; scrollbar-color:var(--border-hover) transparent; }
        .home-phone-item { flex:0 0 210px; min-width:0; scroll-snap-align:start; }
        @media(max-width:720px) { .home-most-viewed { padding-top:62px; } .home-phone-rail { gap:16px; } .home-phone-item { flex-basis:172px; } }
      `}</style>
    </section>
  )
}
