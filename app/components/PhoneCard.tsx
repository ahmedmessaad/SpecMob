'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Smartphone, Check } from 'lucide-react'
import { tierStyle } from '@/lib/tiers'
import { useRegion } from '@/lib/regionStore'
import type { Phone } from '@/lib/types'
import { displayPrice } from '@/lib/price'

interface PhoneCardProps {
  phone: Phone
  /** Omit both to render the card without the compare toggle (home rails). */
  compareIds?: number[]
  onCompareToggle?: (phone: Phone) => void
  compact?: boolean
  prefetch?: boolean
}

function isNewRelease(phone: Phone): boolean {
  if (!phone.release_ts) return false
  const age = Date.now() - phone.release_ts * 1000
  return age >= 0 && age <= 60 * 24 * 60 * 60 * 1000
}

// React 19 hoists and de-duplicates <style href precedence>, so this renders once however many cards are on the page.
export function PhoneCardStyles() {
  return (
    <style href="phone-card" precedence="default">{`
      .pc { position: relative; min-width: 0; }
      .pc-link { display: block; color: var(--text-1); }
      .pc-link:focus-visible { outline: 3px solid var(--text-1); outline-offset: 4px; border-radius: 20px; }
      .pc-img { width: 100%; aspect-ratio: 1; display: flex; align-items: center; justify-content: center; padding: 16px; overflow: hidden; border-radius: 20px; background: var(--surface); color: var(--text-3); transition: background 160ms cubic-bezier(.22,1,.36,1); }
      .pc.is-compact .pc-img { aspect-ratio: 4 / 3; padding: 12px; }
      .pc-img img { width: 100%; height: 100%; object-fit: contain; transition: transform 220ms cubic-bezier(.22,1,.36,1); }
      .pc-link:hover .pc-img { background: var(--surface-2); }
      .pc-link:hover .pc-img img { transform: scale(1.04); }
      .pc-body { padding-top: 14px; }
      .pc-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 4px; font-size: 12px; line-height: 16px; color: var(--text-2); }
      .pc-brand { font-weight: 600; color: var(--text-1); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .pc-tier { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
      .pc-tier i { width: 7px; height: 7px; border-radius: 50%; }
      .pc-name { margin-bottom: 8px; font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: 18px; line-height: 1.1; letter-spacing: -0.025em; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
      .pc.is-compact .pc-name { font-size: 15px; }
      .pc-link:hover .pc-name { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
      .pc-price { font-family: var(--font-serif); font-weight: 700; font-size: 22px; line-height: 1; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
      .pc.is-compact .pc-price { font-size: 18px; }
      .pc-price.is-tba { color: var(--text-3); font-weight: 600; }
      .pc-local { margin-left: 8px; font-family: var(--font-sans); font-size: 12px; font-weight: 500; letter-spacing: 0; color: var(--text-2); }
      .pc-specs { margin: 10px 0 0; font-size: 13px; line-height: 1.4; color: var(--text-2); }
      .pc-foot { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-top: 6px; font-size: 13px; color: var(--text-2); font-variant-numeric: tabular-nums; }
      .pc-foot b { font-weight: 700; }
      .pc-new { position: absolute; top: 12px; right: 12px; z-index: 3; padding: 3px 10px; background: var(--text-1); color: #fff; border-radius: var(--r-full); font-size: 11px; font-weight: 700; letter-spacing: .3px; text-transform: uppercase; pointer-events: none; }
      .pc-cmp { position: absolute; top: 12px; left: 12px; z-index: 3; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; border: 2px solid var(--text-1); border-radius: 50%; background: var(--bg); color: #fff; cursor: pointer; transition: background 160ms cubic-bezier(.22,1,.36,1); }
      .pc-cmp:hover { background: var(--surface); }
      .pc-cmp[aria-pressed="true"] { background: var(--text-1); }
      .pc-cmp:focus-visible { outline: 3px solid var(--text-1); outline-offset: 3px; }
      @media (prefers-reduced-motion: reduce) { .pc-img, .pc-img img, .pc-cmp { transition: none; } .pc-link:hover .pc-img img { transform: none; } }
    `}</style>
  )
}

