import JsonLd from '@/app/components/JsonLd'
import { buildFaqPage } from '@/lib/structuredData'

const CHECKS = [
  { title: 'Software updates', body: 'A phone is only as good as the years of security patches it still gets. Two phones with the same chip can age very differently if one is supported for seven years and the other for three. Check the update promise before the spec sheet.' },
  { title: 'Battery and charging together', body: 'Battery size alone is misleading. A large battery with slow charging can be more annoying than a medium battery that tops up in 30 minutes. Look at capacity, charging speed and whether the phone ships with a charger.' },
  { title: 'Display type and refresh rate', body: 'OLED screens give deeper blacks and better outdoor visibility than most LCDs, and 90Hz or 120Hz makes scrolling noticeably smoother. Peak brightness matters if you use the phone in sunlight.' },
  { title: 'Storage you cannot add later', body: 'Many phones have no memory card slot. If you shoot a lot of video or keep offline media, the larger storage variant is often the better buy than a faster chip.' },
  { title: 'Network bands for your country', body: 'Phones sold in one region can lack bands used by carriers in another. If you are importing a model, confirm 5G and LTE band support for your carrier first.' },
]

const MISTAKES = [
  { title: 'Buying for the peak spec', body: 'A chipset that wins a benchmark but throttles in ten minutes of gaming is not faster in daily life. Sustained performance matters more than a peak score.' },
  { title: 'Counting megapixels', body: 'Camera quality comes from the sensor size, lens and image processing, not the megapixel number. A 12MP flagship often beats a 108MP budget phone.' },
  { title: 'Ignoring the price tier', body: 'A phone that looks weak next to a flagship may be the best phone at its own price. That is why we score each phone against its tier.' },
  { title: 'Waiting for the perfect moment', body: 'There is always a new model coming. If your phone no longer meets your needs, the right time to buy is when a pick fits your budget, not when the next release lands.' },
]

export const PICK_FAQ = [
  { q: 'How many phones do I get?', a: 'Five, ranked. The first is our pick, and the other four are strong alternatives, each with its own reason and trade-off.' },
  { q: 'Is the budget a limit or a target?', a: 'A limit. We look at phones from 90% of your budget up to 5% above it. If nothing fits we widen the lower edge once, to 85%, and tell you. The upper edge never moves.' },
  { q: 'What if I choose no priorities?', a: 'You still get a ranked top 5. Without priorities we rank by overall Smart Score within your price range.' },
  { q: 'Why are some priorities strict?', a: 'Some needs, like a foldable form factor, are all or nothing. Phones without them cannot satisfy you, so they are left out. Softer priorities such as camera or battery change the order instead.' },
  { q: 'Can I choose a price tier instead of a number?', a: 'Yes. Pick Budget, Mid-Range, Upper Mid-Range, Flagship or Ultra Flagship in the how it works section below, and we show picks for that whole range.' },
  { q: 'Do sponsors or affiliate links change my picks?', a: 'No. Picks come from specs only. No brand can buy a place in a top 5.' },
]

export default function PickGuide() {
  return (
    <section className="pk-guide" aria-labelledby="pick-guide">
      <JsonLd data={buildFaqPage(PICK_FAQ)} />

      <h2 id="pick-guide">Before you buy your pick</h2>
      <p className="pk-lead">
        A pick tells you which phone fits your budget and priorities. These are the things worth confirming before you pay, whichever phone you choose.
      </p>

      <div className="pk-gcols">
        <div>
          <h3 className="pk-gh">Five things to check</h3>
          <ol className="pk-glist">
            {CHECKS.map(i => (
              <li key={i.title}>
                <h4>{i.title}</h4>
                <p>{i.body}</p>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <h3 className="pk-gh">Common mistakes</h3>
          <ol className="pk-glist">
            {MISTAKES.map(i => (
              <li key={i.title}>
                <h4>{i.title}</h4>
                <p>{i.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <h3 className="pk-gh pk-gh-wide">Questions about your picks</h3>
      <dl className="pk-gfaq">
        {PICK_FAQ.map(i => (
          <div key={i.q}>
            <dt>{i.q}</dt>
            <dd>{i.a}</dd>
          </div>
        ))}
      </dl>

      <style>{`
        .pk-guide { max-width: 1240px; margin: 0 auto; padding: 58px var(--page-px) 96px; border-top: 1px solid var(--border-hover); }
        .pk-guide h2 { font-family: var(--font-sans); font-weight: 650; font-size: clamp(30px, 3.5vw, 44px); line-height: 1.04; letter-spacing: -.055em; color: var(--text-1); margin: 0 0 11px; }
        .pk-lead { max-width: 62ch; margin: 0 0 34px; color: var(--text-3); font-size: 14px; line-height: 1.65; }
        .pk-gcols { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 52px; align-items: start; }
        .pk-gh { font-family: var(--font-sans); font-weight: 600; font-size: 18px; line-height: 1.25; letter-spacing: -.025em; color: var(--text-1); margin: 0 0 8px; padding-top: 12px; border-top: 1px solid var(--border-hover); }
        .pk-gh-wide { margin-top: 54px; }
        .pk-glist { list-style: none; margin: 0; padding: 0; }
        .pk-glist li { padding: 13px 0; border-bottom: 1px solid var(--border); }
        .pk-glist h4 { font-size: 14px; font-weight: 600; color: var(--text-1); margin: 0 0 4px; }
        .pk-glist p { font-size: 13px; line-height: 1.6; color: var(--text-3); margin: 0; }
        .pk-gfaq { margin: 0; border-top: 1px solid var(--border-hover); }
        .pk-gfaq > div { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr); gap: 14px 42px; padding: 16px 0; border-bottom: 1px solid var(--border); }
        .pk-gfaq dt { font-size: 14px; font-weight: 600; line-height: 1.4; color: var(--text-1); }
        .pk-gfaq dd { margin: 0; font-size: 13px; line-height: 1.6; color: var(--text-3); }
        @media (max-width: 900px) { .pk-gcols { grid-template-columns: minmax(0, 1fr); gap: 30px; } .pk-gfaq > div { grid-template-columns: minmax(0, 1fr); gap: 5px; } .pk-guide { padding-bottom: 72px; } }
        @media (max-width: 700px) { .pk-guide { padding-top: 42px; } .pk-gh-wide { margin-top: 38px; } }
      `}</style>
    </section>
  )
}
