import Link from 'next/link'
import { ROUTES } from '@/lib/config'
import { c, f } from '@/lib/tokens'

export default function HomeAbout() {
  const p: React.CSSProperties = { fontSize: 16, color: c.text2, lineHeight: 1.7, margin: '0 0 12px' }
  return (
    <section aria-label="How Specmob picks phones" style={{ maxWidth: 760, margin: '0 auto', padding: '56px 20px 0' }}>
      <h2 style={{ fontFamily: f.serif, fontSize: 28, color: c.text1, fontWeight: 400, margin: '0 0 14px' }}>
        How Specmob picks phones
      </h2>
      <p style={p}>
        Specmob is a phone discovery and comparison site. Start from what you can spend: the budget dial returns the best phone
        for that amount, ranked on specifications and scored the same way for every brand.
      </p>
      <p style={p}>
        Each phone gets a Smart Score from 1 to 10, rated against the other phones in its market tier, so a score tells you how
        good a phone is for its price class. Rankings use listed hardware, not sponsorships, and affiliate links never change a
        position.{' '}
        <Link href={ROUTES.methodology} style={{ color: c.accent, fontWeight: 600 }}>See how scoring works</Link>.
      </p>
    </section>
  )
}
