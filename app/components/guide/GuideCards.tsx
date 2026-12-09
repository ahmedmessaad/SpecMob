import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getGuide } from '@/lib/guides'
import { GUIDE_ROUTES } from '@/lib/guides/routes'

export default function GuideCards({ slugs, title }: { slugs: string[]; title: string }) {
  const guides = slugs.flatMap(s => getGuide(s) ?? []).slice(0, 3)
  if (!guides.length) return null
  return (
    <nav aria-label={title} className="gc">
      <div className="gc-head">
        <h2>{title}</h2>
        <Link href="/guide">All guides</Link>
      </div>
      <ul>
        {guides.map(g => (
          <li key={g.slug}>
            <Link href={GUIDE_ROUTES.article(g.slug)}>
              <span>{g.title}</span>
              <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      <style>{`
        .gc { margin-top: 72px; }
        .gc-head { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; padding-bottom: 14px; border-bottom: 3px solid var(--text-1); }
        .gc h2 { margin: 0; font-family: var(--font-serif); font-size: clamp(22px, 2.4vw, 30px); letter-spacing: -0.03em; }
        .gc-head a { font-size: 14px; font-weight: 600; text-decoration: underline; text-underline-offset: 4px; }
        .gc ul { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px; margin: 16px 0 0; padding: 0; list-style: none; }
        .gc li a { display: flex; height: 100%; box-sizing: border-box; justify-content: space-between; align-items: center; gap: 16px; padding: 18px 20px; border: 1px solid var(--border-hover); border-radius: 14px; font-size: 16px; font-weight: 600; line-height: 1.4; }
        .gc li a:hover { border-color: var(--text-1); }
        .gc svg { flex-shrink: 0; }
      `}</style>
    </nav>
  )
}
