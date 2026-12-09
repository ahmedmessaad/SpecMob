// app/contact/page.tsx
import CompanyShell from '@/app/components/company/CompanyShell'
import { Section, P, Rows, Row } from '@/app/components/company/Prose'
import { CONTACT_EMAIL, ROUTES } from '@/lib/config'
import { buildMetadata } from '@/lib/seo'
import { TEAM } from '@/lib/team'

export const metadata = buildMetadata({
  title: 'Contact Specmob: Corrections, Feedback and Business',
  description: 'Report a wrong spec or price, send feedback, ask a business question, or reach the person behind Specmob.',
  path: ROUTES.contact,
})

const CONTACT_REASONS = [
  { label: 'Incorrect or outdated specs', subject: 'Data correction' },
  { label: 'Something is broken', subject: 'Bug report' },
  { label: 'Feature request or suggestion', subject: 'Feedback' },
  { label: 'Business or partnership', subject: 'Business inquiry' },
] as const

const TOC = [
  { id: 'write', label: 'Write to us' },
  { id: 'built-by', label: 'Built by' },
] as const

function mailto(subject: string): string {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`
}

function contactJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Contact Specmob',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: CONTACT_EMAIL,
    },
    mainEntity: TEAM.map(m => ({
      '@type': 'Person',
      name: m.name,
      jobTitle: m.role,
      sameAs: m.links.map(l => l.url),
    })),
  }
}

export default function ContactPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(contactJsonLd()) }} />
      <CompanyShell
        current="contact"
        title="Contact Specmob"
        toc={TOC}
        lede={
          <>
            <p>A wrong spec, a bug, feedback or a business question. Pick the closest topic or write to us directly.</p>
            <p>Including the phone name and what looks wrong makes corrections much faster.</p>
          </>
        }
      >
        <Section id="write" title="Write to us">
          <P>
            Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>, or start from a topic:
          </P>
          <Rows>
            {CONTACT_REASONS.map(reason => (
              <Row key={reason.subject} title={reason.label} href={mailto(reason.subject)} />
            ))}
          </Rows>
          <P>
            Business and partnership messages never affect rankings or scores. Looking to help keep the site running?{' '}
            <a href={ROUTES.fund}>Fund Specmob</a>. Curious how phones are scored? <a href={ROUTES.methodology}>How we score</a>.
          </P>
        </Section>

        <Section id="built-by" title="Built by">
          <P>Catalog, comparison engine, recommendation engine and scoring pipeline, built and shipped as one self-funded project.</P>
          {TEAM.map(member => (
            <div key={member.slug} className="co-person">
              <div className="co-avatar">
                {member.avatarUrl ? <img src={member.avatarUrl} alt={member.name} /> : <span>{member.name[0]}</span>}
              </div>
              <div style={{ minWidth: 0 }}>
                <h3 className="co-person-name">{member.name}</h3>
                <p className="co-person-role">{member.role}</p>
                <p>{member.bio}</p>
                {member.highlights.length > 0 && <p>{member.highlights.join(', ')}</p>}
                <div className="co-links">
                  {member.links.map(link => (
                    <a key={link.label} className="co-chip" href={link.url} target="_blank" rel="noopener noreferrer">{link.label}</a>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </Section>
      </CompanyShell>
    </>
  )
}
