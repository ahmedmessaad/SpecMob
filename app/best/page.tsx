// app/best/page.tsx
import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Smartphone } from 'lucide-react'
import Navbar from '@/app/components/Navbar'
import Footer from '@/app/components/Footer'
import JsonLd from '@/app/components/JsonLd'
import { api } from '@/lib/api'
import { ROUTES } from '@/lib/config'
import { buildMetadata } from '@/lib/seo'
import { buildBreadcrumbList, buildItemList } from '@/lib/structuredData'
import type { BestHubResponse } from '@/lib/types'

export const revalidate = 86400

export const metadata: Metadata = buildMetadata({
  title: 'Best Phones: Camera, Battery, Gaming and Budget',
  description:
    'Browse every Specmob phone ranking: best camera, battery life, gaming, fast charging, compact, foldable and budget phones, ranked on specs and never on sponsors.',
  path: ROUTES.best,
})

async function getHub(): Promise<BestHubResponse | null> {
  try {
    return await api.discover.bestHub()
  } catch {
    return null
  }
}

export default async function BestHubPage() {
  const hub = await getHub()
  const groups = hub?.groups ?? []
  const tiles = groups.flatMap(g => g.categories)

  return (
    <div className="bh-page">
      <JsonLd data={buildBreadcrumbList([{ name: 'Home', path: ROUTES.home }, { name: 'Best phones', path: ROUTES.best }])} />
      <JsonLd data={tiles.length ? buildItemList('Best phone rankings', tiles.map(t => ({ path: t.path, name: t.title }))) : null} />
      <Navbar />

      <main className="bh-main">
        <nav aria-label="Breadcrumb" className="bh-crumb">
          <Link href={ROUTES.home}>Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Best phones</span>
        </nav>

        <header className="bh-head">
          <h1 className="bh-h1">Best phones</h1>
          <p className="bh-lede">
            Every list is built from listed specifications and scored the same way for every brand. Pick what matters to you,
            or start from your budget.
          </p>
          <Link href={ROUTES.methodology} className="bh-link">How we score</Link>
        </header>

        {groups.length === 0 && (
          <p className="bh-empty">Rankings are loading. Try again in a moment.</p>
        )}

        {groups.map(group => (
          <section key={group.id} aria-labelledby={`g-${group.id}`} className="bh-group">
            <h2 id={`g-${group.id}`} className="bh-h2">{group.title}</h2>

            <ul className="bh-index">
              {group.categories.map(tile => {
                const top = tile.top_phone
                return (
                  <li key={tile.slug}>
                    <Link href={tile.path} className="bh-idx">
                      <span className="bh-idx-title">{tile.title}</span>
                      <span className="bh-idx-top">
                        <span className="bh-idx-img">
                          {top?.main_image_url
                            ? <img src={top.main_image_url} alt="" loading="lazy" decoding="async" />
                            : <Smartphone size={20} strokeWidth={1} />}
                        </span>
                        <span className="bh-idx-text">
                          <b>{top ? top.display_name : `${tile.ranked_count} ranked`}</b>
                          <small>{top ? `Number 1 of ${tile.ranked_count}` : 'Ranked'}</small>
                        </span>
                      </span>
                      <ArrowRight size={24} strokeWidth={1.5} className="bh-idx-arrow" aria-hidden="true" />
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}

        {hub && hub.next_steps.length > 0 && (
          <section aria-label="Next steps" className="bh-steps">
            {hub.next_steps.map(step => (
              <Link key={step.slot} href={step.href} className="bh-step">
                {step.label}
                <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
              </Link>
            ))}
          </section>
        )}
      </main>

      <Footer />

      <style>{`
        .bh-page { min-height: 100vh; background: var(--bg); color: var(--text-1); }
        .bh-main { max-width: var(--max-w); margin: 0 auto; padding: 28px var(--page-px) 128px; }
        .bh-crumb { display: flex; align-items: center; gap: 10px; font-size: 14px; font-weight: 500; }
        .bh-crumb a { text-decoration: underline; text-decoration-thickness: 1.5px; text-underline-offset: 4px; }
        .bh-crumb a:hover { text-decoration-thickness: 3px; }

        .bh-head { padding: 72px 0 80px; }
        .bh-h1 { margin: 0; font-family: var(--font-serif); font-weight: 800; font-size: clamp(56px, 10vw, 144px); line-height: 0.92; letter-spacing: -0.045em; }
        .bh-lede { margin: 28px 0 20px; max-width: 40rem; font-size: clamp(17px, 1.6vw, 20px); line-height: 1.55; font-weight: 500; }
        .bh-link { display: inline-flex; font-size: 15px; font-weight: 600; border-bottom: 2px solid var(--text-1); padding-bottom: 2px; }
        .bh-empty { padding: 40px 0; font-size: 18px; }

        .bh-group { margin-bottom: 96px; }
        .bh-h2 { margin: 0 0 32px; text-wrap: balance; font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: clamp(32px, 4vw, 52px); line-height: 1; letter-spacing: -0.035em; }

        .bh-index { list-style: none; margin: 0; padding: 0; border-top: 3px solid var(--text-1); }
        .bh-idx { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr) 24px; align-items: center; gap: 32px; padding: 24px 0; border-bottom: 1px solid var(--border-hover); transition: padding-left 220ms cubic-bezier(.22,1,.36,1); }
        .bh-idx:hover { padding-left: 12px; }
        .bh-idx-title { font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: clamp(26px, 3.6vw, 48px); line-height: 1; letter-spacing: -0.035em; }
        .bh-idx-top { display: flex; align-items: center; gap: 16px; min-width: 0; }
        .bh-idx-img { width: 64px; height: 64px; flex-shrink: 0; border-radius: 16px; background: var(--surface); display: flex; align-items: center; justify-content: center; overflow: hidden; color: var(--text-3); }
        .bh-idx-img img { width: 82%; height: 82%; object-fit: contain; }
        .bh-idx-text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
        .bh-idx-text b { font-size: 16px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .bh-idx-text small { font-size: 13px; color: var(--text-2); font-variant-numeric: tabular-nums; }

        .bh-steps { display: flex; flex-wrap: wrap; gap: 12px; padding-top: 16px; }
        .bh-step { display: inline-flex; align-items: center; gap: 8px; height: 48px; padding: 0 24px; border: 2px solid var(--text-1); border-radius: var(--r-full); font-size: 15px; font-weight: 600; transition: background 160ms cubic-bezier(.22,1,.36,1), color 160ms cubic-bezier(.22,1,.36,1); }
        .bh-step:hover { background: var(--text-1); color: #fff; }
        .bh-step:active { transform: scale(.98); }

        .bh-crumb a:focus-visible, .bh-link:focus-visible, .bh-idx:focus-visible, .bh-step:focus-visible { outline: 3px solid var(--text-1); outline-offset: 3px; }

        @media (max-width: 720px) {
          .bh-head { padding: 48px 0 56px; }
          .bh-group { margin-bottom: 72px; }
          .bh-main { padding-bottom: 88px; }
          .bh-idx { grid-template-columns: minmax(0, 1fr) 24px; gap: 12px 16px; padding: 20px 0; }
          .bh-idx-title { grid-column: 1; }
          .bh-idx-top { grid-column: 1; grid-row: 2; }
          .bh-idx-arrow { grid-column: 2; grid-row: 1 / span 2; }
          .bh-step { width: 100%; justify-content: space-between; }
        }
        @media (prefers-reduced-motion: reduce) { .bh-idx, .bh-step { transition: none; } .bh-idx:hover { padding-left: 0; } }
      `}</style>
    </div>
  )
}