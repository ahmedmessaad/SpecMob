import { Fragment } from 'react'
import Link from 'next/link'
import { ArrowRight, Smartphone } from 'lucide-react'
import { api, getCategory } from '@/lib/api'
import { ROUTES } from '@/lib/config'
import { formatUsd } from '@/lib/price'
import type { GuideBlock } from '@/lib/guides/types'
import type { Phone } from '@/lib/types'

/* ------------------------------------------------------------------ */
/* Inline text: [label](/path) links and **bold**                      */
/* ------------------------------------------------------------------ */

const TOKEN = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g

export function Inline({ text }: { text: string }) {
  const parts = text.split(TOKEN).filter(Boolean)
  return (
    <>
      {parts.map((part, i) => {
        const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
        if (link) {
          const [, label, href] = link
          return href.startsWith('/')
            ? <Link key={i} href={href} prefetch={false} className="ga-a">{label}</Link>
            : <a key={i} href={href} target="_blank" rel="noopener noreferrer" className="ga-a">{label}</a>
        }
        const bold = part.match(/^\*\*([^*]+)\*\*$/)
        if (bold) return <strong key={i}>{bold[1]}</strong>
        return <Fragment key={i}>{part}</Fragment>
      })}
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Live blocks: phones pulled from the API when the page renders       */
/* ------------------------------------------------------------------ */

function LiveCard({ title, note, phones, href, hrefLabel }: {
  title: string
  note?: string
  phones: Phone[]
  href: string
  hrefLabel: string
}) {
  return (
    <aside className="ga-live" aria-label={title}>
      <p className="ga-live-eyebrow">Live from Specmob</p>
      <h3 className="ga-live-title">{title}</h3>
      <ol className="ga-live-list">
        {phones.map((p, i) => (
          <li key={p.id}>
            <Link href={p.path} prefetch={false} className="ga-live-row">
              <span className="ga-live-rank" aria-hidden="true">{i + 1}</span>
              <span className="ga-live-img">
                {p.main_image_url
                  ? <img src={p.main_image_url} alt="" loading="lazy" decoding="async" />
                  : <Smartphone size={22} strokeWidth={1} />}
              </span>
              <span className="ga-live-text">
                <b>{p.display_name}</b>
                <small>
                  {formatUsd(p.price_usd)}
                  {p.overall_score != null && <> · Score {p.overall_score.toFixed(1)}/10</>}
                </small>
              </span>
              <ArrowRight size={20} strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ol>
      {note && <p className="ga-live-note">{note}</p>}
      <Link href={href} prefetch={false} className="ga-live-more">{hrefLabel}</Link>
    </aside>
  )
}

async function BestBlock({ block }: { block: Extract<GuideBlock, { t: 'best' }> }) {
  const limit = block.limit ?? 3
  const res = await api.phones.recommend({ budget: block.budget, limit }).catch(() => null)
  const phones = (res?.phones ?? []).slice(0, limit)
  if (!phones.length) return null
  return (
    <LiveCard
      title={block.title}
      note={block.note}
      phones={phones}
      href={ROUTES.pick}
      hrefLabel="Rank by your own priorities"
    />
  )
}

async function RankingBlock({ block }: { block: Extract<GuideBlock, { t: 'ranking' }> }) {
  const limit = block.limit ?? 3
  const data = await getCategory(block.category, { limit }).catch(() => null)
  const phones = (data?.phones ?? []).slice(0, limit)
  if (!data || !phones.length) return null
  return (
    <LiveCard
      title={block.title}
      note={(block as { note?: string }).note}
      phones={phones}
      href={data.path}
      hrefLabel="See the full ranking"
    />
  )
}

/* ------------------------------------------------------------------ */
/* Article body                                                        */
/* ------------------------------------------------------------------ */

export default function GuideBlocks({ blocks }: { blocks: GuideBlock[] }) {
  return (
    <div className="ga-body">
      {blocks.map((b, i) => {
        switch (b.t) {
          case 'h2':
            return <h2 key={i} id={b.id} className="ga-h2">{b.text}</h2>
          case 'p':
            return <p key={i} className="ga-p"><Inline text={b.text} /></p>
          case 'note':
            return <p key={i} className="ga-note"><Inline text={b.text} /></p>
          case 'ul':
            return (
              <ul key={i} className="ga-ul">
                {b.items.map((item, j) => <li key={j}><Inline text={item} /></li>)}
              </ul>
            )
          case 'table':
            return (
              <div key={i} className="ga-table-wrap">
                <table className="ga-table">
                  <thead>
                    <tr>{b.head.map((h, j) => <th key={j} scope="col">{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {b.rows.map((row, r) => (
                      <tr key={r}>{row.map((cell, c) => <td key={c}><Inline text={cell} /></td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          case 'best':
            return <BestBlock key={i} block={b} />
          case 'ranking':
            return <RankingBlock key={i} block={b} />
          default:
            return null
        }
      })}
    </div>
  )
}

export const GUIDE_BODY_CSS = `
.ga-body > * + * { margin-top: 20px; }
.ga-body > .ga-h2 { margin-top: 64px; }
.ga-body > .ga-h2:first-child { margin-top: 0; }
.ga-h2 { margin-bottom: 0; scroll-margin-top: calc(var(--nav-h) + 24px); text-wrap: balance; font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: clamp(28px, 3.2vw, 42px); line-height: 1.05; letter-spacing: -0.035em; }
.ga-p { margin: 0; font-size: 18px; line-height: 1.75; }
.ga-a { font-weight: 600; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
.ga-a:hover { text-decoration-thickness: 3px; }
.ga-a:focus-visible { outline: 3px solid var(--text-1); outline-offset: 3px; }
.ga-note { margin: 0; padding-left: 18px; border-left: 3px solid var(--text-1); font-size: 17px; line-height: 1.7; }
.ga-ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; }
.ga-ul li { position: relative; padding-left: 26px; font-size: 18px; line-height: 1.7; }
.ga-ul li::before { content: ''; position: absolute; left: 4px; top: 0.72em; width: 8px; height: 8px; border-radius: 50%; background: var(--text-1); }

.ga-table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; }
.ga-table { width: 100%; min-width: 520px; border-collapse: collapse; }
.ga-table th { padding: 12px 16px 12px 0; border-bottom: 3px solid var(--text-1); text-align: left; font-size: 14px; font-weight: 700; }
.ga-table td { padding: 14px 16px 14px 0; border-bottom: 1px solid var(--border-hover); vertical-align: top; font-size: 15px; line-height: 1.55; color: var(--text-2); }
.ga-table td:first-child { font-weight: 600; color: var(--text-1); }

.ga-live { padding-top: 20px; border-top: 3px solid var(--text-1); }
.ga-live-eyebrow { margin: 0 0 6px; font-size: 12px; font-weight: 700; letter-spacing: .5px; text-transform: uppercase; color: var(--text-2); }
.ga-live-title { margin: 0; font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: 26px; line-height: 1.1; letter-spacing: -0.03em; }
.ga-live-list { list-style: none; margin: 16px 0 0; padding: 0; }
.ga-live-row { display: grid; grid-template-columns: 28px 64px minmax(0, 1fr) 20px; align-items: center; gap: 16px; padding: 12px 0; border-bottom: 1px solid var(--border-hover); color: var(--text-1); }
.ga-live-row:hover .ga-live-text b { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
.ga-live-row:focus-visible { outline: 3px solid var(--text-1); outline-offset: 3px; }
.ga-live-rank { font-family: var(--font-serif); font-weight: 800; font-size: 26px; line-height: 1; letter-spacing: -0.04em; }
.ga-live-img { height: 64px; display: flex; align-items: center; justify-content: center; border-radius: 14px; background: var(--surface); color: var(--text-3); overflow: hidden; }
.ga-live-img img { width: auto; max-width: 84%; height: 86%; object-fit: contain; }
.ga-live-text { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.ga-live-text b { font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: 19px; line-height: 1.12; letter-spacing: -0.025em; }
.ga-live-text small { font-size: 14px; color: var(--text-2); font-variant-numeric: tabular-nums; }
.ga-live-note { margin: 12px 0 0; font-size: 14px; line-height: 1.55; color: var(--text-2); }
.ga-live-more { display: inline-flex; margin-top: 14px; font-size: 15px; font-weight: 600; border-bottom: 2px solid var(--text-1); padding-bottom: 2px; }
.ga-live-more:focus-visible { outline: 3px solid var(--text-1); outline-offset: 3px; }

@media (max-width: 720px) {
  .ga-p, .ga-ul li { font-size: 17px; }
  .ga-body > .ga-h2 { margin-top: 48px; }
  .ga-live-row { grid-template-columns: 24px 56px minmax(0, 1fr) 20px; gap: 12px; }
  .ga-live-img { height: 56px; }
}
`
