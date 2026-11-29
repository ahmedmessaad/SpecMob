// app/privacy/page.tsx
import type { Metadata } from 'next'
import Link from 'next/link'
import { CONTACT_EMAIL, ROUTES, SITE_URL } from '@/lib/config'
import JsonLd from '@/app/components/JsonLd'
import { buildMetadata } from '@/lib/seo'
import { buildWebPage } from '@/lib/structuredData'
import CompanyShell from '@/app/components/company/CompanyShell'
import { H2, P, Bullets } from '@/app/components/company/Prose'

export const metadata: Metadata = buildMetadata({
  title: 'Privacy Policy: What Specmob Collects and Why',
  description: 'What data Specmob collects, why it is collected, how long it is kept, and what choices you have. No account is required to use Specmob.',
  path: ROUTES.privacy,
})

const EFFECTIVE_DATE = 'August 1, 2026'
const LAST_UPDATED = 'November 29, 2026'
const LAST_UPDATED_ISO = '2026-11-29'

const SECTIONS = [
  { id: 's1', label: '1. Information we collect' },
  { id: 's2', label: '2. What we don\u2019t do' },
  { id: 's3', label: '3. Third-party services' },
  { id: 's4', label: '4. Data retention' },
  { id: 's5', label: '5. Children\u2019s privacy' },
  { id: 's6', label: '6. Your choices' },
  { id: 's7', label: '7. Changes to this policy' },
  { id: 's8', label: '8. Contact' },
]

