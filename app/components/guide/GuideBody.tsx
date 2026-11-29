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

export default function GuideBody({ blocks }: { blocks: GuideBlock[] }) {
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