/** Up to three quick-spec chips (camera, battery, RAM, then screen / charging as fillers). */
export function phoneQuickSpecs(phone: Phone): string[] {
  const badges: string[] = []
  if (phone.main_camera_mp)         badges.push(`${phone.main_camera_mp}MP`)
  if (phone.battery_capacity)       badges.push(`${(phone.battery_capacity / 1000).toFixed(1).replace('.0', '')}k mAh`)
  if (phone.ram_max_gb)             badges.push(`${phone.ram_max_gb}GB RAM`)
  if (badges.length < 3 && phone.screen_size)      badges.push(`${phone.screen_size}"`)
  if (badges.length < 3 && phone.fast_charging_w)  badges.push(`${phone.fast_charging_w}W`)
  return badges.slice(0, 3)
}

export default function PhoneCard({ phone, compareIds, onCompareToggle, compact, prefetch }: PhoneCardProps) {
  const [imgErr, setImgErr] = useState(false)
  const inCompare = !!compareIds?.includes(phone.id)
  const isNew = isNewRelease(phone)
  const { region } = useRegion()
  const tier = tierStyle(phone.tier)
  const price = displayPrice(phone, region)
  const priceLabel = price.usd
  const href = phone.path

  const badges = phoneQuickSpecs(phone)

  return (
    <div className={`pc${compact ? ' is-compact' : ''}`}>
      <PhoneCardStyles />

      {isNew && <div className="pc-new">New</div>}

      {onCompareToggle && <button
        type="button"
        onClick={e => { e.preventDefault(); e.stopPropagation(); onCompareToggle(phone) }}
        aria-pressed={inCompare}
        aria-label={inCompare ? `Remove ${phone.display_name} from compare` : `Add ${phone.display_name} to compare`}
        className="pc-cmp"
      >
        {inCompare && <Check size={14} strokeWidth={2.5} aria-hidden="true" />}
      </button>}

      <Link href={href} prefetch={prefetch ?? false} className="pc-link">
        <div className="pc-img">
          {phone.main_image_url && !imgErr ? (
            <img
              src={phone.main_image_url}
              alt={phone.display_name}
              loading="lazy"
              decoding="async"
              onError={() => setImgErr(true)}
            />
          ) : (
            <Smartphone size={compact ? 28 : 36} strokeWidth={1} />
          )}
        </div>

        <div className="pc-body">
          <div className="pc-top">
            <span className="pc-brand">{phone.brand}</span>
            {!compact && tier && (
              <span className="pc-tier">
                <i style={{ background: tier.color }} aria-hidden="true" />
                {tier.label}
              </span>
            )}
          </div>

          <div className="pc-name">{phone.name}</div>

          <div className={`pc-price${priceLabel === 'Price TBA' ? ' is-tba' : ''}`}>
            {priceLabel}
            {price.local && <span className="pc-local">{price.local}</span>}
          </div>

          {!compact && badges.length > 0 && <p className="pc-specs">{badges.join(' · ')}</p>}

          {!compact && (phone.overall_score != null || phone.release_year) && (
            <div className="pc-foot">
              {phone.overall_score != null ? (
                <span>
                  Score <b>{phone.overall_score.toFixed(1)}</b>/10
                </span>
              ) : <span />}
              {phone.release_year && <span>{phone.release_year}</span>}
            </div>
          )}
        </div>
      </Link>
    </div>
  )
}

export function PhoneCardSkeleton({ compact }: { compact?: boolean }) {
  return (
    <div>
      <div className="skeleton" style={{ width: '100%', aspectRatio: compact ? '4/3' : '1', borderRadius: 20 }} />
      <div style={{ paddingTop: 14 }}>
        <div className="skeleton" style={{ height: 12, width: '35%', marginBottom: 8 }} />
        <div className="skeleton" style={{ height: 18, width: '88%', marginBottom: 4 }} />
        <div className="skeleton" style={{ height: 18, width: '60%', marginBottom: 10 }} />
        <div className="skeleton" style={{ height: 22, width: '40%', marginBottom: compact ? 0 : 12 }} />
        {!compact && <div className="skeleton" style={{ height: 13, width: '75%' }} />}
      </div>
    </div>
  )
}