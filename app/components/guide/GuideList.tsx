import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { readMinutes } from '@/lib/guides'
import { GUIDE_ROUTES } from '@/lib/guides/routes'
import { guideImage } from '@/lib/guides/images'
import type { Guide } from '@/lib/guides/types'
import { TIER_COLOR } from '@/lib/tierColor'

export function formatGuideDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC',
  })
}

export default function GuideList({ guides }: { guides: Guide[] }) {
  return (
    <ul className="gl-list">
      {guides.map(g => {
        const image = guideImage(g.slug)
        return (
        <li key={g.slug}>
          <Link href={GUIDE_ROUTES.article(g.slug)} prefetch={false} className="gl-row">
            <span className="gl-meta">
              <span className="gl-dot" style={{ background: TIER_COLOR[g.field] }} aria-hidden="true" />
              <span>
                <time dateTime={g.updated}>{formatGuideDate(g.updated)}</time>
                <small>{readMinutes(g)} min read</small>
              </span>
            </span>
            {image && (
              <span className="gl-thumb">
                <img src={image.src} alt="" width={image.width} height={image.height} loading="lazy" decoding="async" />
              </span>
            )}
            <span className="gl-main">
              <b className="gl-title">{g.title}</b>
              <span className="gl-desc">{g.description}</span>
            </span>
            <ArrowRight size={24} strokeWidth={1.5} className="gl-arrow" aria-hidden="true" />
          </Link>
        </li>
        )
      })}

      <style href="guide-list" precedence="default">{`
        .gl-list { list-style: none; margin: 0; padding: 0; border-top: 3px solid var(--text-1); }
        .gl-row { display: grid; grid-template-columns: 170px 176px minmax(0, 1fr) 24px; align-items: start; gap: 16px 32px; padding: 32px 0; border-bottom: 1px solid var(--border-hover); color: var(--text-1); transition: padding-left 220ms cubic-bezier(.22,1,.36,1); }
        .gl-row:hover { padding-left: 12px; }
        .gl-row:focus-visible { outline: 3px solid var(--text-1); outline-offset: 3px; }
        .gl-meta { display: flex; align-items: flex-start; gap: 12px; font-size: 14px; font-weight: 600; padding-top: 6px; }
        .gl-meta > span:last-child { display: flex; flex-direction: column; gap: 2px; }
        .gl-meta small { font-size: 13px; font-weight: 500; color: var(--text-2); }
        .gl-dot { width: 12px; height: 12px; margin-top: 3px; border-radius: 50%; flex-shrink: 0; }
        .gl-thumb { display: block; aspect-ratio: 1200 / 630; border-radius: 10px; overflow: hidden; background: var(--surface); }
        .gl-thumb img { display: block; width: 100%; height: 100%; object-fit: cover; }
        .gl-main { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
        .gl-title { font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: clamp(26px, 3.2vw, 42px); line-height: 1.04; letter-spacing: -0.035em; text-wrap: balance; }
        .gl-row:hover .gl-title { text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: 6px; }
        .gl-desc { max-width: 60ch; font-size: 16px; line-height: 1.6; color: var(--text-2); }
        .gl-arrow { margin-top: 8px; }
        @media (max-width: 860px) {
          .gl-row { grid-template-columns: minmax(0, 1fr) 24px; gap: 14px 16px; padding: 24px 0; }
          .gl-meta { grid-column: 1; padding-top: 0; }
          .gl-meta > span:last-child { flex-direction: row; gap: 12px; align-items: baseline; }
          .gl-thumb { grid-column: 1; width: 100%; max-width: 280px; }
          .gl-main { grid-column: 1; }
          .gl-arrow { grid-column: 2; grid-row: 1 / span 3; align-self: center; }
        }
        @media (prefers-reduced-motion: reduce) { .gl-row { transition: none; } .gl-row:hover { padding-left: 0; } }
      `}</style>
    </ul>
  )
}
