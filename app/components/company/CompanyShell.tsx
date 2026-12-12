import { Suspense } from 'react'
import Navbar from '@/app/components/Navbar'
import Footer from '@/app/components/Footer'
import CompanyBreadcrumb from '@/app/components/CompanyBreadcrumb'
import type { CompanyPageKey } from '@/lib/companyPages'

export interface TocItem {
  id: string
  label: string
}

interface Props {
  current: CompanyPageKey
  title: string
  lede?: React.ReactNode
  meta?: React.ReactNode
  toc?: readonly TocItem[]
  breadcrumbSchema?: boolean
  children: React.ReactNode
}

export const CO_CSS = `
.co { min-height: 100vh; background: var(--bg); }

/* Header band: one flat field, one monumental title */
.co-hero-in { max-width: var(--max-w); margin: 0 auto; padding: 24px var(--page-px) 40px; min-height: calc(80svh - var(--nav-h)); display: flex; flex-direction: column; }
.co-hero-body { margin-block: auto; padding-top: 32px; }
.co-crumb { display: flex; align-items: center; gap: 10px; font-size: 14px; font-weight: 500; color: var(--text-1); }
.co-crumb a { color: var(--text-1); text-decoration: underline; text-decoration-thickness: 1.5px; text-underline-offset: 4px; }
.co-crumb a:hover { text-decoration-thickness: 3px; }
.co-title {
  margin: 0; max-width: 12ch;
  font-family: var(--font-serif); font-weight: 800; font-size: clamp(52px, 9vw, 128px);
  line-height: 0.92; letter-spacing: -0.045em; color: var(--text-1);
}
.co-meta { display: inline-flex; flex-wrap: wrap; gap: 4px 12px; margin: 28px 0 0; padding: 7px 16px; font-size: 14px; font-weight: 600; color: var(--text-1); border: 2px solid var(--primary); border-radius: var(--r-full); }
.co-lede { margin-top: 32px; max-width: 700px; }
.co-lede p { margin: 0 0 14px; font-size: clamp(18px, 1.7vw, 21px); line-height: 1.55; font-weight: 500; color: var(--text-1); }
.co-lede p + p { font-size: 16px; font-weight: 400; color: rgba(18,18,18, 0.8); }
.co-lede a { color: var(--text-1); font-weight: 700; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }

/* Reading layout */
.co-main { max-width: var(--max-w); margin: 0 auto; padding: 48px var(--page-px) 96px; }
.co-grid { display: grid; grid-template-columns: 240px minmax(0, 760px); gap: 40px 96px; }
.co-toc { position: sticky; top: calc(var(--nav-h) + 24px); align-self: start; }
.co-toc-title { margin: 0 0 12px; font-size: 14px; font-weight: 500; color: var(--text-3); }
.co-toc ol { list-style: none; margin: 0; padding: 0; border-top: 2px solid var(--primary); }
.co-toc a {
  display: block; padding: 10px 0; border-bottom: 1px solid var(--border);
  font-family: var(--font-serif); font-size: 17px; font-weight: 600; letter-spacing: -0.015em; line-height: 1.25; color: var(--text-1);
  text-decoration: underline; text-decoration-color: transparent; text-decoration-thickness: 2px; text-underline-offset: 5px;
  transition: text-decoration-color 150ms;
}
.co-toc a:hover { text-decoration-color: var(--primary); }
.co-col { min-width: 0; }

.co-section { padding: 32px 0 48px; border-top: 2px solid var(--primary); scroll-margin-top: calc(var(--nav-h) + 20px); }
.co-section:first-child { padding-top: 28px; }
.co-section:last-child { padding-bottom: 0; }
.co-h2 { margin: 0 0 24px; font-family: var(--font-serif); font-weight: 800; font-size: clamp(30px, 3.4vw, 44px); line-height: 1.02; letter-spacing: -0.035em; color: var(--text-1); scroll-margin-top: calc(var(--nav-h) + 20px); }
.co-h3 { margin: 40px 0 8px; font-family: var(--font-serif); font-weight: 700; font-size: 22px; letter-spacing: -0.02em; color: var(--text-1); }
.co-body p { margin: 0 0 18px; font-size: 17px; line-height: 1.75; color: var(--text-2); max-width: 66ch; }
.co-body strong { color: var(--text-1); font-weight: 700; }
.co-body a:not(.co-btn):not(.co-rowlink):not(.co-chip) { color: var(--text-1); font-weight: 600; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
.co-body a:not(.co-btn):not(.co-rowlink):not(.co-chip):hover { text-decoration-thickness: 3.5px; }

.co-bullets { list-style: none; margin: 0 0 20px; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.co-bullets li { display: flex; gap: 14px; font-size: 17px; line-height: 1.7; color: var(--text-2); max-width: 66ch; }
.co-bullets li::before { content: ""; width: 7px; height: 7px; border-radius: 50%; background: var(--primary); flex-shrink: 0; margin-top: 12px; }

.co-rows { list-style: none; margin: 0 0 24px; padding: 0; border-top: 1px solid var(--border); }
.co-row { display: flex; gap: 24px; align-items: center; justify-content: space-between; padding: 18px 0; border-bottom: 1px solid var(--border); }
.co-row--link { padding: 0; }
.co-row-main { min-width: 0; flex: 1; }
.co-body p.co-row-title { margin: 0; max-width: none; font-family: var(--font-serif); font-size: 20px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.25; color: var(--text-1); }
.co-body .co-row-text { margin: 4px 0 0; font-size: 15.5px; line-height: 1.6; color: var(--text-3); max-width: 56ch; }
.co-row-end { flex-shrink: 0; text-align: right; font-family: var(--font-serif); font-size: 19px; font-weight: 700; letter-spacing: -0.02em; color: var(--text-1); white-space: nowrap; font-variant-numeric: tabular-nums; }
.co-row-end small { display: block; font-family: var(--font-sans); font-size: 13px; font-weight: 500; letter-spacing: 0; color: var(--text-3); }
.co-rowlink { display: flex; gap: 24px; align-items: center; justify-content: space-between; width: 100%; padding: 18px 0; color: var(--text-1); text-decoration: none; }
.co-arrow { width: 36px; height: 36px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; color: var(--primary); border: 2px solid var(--primary); border-radius: 50%; transition: background-color 150ms, color 150ms; }
.co-rowlink:hover .co-arrow, .co-rowlink:focus-visible .co-arrow { background: var(--primary); color: var(--bg); }
.co-rowlink:hover .co-row-title { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
.co-rowlink:focus-visible, .co-btn:focus-visible, .co-chip:focus-visible, .co-toc a:focus-visible { outline: 2px solid var(--primary); outline-offset: 3px; border-radius: var(--r-sm); }

.co-note { margin: 32px 0; padding: 22px 26px; background: var(--surface); border: 2px solid var(--primary); border-radius: 20px; }
.co-note p { margin: 0 !important; font-size: 16px !important; line-height: 1.65 !important; color: var(--text-1) !important; }
.co-note p + p { margin-top: 12px !important; }

.co-actions { display: flex; flex-wrap: wrap; gap: 12px; margin: 0 0 24px; }
.co-btn { display: inline-flex; align-items: center; gap: 10px; height: 48px; padding: 0 24px; border-radius: var(--r-full); background: var(--primary); color: #fff !important; font-family: var(--font-serif); font-size: 16px; font-weight: 600; letter-spacing: -0.01em; text-decoration: none !important; transition: background-color 150ms; }
.co-btn:hover { background: var(--primary-hover); }
.co-btn small { font-family: var(--font-sans); font-size: 13px; font-weight: 500; opacity: 0.7; letter-spacing: 0; }
.co-chip { display: inline-flex; align-items: center; height: 36px; padding: 0 16px; border: 2px solid var(--primary); border-radius: var(--r-full); font-size: 14px; font-weight: 600; color: var(--text-1); text-decoration: none; transition: background-color 150ms, color 150ms; }
.co-chip:hover { background: var(--primary); color: #fff; }

.co-bar { height: 22px; padding: 3px; background: var(--surface); border: 2px solid var(--primary); border-radius: var(--r-full); }
.co-bar > div { height: 100%; background: var(--primary); border-radius: var(--r-full); }
.co-meter { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; margin-bottom: 14px; }
.co-meter strong { font-family: var(--font-serif); font-size: 32px; letter-spacing: -0.03em; }
.co-meter > span { font-size: 15px; color: var(--text-2); }
.co-meter strong span { font-family: var(--font-sans); font-size: 16px; font-weight: 500; letter-spacing: 0; color: var(--text-2); }
.co-body .co-fine { margin: 12px 0 0; font-size: 14.5px; color: var(--text-3); }

.co-crypto { margin: 0 0 8px; border-top: 1px solid var(--border); }
.co-crypto-row { display: flex; align-items: center; gap: 16px; padding: 18px 0; border-bottom: 1px solid var(--border); }
.co-crypto-main { flex: 1; min-width: 0; }
.co-crypto-label { margin-bottom: 4px; font-family: var(--font-serif); font-size: 18px; font-weight: 700; letter-spacing: -0.02em; }
.co-crypto-addr { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 13.5px; color: var(--text-2); overflow-wrap: anywhere; }
.co-copy { display: inline-flex; align-items: center; gap: 8px; height: 38px; padding: 0 16px; flex-shrink: 0; font: 600 14px/1 var(--font-sans); color: var(--text-1); background: transparent; border: 2px solid var(--primary); border-radius: var(--r-full); cursor: pointer; transition: background-color 150ms, color 150ms; }
.co-copy:hover, .co-copy[data-done="true"] { background: var(--primary); color: #fff; }

.co-person { display: grid; grid-template-columns: 72px minmax(0, 1fr); gap: 20px; margin-top: 32px; padding-top: 28px; border-top: 1px solid var(--border); }
.co-avatar { width: 72px; height: 72px; overflow: hidden; display: flex; align-items: center; justify-content: center; border: 2px solid var(--primary); border-radius: 50%; font-family: var(--font-serif); font-size: 30px; font-weight: 800; }
.co-avatar img { width: 100%; height: 100%; object-fit: cover; }
.co-person-name { margin: 0; font-family: var(--font-serif); font-size: 28px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.1; }
.co-person-role { margin: 4px 0 14px; font-size: 15px; color: var(--text-3); }
.co-links { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 4px; }

@media (max-width: 960px) {
  .co-grid { grid-template-columns: minmax(0, 1fr); }
  .co-toc { position: static; }
  .co-toc ol { display: flex; flex-wrap: wrap; gap: 8px; border-top: 0; }
  .co-toc a { padding: 0 16px; height: 38px; display: inline-flex; align-items: center; border: 2px solid var(--primary); border-radius: var(--r-full); font-size: 15px; }
  .co-toc a:hover { background: var(--primary); color: #fff; text-decoration-color: transparent; }
  .co-main { padding-top: 32px; }
}
@media (max-width: 640px) {
  .co-hero-in { padding-bottom: 44px; }
  .co-row, .co-rowlink { gap: 14px; }
  .co-row-end { font-size: 17px; }
  .co-crypto-row { flex-wrap: wrap; }
  .co-person { grid-template-columns: 56px minmax(0, 1fr); gap: 16px; }
  .co-avatar { width: 56px; height: 56px; font-size: 24px; }
}
@media (max-height: 740px) {
  .co-hero-body { padding-top: 16px; }
  .co-title { font-size: clamp(40px, 10vw, 60px); }
  .co-meta { margin-top: 16px; }
  .co-lede { margin-top: 16px; }
  .co-lede p { margin-bottom: 10px; font-size: 16px; }
  .co-lede p + p { font-size: 14.5px; }
}
@media (prefers-reduced-motion: reduce) { .co-toc a, .co-arrow, .co-btn, .co-chip, .co-copy { transition: none; } }
`

export default function CompanyShell({ current, title, lede, meta, toc, breadcrumbSchema, children }: Props) {
  return (
    <div className="co">
      <Suspense fallback={null}>
        <Navbar />
      </Suspense>

      <header className="co-hero">
        <div className="co-hero-in">
          <CompanyBreadcrumb current={current} breadcrumbSchema={breadcrumbSchema} />
          <div className="co-hero-body">
            <h1 className="co-title">{title}</h1>
            {meta && <p className="co-meta">{meta}</p>}
            {lede && <div className="co-lede">{lede}</div>}
          </div>
        </div>
      </header>

      <main className="co-main">
        <div className="co-grid">
          {toc && toc.length > 0 ? (
            <nav className="co-toc" aria-label="On this page">
              <p className="co-toc-title">On this page</p>
              <ol>
                {toc.map(item => (
                  <li key={item.id}><a href={`#${item.id}`}>{item.label}</a></li>
                ))}
              </ol>
            </nav>
          ) : <div aria-hidden="true" />}

          <div className="co-col co-body">{children}</div>
        </div>
      </main>

      <Footer />
      <style>{CO_CSS}</style>
    </div>
  )
}
