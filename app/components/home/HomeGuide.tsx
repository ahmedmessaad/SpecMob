import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { ROUTES } from '@/lib/config'
import { DEFAULT_DIAL_VALUE, PRICE_TIERS, tierRangeText } from '@/lib/priceTiers'
import { SectionHeading } from './HomeSections'

const wrap: React.CSSProperties = { maxWidth: 'var(--max-w)', marginLeft: 'auto', marginRight: 'auto', paddingLeft: 'var(--page-px)', paddingRight: 'var(--page-px)' }

const pickFor = (id: string) => `${ROUTES.pick}?budget=${DEFAULT_DIAL_VALUE}&p=${id}`

const HOW_STEPS = [
  { title: 'You set a budget', body: 'The dial is a ceiling, not a target. We look at phones from 90% of that price up to 5% over it, because the same phone costs a little different from one region to the next. Phones above your number are flagged so you always know.' },
  { title: 'You say what matters', body: 'Choose up to three priorities such as camera, battery or gaming, or skip this and get our pick for the best all-round phone at the price. Strict needs like a foldable screen filter the list; the rest shift the order.' },
  { title: 'We pick, and explain', body: 'Every phone gets a Smart Score from its listed specs, measured against the phones in its own price tier. The top result is our pick, and each of the five shows a one-line reason and the trade-off you accept by choosing it.' },
]

const PRIORITY_GUIDE = [
  { id: 'camera', name: 'Camera', body: 'Favors phones with strong main sensors, a useful ultra-wide and zoom, and reliable image processing. Best for people who shoot photos and video more than they game.' },
  { id: 'battery', name: 'Battery life', body: 'Favors large batteries paired with efficient chips and screens, so the phone reaches the evening with charge left.' },
  { id: 'performance', name: 'Performance', body: 'Favors current chipsets and enough memory that apps open fast and stay smooth for years, not just on day one.' },
  { id: 'gaming', name: 'Gaming', body: 'Favors sustained speed, high refresh rate screens and good cooling, because games stress a phone for much longer than everyday apps do.' },
  { id: 'display', name: 'Display', body: 'Favors bright, sharp, smooth screens that stay readable outdoors and comfortable to look at in the dark.' },
  { id: 'value', name: 'Best value', body: 'Favors the most hardware per dollar. It is the right choice when every dollar counts and you do not want to pay for extras you will not use.' },
]

export const HOME_FAQ = [
  { q: 'How does Specmob pick a phone?', a: 'You set a budget and, if you like, up to three priorities. We then take every phone priced from 90% of your budget to 5% above it, rank them by Smart Score with a bonus for priorities you chose, and show the best one as our pick. The full top 5 is on the Pick a phone page.' },
  { q: 'What is the Smart Score?', a: 'The Smart Score rates a phone from its listed specifications, such as performance, display, camera and battery. It is measured within the phone\'s price tier, so a $300 phone is judged against other $300 phones, not against a $1,200 flagship. For that reason scores are not comparable across tiers.' },
  { q: 'Can a brand pay to be picked?', a: 'No. There are no sponsored picks. Rankings come from specs only, and affiliate links never change a result. Every brand is scored the same way, and no brand can take more than two of the five slots in a top 5.' },
  { q: 'Why do some picks cost a little more than my budget?', a: 'Prices differ by country and retailer, so we allow a 5% margin above your budget. A phone in that margin is clearly marked as slightly over budget, and the exact price you see always comes from the lowest checked variant.' },
  { q: 'Which currency are prices shown in?', a: 'US dollars, so phones stay comparable wherever you are. When a retailer in your region lists a local price, it appears on the buy button for that retailer.' },
  { q: 'Do I need to know phone specs to use Specmob?', a: 'No. Pick a budget and the things you care about in plain words, and we translate that into specs. If you want the detail, every phone page lists its full specifications and every pick links to it.' },
  { q: 'Can I compare more than two phones?', a: 'Yes, up to three at once, with a verdict that explains which one wins and why. Start from any pick or from the compare page.' },
]

