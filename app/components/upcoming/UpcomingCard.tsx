'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Smartphone } from 'lucide-react'
import { tierStyle } from '@/lib/tiers'
import { formatUsd } from '@/lib/price'
import { UPCOMING_STAGES, releaseLabel } from '@/lib/upcoming'
import { PhoneCardStyles, phoneQuickSpecs } from '@/app/components/PhoneCard'
import type { Phone } from '@/lib/types'

// Same look as the brand-page PhoneCard (no compare toggle), plus the release stage / date.
export default function UpcomingCard({ phone, showStage = false, prefetch }: { phone: Phone; showStage?: boolean; prefetch?: boolean }) {
  const [imgErr, setImgErr] = useState(false)
  const stage = UPCOMING_STAGES.find(s => s.id === phone.stage)
  const hot = phone.stage === 'launching_soon'
  const tier = tierStyle(phone.tier)
  const specs = phoneQuickSpecs(phone)
  const showPrice = phone.stage !== 'rumored' && phone.price_usd != null

  return (
    <div className="pc uc">
      <PhoneCardStyles />
      <style href="upcoming-card" precedence="default">{`
        .uc { flex: 0 0 210px; scroll-snap-align: start; }
        .uc-stage { display: inline-block; margin-bottom: 8px; padding: 2px 10px; border: 1.5px solid var(--text-1); border-radius: var(--r-full); font-size: 11px; font-weight: 700; letter-spacing: .3px; text-transform: uppercase; }
        .uc-stage.is-hot { background: var(--text-1); color: #fff; }
        .uc-when { margin-bottom: 8px; font-size: 13px; font-weight: 600; color: var(--text-1); }
        @media (max-width: 720px) { .uc { flex-basis: 172px; } }
      `}</style>

      <Link href={phone.path} prefetch={prefetch ?? false} className="pc-link">
        <div className="pc-img">
          {phone.main_image_url && !imgErr
            ? <img src={phone.main_image_url} alt={phone.display_name} loading="lazy" decoding="async" onError={() => setImgErr(true)} />
            : <Smartphone size={36} strokeWidth={1} />}
        </div>

        <div className="pc-body">
          {showStage && stage && <span className={`uc-stage${hot ? ' is-hot' : ''}`}>{stage.label}</span>}

          <div className="pc-top">
            <span className="pc-brand">{phone.brand}</span>
            {tier && (
              <span className="pc-tier">
                <i style={{ background: tier.color }} aria-hidden="true" />
                {tier.label}
              </span>
            )}
          </div>

          <div className="pc-name">{phone.name}</div>
          <div className="uc-when">{releaseLabel(phone)}</div>

          <div className={`pc-price${showPrice ? '' : ' is-tba'}`}>{showPrice ? formatUsd(phone.price_usd) : 'Price TBA'}</div>

          {specs.length > 0 && <p className="pc-specs">{specs.join(' · ')}</p>}

          {(phone.overall_score != null || phone.release_year) && (
            <div className="pc-foot">
              {phone.overall_score != null ? <span>Score <b>{phone.overall_score.toFixed(1)}</b>/10</span> : <span />}
              {phone.release_year && <span>{phone.release_year}</span>}
            </div>
          )}
        </div>
      </Link>
    </div>
  )
}
