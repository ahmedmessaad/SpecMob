import Link from 'next/link'
import { Instagram } from 'lucide-react'
import { ROUTES } from '@/lib/config'
import { GUIDE_ROUTES } from '@/lib/guides/routes'
import { mq } from '@/lib/tokens'
import FeedbackTrigger from './FeedbackTrigger'
import FeedbackModal from './FeedbackModal'

interface FooterLink {
  label: string
  href: string
}

const COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Explore',
    links: [
      { label: 'Brands', href: ROUTES.brands },
      { label: 'Compare', href: ROUTES.compare },
      { label: 'Guides', href: GUIDE_ROUTES.index },
      { label: 'Trade-in value', href: ROUTES.tradein },
    ],
  },
  {
    title: 'Rankings',
    links: [
      { label: 'Camera', href: ROUTES.category('camera-phones') },
      { label: 'Battery life', href: ROUTES.category('battery-life') },
      { label: 'Gaming', href: ROUTES.category('gaming-phones') },
      { label: 'Under $500', href: ROUTES.category('under-500') },
    ],
  },
  {
    title: 'Specmob',
    links: [
      { label: 'About Specmob', href: ROUTES.about },
      { label: 'How we score', href: ROUTES.methodology },
      { label: 'Contact Specmob', href: ROUTES.contact },
      { label: 'Fund Specmob', href: ROUTES.fund },
    ],
  },
]

const LEGAL: FooterLink[] = [
  { label: 'Privacy policy', href: ROUTES.privacy },
  { label: 'Terms of use', href: ROUTES.terms },
]

const SOCIALS = [
  { key: 'x', label: 'X', href: 'https://x.com/specmobplatform' },
  { key: 'instagram', label: 'Instagram', href: 'https://instagram.com/specmobplatform' },
] as const