export function HowPicksWork() {
  return (
    <section aria-labelledby="how-picks" className="home-section" style={wrap}>
      <SectionHeading id="how-picks" title="How we pick your phone" sub="Three steps, no spec sheet required" href={ROUTES.methodology} hrefLabel="Full method" />
      <ol className="hg-steps">
        {HOW_STEPS.map((s, i) => (
          <li key={s.title}>
            <span className="hg-n" aria-hidden="true">{i + 1}</span>
            <div>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function PicksByBudget() {
  return (
    <section aria-labelledby="picks-budget" className="home-section" style={wrap}>
      <SectionHeading id="picks-budget" title="Top picks by price tier" sub="Phones are scored against others at the same price, so every tier has its own winners" href={ROUTES.pick} hrefLabel="Pick a phone" />
      <ul className="hg-tiers">
        {PRICE_TIERS.slice().reverse().map(t => (
          <li key={t.id}>
            <Link href={`${ROUTES.pick}?tier=${t.id}`} prefetch={false} className="hg-tier">
              <span className="hg-tier-name">{t.name}</span>
              <span className="hg-tier-range">{tierRangeText(t)}</span>
              <span className="hg-tier-body">{t.blurb}</span>
              <span className="hg-tier-ex">Typical phones: {t.examples}</span>
              <span className="hg-tier-go">See picks <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" /></span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function PicksByPriority() {
  return (
    <section aria-labelledby="picks-priority" className="home-section" style={wrap}>
      <SectionHeading id="picks-priority" title="What do you want from your phone?" sub={`Each link shows our picks around $${DEFAULT_DIAL_VALUE}. Change the budget once you are there.`} href={ROUTES.best} hrefLabel="All top picks" />
      <div className="hg-prios">
        {PRIORITY_GUIDE.map(p => (
          <article key={p.id}>
            <h3>{p.name}</h3>
            <p>{p.body}</p>
            <Link href={pickFor(p.id)} prefetch={false} className="home-ul">See {p.name.toLowerCase()} picks</Link>
          </article>
        ))}
      </div>
    </section>
  )
}

export function HomeFaq() {
  return (
    <section aria-labelledby="home-faq" className="home-section" style={wrap}>
      <SectionHeading id="home-faq" title="Questions about our picks" />
      <dl className="hg-faq">
        {HOME_FAQ.map(item => (
          <div key={item.q}>
            <dt>{item.q}</dt>
            <dd>{item.a}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export const HOME_GUIDE_CSS = `
  .hg-steps { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:0 34px; margin:0; padding:22px 0 0; list-style:none; border-top:1px solid var(--border-hover); }
  .hg-steps li { display:grid; grid-template-columns:24px minmax(0,1fr); gap:10px; align-content:start; padding:4px 0 18px; }
  .hg-n { color:var(--text-3); font-size:13px; line-height:1.5; font-variant-numeric:tabular-nums; }
  .hg-steps h3,.hg-prios h3 { margin:0 0 7px; color:var(--text-1); font-size:17px; font-weight:600; line-height:1.25; letter-spacing:-.025em; }
  .hg-steps p,.hg-prios p { max-width:52ch; margin:0; color:var(--text-3); font-size:14px; line-height:1.6; }

  .hg-tiers { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:0 24px; margin:0; padding:0; list-style:none; border-top:1px solid var(--border-hover); }
  .hg-tier { display:grid; align-content:start; gap:7px; height:100%; padding:17px 0 20px; border-bottom:1px solid var(--border); color:var(--text-1); }
  .hg-tier-name { font-size:17px; font-weight:600; line-height:1.2; letter-spacing:-.025em; }
  .hg-tier-range { color:var(--text-1); font-size:13px; font-weight:600; font-variant-numeric:tabular-nums; }
  .hg-tier-body { color:var(--text-3); font-size:13px; line-height:1.5; }
  .hg-tier-ex { color:var(--text-3); font-size:12px; line-height:1.45; }
  .hg-tier-go { display:inline-flex; align-items:center; gap:5px; margin-top:3px; color:var(--text-1); font-size:13px; font-weight:600; text-decoration:underline; text-decoration-thickness:2px; text-underline-offset:4px; }
  .hg-tier:hover .hg-tier-go { text-decoration:underline; text-underline-offset:3px; }

  .hg-prios { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:26px 34px; margin:0; padding:20px 0 0; border-top:1px solid var(--border-hover); }
  .hg-prios article { display:grid; gap:4px; align-content:start; }
  .hg-prios .home-ul { margin-top:6px; font-size:13px; }

  .hg-faq { margin:0; border-top:1px solid var(--border-hover); }
  .hg-faq > div { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1.4fr); gap:16px 48px; padding:18px 0; border-bottom:1px solid var(--border); }
  .hg-faq dt { color:var(--text-1); font-size:15px; font-weight:600; line-height:1.4; }
  .hg-faq dd { margin:0; color:var(--text-3); font-size:14px; line-height:1.6; }

  @media(max-width:1100px) { .hg-tiers { grid-template-columns:repeat(3,minmax(0,1fr)); } .hg-prios { grid-template-columns:repeat(2,minmax(0,1fr)); } }
  @media(max-width:720px) {
    .hg-steps { grid-template-columns:minmax(0,1fr); gap:0; }
    .hg-steps li { padding:15px 0; }
    .hg-tiers { grid-template-columns:repeat(2,minmax(0,1fr)); gap:0 18px; }
    .hg-prios { grid-template-columns:minmax(0,1fr); gap:22px; }
    .hg-faq > div { grid-template-columns:minmax(0,1fr); gap:6px; }
  }
`
