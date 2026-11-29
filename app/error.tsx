'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { CONTACT_EMAIL, ROUTES } from '@/lib/config'
import StatusPage, { ST_CSS } from '@/app/components/company/StatusPage'

const LINKS = [
  { label: 'Best phones', href: ROUTES.best },
  { label: 'Compare', href: ROUTES.compare },
  { label: 'Pick a phone', href: ROUTES.pick },
  { label: 'About', href: ROUTES.about },
] as const

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[Specmob] Unhandled error', error.digest ?? '')
  }, [error])

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg)', fontFamily: 'var(--font-sans)' }}>
      {/*
        Intentionally not using <Navbar> or <Footer>. Navbar depends on useSearchParams,
        requires Suspense, and can itself throw, which is a bad property for a component
        inside an error boundary. This header and footer are minimal and self-contained.
      */}
      <header className="er-head">
        <Link href="/" className="er-mark">Specmob<span>.</span></Link>
      </header>

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <StatusPage
          title="Something went wrong."
          message="We could not load this page. Try again, or come back in a moment."
        >
          <div className="st-actions">
            <button type="button" className="st-btn" onClick={reset}>Try again</button>
            <Link href="/" className="st-chip">Go home</Link>
          </div>
          <p className="st-fine">
            Problem persisting? <a href={`mailto:${CONTACT_EMAIL}`}>Contact us</a>
          </p>
        </StatusPage>
      </main>

      <footer className="er-foot">
        <div className="er-tiers" aria-hidden="true"><span /><span /><span /><span /><span /></div>
        <div className="er-foot-in">
          <span className="er-mark er-mark--foot">Specmob<span>.</span></span>
          <nav aria-label="Footer" className="er-links">
            {LINKS.map(l => <Link key={l.href} href={l.href}>{l.label}</Link>)}
          </nav>
          <span className="er-copy">&copy; {new Date().getFullYear()} Specmob</span>
        </div>
      </footer>

      <style>{ST_CSS}</style>
      <style>{`
        .er-head { height: var(--nav-h); display: flex; align-items: center; padding: 0 var(--page-px); border-bottom: 2px solid var(--primary); }
        .er-mark { font-family: var(--font-wordmark); font-style: italic; font-size: 24px; letter-spacing: -0.4px; color: var(--text-1); }
        .er-mark span { color: var(--accent); font-style: normal; }
        .er-foot { background: var(--primary); color: #fff; }
        .er-tiers { display: grid; grid-template-columns: repeat(5, 1fr); height: 6px; }
        .er-tiers span:nth-child(1) { background: var(--tier-budget); }
        .er-tiers span:nth-child(2) { background: var(--tier-mid); }
        .er-tiers span:nth-child(3) { background: var(--tier-upper); }
        .er-tiers span:nth-child(4) { background: var(--tier-flagship); }
        .er-tiers span:nth-child(5) { background: var(--tier-ultra); }
        .er-foot-in { max-width: var(--max-w); margin: 0 auto; padding: 28px var(--page-px); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 16px 32px; }
        .er-mark--foot { color: #fff; font-size: 28px; }
        .er-links { display: flex; flex-wrap: wrap; gap: 8px 24px; }
        .er-links a { font-family: var(--font-serif); font-size: 17px; font-weight: 600; color: #fff; text-decoration: underline; text-decoration-color: transparent; text-decoration-thickness: 2px; text-underline-offset: 5px; }
        .er-links a:hover { text-decoration-color: #fff; }
        .er-copy { font-size: 13px; color: rgba(255,255,255,0.65); }
      `}</style>
    </div>
  )
}