const CSS = `
.ft { background: var(--primary); color: #fff; }

/* The five tier fields, in dial order. They are the site's only colors. */
.ft-tiers { display: grid; grid-template-columns: repeat(5, 1fr); height: 6px; }
.ft-tiers span:nth-child(1) { background: var(--tier-budget); }
.ft-tiers span:nth-child(2) { background: var(--tier-mid); }
.ft-tiers span:nth-child(3) { background: var(--tier-upper); }
.ft-tiers span:nth-child(4) { background: var(--tier-flagship); }
.ft-tiers span:nth-child(5) { background: var(--tier-ultra); }

.ft-wrap { max-width: var(--max-w); margin: 0 auto; padding: 0 var(--page-px); }

.ft-statement {
  margin: 0;
  padding: 40px 0 32px;
  font-family: var(--font-serif); font-weight: 800; font-size: clamp(20px, 2.8vw, 38px);
  line-height: 1.15; letter-spacing: -0.03em; color: #fff;
}

.ft-main {
  display: grid; grid-template-columns: minmax(0, 1.4fr) repeat(3, minmax(0, 1fr)); gap: 40px 32px;
  padding: 40px 0 56px; border-top: 2px solid #fff;
}
.ft-brand { font-family: var(--font-wordmark); font-style: italic; font-size: 40px; line-height: 1; letter-spacing: -0.6px; color: #fff; }
.ft-brand span { color: var(--accent); font-style: normal; }
.ft-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; margin-top: 24px; }
.ft-social { display: flex; gap: 8px; }
.ft-social a {
  width: 40px; height: 40px; display: flex; align-items: center; justify-content: center;
  color: #fff; border: 2px solid #fff; border-radius: 50%;
  transition: background-color .15s, color .15s;
}
.ft-social a:hover { background: #fff; color: var(--primary); }

.ft-label { margin: 0 0 16px; font-size: 14px; font-weight: 500; color: rgba(255,255,255,0.6); }
.ft-list { display: flex; flex-direction: column; gap: 12px; margin: 0; padding: 0; list-style: none; }
.ft-link {
  font-family: var(--font-serif); font-size: 21px; font-weight: 600; letter-spacing: -0.02em; line-height: 1.2; color: #fff;
  text-decoration: underline; text-decoration-color: transparent; text-decoration-thickness: 2px; text-underline-offset: 5px;
  transition: text-decoration-color .15s;
}
.ft-link:hover { text-decoration-color: #fff; }

.ft-bar { border-top: 1px solid rgba(255,255,255,0.22); }
.ft-bar-row {
  display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px 32px;
  padding: 20px var(--page-px) 24px; font-size: 13px; line-height: 1.6; color: rgba(255,255,255,0.65);
}
.ft-bar-right { display: flex; align-items: center; gap: 8px 24px; flex-wrap: wrap; }
.ft-legal { display: flex; gap: 20px; }
.ft-legal a { color: #fff; text-decoration: underline; text-decoration-color: rgba(255,255,255,0.35); text-underline-offset: 3px; transition: text-decoration-color .15s; }
.ft-legal a:hover { text-decoration-color: #fff; }
.ft-aff { color: #fff; text-decoration: underline; text-decoration-color: rgba(255,255,255,0.35); text-underline-offset: 3px; transition: text-decoration-color .15s; }
.ft-aff:hover { text-decoration-color: #fff; }
.ft-status { display: inline-flex; align-items: center; gap: 8px; }
.ft-status i { width: 8px; height: 8px; border-radius: 50%; background: var(--tier-upper); }

.ft a:focus-visible, .ft button:focus-visible { outline: 2px solid #fff; outline-offset: 3px; border-radius: var(--r-sm); }

@media (max-width: 960px) {
  .ft-main { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .ft-main > :first-child { grid-column: 1 / -1; }
}
${mq.sm} {
  .ft-statement { padding: 28px 0 24px; }
  .ft-main { grid-template-columns: repeat(2, minmax(0, 1fr)); padding-bottom: 40px; }
  .ft-main > :nth-child(4) { grid-column: 1 / -1; }
  .ft-link { font-size: 19px; }
  .ft-bar-row, .ft-bar-right { flex-direction: column; align-items: flex-start; }
}
@media (prefers-reduced-motion: reduce) { .ft-link, .ft-social a, .ft-legal a, .ft-aff { transition: none; } }
`

function XIcon() {
  return (
    <svg width={13} height={13} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

export default function Footer() {
  return (
    <footer className="ft" aria-label="Site footer">
      <div className="ft-tiers" aria-hidden="true">
        <span /><span /><span /><span /><span />
      </div>

      <div className="ft-wrap">
        <p className="ft-statement">Every score from the spec sheet. Nothing paid for.</p>

        <div className="ft-main">
          <div>
            <div className="ft-brand">Specmob<span>.</span></div>
            <div className="ft-actions">
              <FeedbackTrigger variant="footer" />
              <div className="ft-social">
                {SOCIALS.map(s => (
                  <a key={s.key} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
                    {s.key === 'x' ? <XIcon /> : <Instagram size={15} aria-hidden="true" />}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {COLUMNS.map(col => (
            <nav key={col.title} aria-label={col.title}>
              <div className="ft-label">{col.title}</div>
              <ul className="ft-list">
                {col.links.map(l => (
                  <li key={l.href}>
                    <Link prefetch={false} href={l.href} className="ft-link">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      <div className="ft-bar">
        <div className="ft-wrap ft-bar-row">
          <span>
            &copy; {new Date().getFullYear()} Specmob. Some purchase links are <Link prefetch={false} href={`${ROUTES.terms}#affiliate`} className="ft-aff">affiliate links</Link>; we may earn a commission at no cost to you.
          </span>
          <div className="ft-bar-right">
            <span className="ft-status"><i aria-hidden="true" />Specs updated daily</span>
            <div className="ft-legal">
              {LEGAL.map(l => (
                <Link key={l.href} prefetch={false} href={l.href}>{l.label}</Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      <FeedbackModal />
      <style>{CSS}</style>
    </footer>
  )
}