export default function PrivacyPage() {
  return (
    <>
      <JsonLd data={buildWebPage('WebPage', 'Privacy policy', ROUTES.privacy, 'What data Specmob collects, why it is collected, how long it is kept, and what choices you have. No account is required to use Specmob.', { dateModified: LAST_UPDATED_ISO })} />
    <CompanyShell
      current="privacy"
      title="Privacy policy"
      toc={SECTIONS}
      meta={<><span>Effective {EFFECTIVE_DATE}</span><span>Last updated {LAST_UPDATED}</span></>}
      lede={
        <p>
            Specmob (&quot;we,&quot; &quot;our,&quot; &quot;us&quot;) operates {SITE_URL.replace(/^https?:\/\//, '')} (the &quot;Service&quot;). This policy
            explains what data we collect, why, and what choices you have. We don&apos;t require an account
            to use Specmob, and we&apos;ve kept data collection to what&apos;s actually needed to run the site and
            keep it free.
          </p>
      }
    >
      <section className="co-section">
        <H2 id="s1">1. Information we collect</H2>
        <P><strong>Automatically collected data.</strong> When you use Specmob, our servers log standard technical information for every request: IP address, browser/device type, pages visited, timestamps, and a request identifier used for debugging. This keeps the service running, secure, and performant (including rate-limiting to prevent abuse), and isn&apos;t linked to a named individual.</P>
        <P><strong>Usage events.</strong> We record anonymous events such as page views, which phone pairs are viewed together on compare pages, and which in-page links are clicked. Each event carries a randomly generated, hashed session identifier that is not linked to your identity and does not contain your IP address. We use these counts to show popular comparisons and to improve navigation.</P>
        <P><strong>Region.</strong> We use your approximate country or region to decide which retailer offers and currency to show. It is not linked to a named individual.</P>
        <P><strong>View activity.</strong> When you view a phone&apos;s detail page, we log that a view occurred for that phone. This is used in aggregate to understand which phones people are interested in (for example, informing our &quot;trending&quot; rankings). It isn&apos;t tied to a user account or profile, since Specmob doesn&apos;t have accounts.</P>
        <p>
          <strong>Cookies and local storage.</strong> Specmob may use cookies or browser local storage for:
        </p>
        <Bullets items={[
          'Remembering your last budget and priorities, recent searches, region and dismissed notices, stored in your browser only, not on our servers',
          'A random session identifier, kept in session storage for the visit, used for the anonymous usage events described above',
          'Advertising, via Google AdSense, which may set cookies or use similar technologies to serve and measure ads',
          'Remembering your consent choice, where a consent message is shown (visitors in the European Economic Area, the United Kingdom and Switzerland)',
          'Affiliate link tracking, so retailers can attribute a purchase to Specmob when you click through',
        ]} />
        <P>You can disable cookies in your browser at any time; some personalization features (like a saved comparison) simply won&apos;t persist without them.</P>
        <P><strong>Information you provide directly.</strong> If you contact us by email, we receive whatever you choose to include in that message. We use it only to respond to you.</P>
      </section>

      <section className="co-section">
        <H2 id="s2">2. What we don&apos;t do</H2>
        <Bullets items={[
          'We do not require account registration to browse, compare, or search phones.',
          'We do not sell your personal data to third parties.',
          'We do not send your personal browsing activity to our AI provider. When AI-generated comparison text or recommendations are produced, only the relevant phone specifications and your stated filters or priorities (budget, priorities selected) are sent to generate that text — not your identity, IP, or browsing history.',
        ]} />
      </section>

      <section className="co-section">
        <H2 id="s3">3. Third-party services</H2>
        <p>Specmob uses or may use:</p>
        <Bullets items={[
          <><strong>Advertising</strong> (Google AdSense) — ads are labelled and never influence rankings, scores or verdicts. Google may collect data to serve and measure ads; in the European Economic Area, the United Kingdom and Switzerland, personalized advertising and analytics storage are off until you choose otherwise in the consent message. See Google&apos;s policy at <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">policies.google.com/privacy</a>.</>,
          <><strong>Affiliate programs</strong> (e.g. Amazon Associates, eBay Partner Network) — when you click a &quot;Buy&quot; or &quot;Where to Buy&quot; link, you leave Specmob and that retailer&apos;s own privacy policy applies to your activity on their site.</>,
          <><strong>AI text generation</strong> (Google Gemini) — used to generate comparison verdicts and recommendation explanations from phone specification data.</>,
          <><strong>Hosting and data storage</strong> — the website is hosted on Vercel, the API on Render and the database on Supabase. These providers process requests on our behalf.</>,
          <><strong>Analytics</strong> (Google Analytics, Vercel Web Analytics and Vercel Speed Insights) — used in aggregate to understand traffic patterns and site performance. See <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">how Google uses information from sites or apps that use its services</a>.</>,
        ]} />
        <P>We don&apos;t control these third parties&apos; own data practices; please review their respective policies.</P>
      </section>

      <section className="co-section">
        <H2 id="s4">4. Data retention</H2>
        <P>Technical request logs are retained only as long as needed for debugging and abuse prevention, then rotated out. Aggregate view-count data may be retained longer since it isn&apos;t tied to an individual.</P>
      </section>

      <section className="co-section">
        <H2 id="s5">5. Children&apos;s privacy</H2>
        <P>Specmob is not directed at children under 13, and we do not knowingly collect personal information from children under 13.</P>
      </section>

      <section className="co-section">
        <H2 id="s6">6. Your choices</H2>
        <Bullets items={[
          'Disable cookies via your browser settings.',
          'Where a consent message is shown, change your choice at any time using the privacy settings option the message provides, or clear this site\'s data in your browser.',
          <>Opt out of personalized advertising via <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">Google Ads Settings</a> or the <a href="https://optout.aboutads.info" target="_blank" rel="noopener noreferrer">Digital Advertising Alliance opt-out</a>.</>,
          'Contact us to ask what data, if any, we hold relating to a specific request you made (e.g. via IP) — as noted above, we do not maintain individual user profiles.',
        ]} />
      </section>

      <section className="co-section">
        <H2 id="s7">7. Changes to this policy</H2>
        <P>We may update this policy as the site evolves — for example, when adding new features or ad partners. We&apos;ll update the &quot;Last updated&quot; date above when we do. Continued use of Specmob after changes means you accept the updated policy.</P>
      </section>

      <section className="co-section">
        <H2 id="s8">8. Contact</H2>
        <P>
          Questions about this policy: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>, or use the <Link href="/contact">Contact page</Link>. See also our <Link href="/terms">Terms of Use</Link>.
        </P>
      </section>
    </CompanyShell>
    </>
  )
}
