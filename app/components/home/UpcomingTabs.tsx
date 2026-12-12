'use client'

import { useMemo, useState } from 'react'
import { SectionHeading } from './HomeSections'
import UpcomingCard from '@/app/components/upcoming/UpcomingCard'
import { UPCOMING_STAGES } from '@/lib/upcoming'
import type { Phone, UpcomingStage } from '@/lib/types'

export default function UpcomingTabs({ phones }: { phones: Phone[] }) {
  const groups = useMemo(
    () => UPCOMING_STAGES
      .map(stage => ({ ...stage, items: phones.filter(phone => phone.stage === stage.id) }))
      .filter(group => group.items.length > 0),
    [phones],
  )
  const [active, setActive] = useState<UpcomingStage | undefined>(groups[0]?.id)
  if (!groups.length) return null
  const current = groups.find(group => group.id === active) ?? groups[0]

  return (
    <section aria-labelledby="upcoming" className="home-section home-upcoming-section" style={{ maxWidth: 'var(--max-w)', margin: '0 auto', paddingLeft: 'var(--page-px)', paddingRight: 'var(--page-px)' }}>
      <SectionHeading id="upcoming" title="Coming soon" sub={current.sub} />
      <div className="home-upcoming-tabs" role="tablist" aria-label="Upcoming phone stages">
        {groups.map(group => {
          const selected = group.id === current.id
          return (
            <button
              key={group.id}
              type="button"
              role="tab"
              id={`up-tab-${group.id}`}
              aria-selected={selected}
              aria-controls={`up-panel-${group.id}`}
              className={selected ? 'is-selected' : undefined}
              onClick={() => setActive(group.id)}
            >
              {group.label} <span>{group.items.length}</span>
            </button>
          )
        })}
      </div>
      <div role="tabpanel" id={`up-panel-${current.id}`} aria-labelledby={`up-tab-${current.id}`} className="home-upcoming-rail">
        {current.items.map(phone => <UpcomingCard key={phone.id} phone={phone} />)}
      </div>
      <style>{`
        .home-upcoming-section { padding-top:84px; }
        .home-upcoming-tabs { display:flex; gap:22px; overflow-x:auto; margin:0 0 17px; border-bottom:1px solid var(--border-hover); }
        .home-upcoming-tabs button { display:inline-flex; align-items:center; gap:7px; min-height:36px; margin-bottom:-1px; padding:0 0 7px; border-bottom:2px solid transparent; color:var(--text-3); font-size:13px; white-space:nowrap; }
        .home-upcoming-tabs button.is-selected { border-color:var(--text-1); color:var(--text-1); font-weight:600; }
        .home-upcoming-tabs button span { color:var(--text-3); font-size:11px; }
        .home-upcoming-rail { display:flex; gap:24px; overflow-x:auto; padding-bottom:8px; scroll-snap-type:x mandatory; scrollbar-width:thin; scrollbar-color:var(--border-hover) transparent; }
        @media(max-width:720px) { .home-upcoming-section { padding-top:62px; } .home-upcoming-rail { gap:16px; } }
      `}</style>
    </section>
  )
}
