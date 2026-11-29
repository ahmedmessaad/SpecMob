import Footer from '@/app/components/Footer'
import JsonLd from '@/app/components/JsonLd'
import Navbar from '@/app/components/Navbar'
import { PICK_FAQ } from '@/app/pick/PickGuide'
import { PRICE_TIERS, tierRangeText } from '@/lib/priceTiers'
import { buildFaqPage } from '@/lib/structuredData'
import { c, f } from '@/lib/tokens'

// Server-rendered shell for /pick. The wizard reads the URL (useSearchParams), so it can only
// render in the browser. This is the HTML crawlers and slow connections receive first; the
// wizard replaces it as soon as it loads. It holds the page's real content and the FAQ schema.
export default function PickShell() {
  const p: React.CSSProperties = { fontSize: 16, color: c.text2, lineHeight: 1.7, margin: '0 0 14px' }
  const h2: React.CSSProperties = { fontFamily: f.serif, fontSize: 26, color: c.text1, fontWeight: 600, margin: '40px 0 12px' }

  return (
    <div style={{ minHeight: '100vh', background: c.bg }}>
      <JsonLd data={buildFaqPage(PICK_FAQ)} />
      <Navbar />
      <main style={{ maxWidth: 760, margin: '0 auto', padding: '56px var(--page-px) 80px' }}>
        <h1 style={{ fontFamily: f.serif, fontSize: 'clamp(36px, 5vw, 56px)', lineHeight: 1, letterSpacing: '-0.035em', color: c.text1, fontWeight: 600, margin: '0 0 16px' }}>
          Pick a phone
        </h1>
        <p style={p}>
          Which phone should you buy? Set a budget, choose up to three priorities, and Specmob returns a ranked top 5
          with the trade-offs spelled out. No sponsored picks: every phone is scored the same way.
        </p>

        <h2 style={h2}>How it works</h2>
        <p style={p}>
          Step one is your budget, either on the dial or as a price tier. Step two is what matters to you, such as camera,
          battery, performance, gaming, display, fast charging, compact size, foldables or value. Step three is your top 5.
        </p>
        <p style={p}>
          Without priorities, phones are ranked by overall Smart Score. With priorities, they are ranked by the scores
          that match what you picked. No brand takes more than two of the five slots. A phone priced up to 5% above your
          budget can appear and is marked as over budget.
        </p>

        <h2 style={h2}>Price tiers</h2>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: 15, color: c.text2 }}>
            <thead>
              <tr style={{ textAlign: 'left', color: c.text1 }}>
                <th style={{ padding: '8px 12px 8px 0' }}>Tier</th>
                <th style={{ padding: '8px 12px' }}>Price</th>
                <th style={{ padding: '8px 0 8px 12px' }}>Typical phones</th>
              </tr>
            </thead>
            <tbody>
              {PRICE_TIERS.map(t => (
                <tr key={t.id} style={{ borderTop: `1px solid ${c.border}` }}>
                  <td style={{ padding: '10px 12px 10px 0' }}>{t.name}</td>
                  <td style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>{tierRangeText(t)}</td>
                  <td style={{ padding: '10px 0 10px 12px' }}>{t.blurb}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 style={h2}>Common questions</h2>
        {PICK_FAQ.map(i => (
          <div key={i.q} style={{ marginBottom: 14 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: c.text1, margin: '0 0 4px' }}>{i.q}</h3>
            <p style={{ ...p, margin: 0 }}>{i.a}</p>
          </div>
        ))}
      </main>
      <Footer />
    </div>
  )
}
