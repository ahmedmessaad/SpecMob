'use client'

import { useRef } from 'react'
import { DIAL_MAX, DIAL_MIN, PRICE_TIERS, dialRatioFromValue, dialValueFromRatio, stepDial } from '@/lib/priceTiers'
import { TIER_COLOR } from '@/lib/tierColor'

const SHORT_LABEL = { d: 'Budget', c: 'Mid-range', b: 'Upper mid', a: 'Flagship', s: 'Ultra' } as const

const ASC = [...PRICE_TIERS].reverse()
const SEGMENTS = ASC.map((t, i) => {
  const from = t.min === 0 ? DIAL_MIN : t.min
  const next = ASC[i + 1]
  const pos = dialRatioFromValue(from) * 100
  return {
    id: t.id,
    label: SHORT_LABEL[t.id],
    from,
    pos,
    end: next ? dialRatioFromValue(next.min) * 100 : 100,
    price: `$${from.toLocaleString('en-US')}`,
  }
})

function activeTierId(value: number): string {
  return PRICE_TIERS.find(t => value >= t.min)?.id ?? 'd'
}

interface Props {
  value: number
  onChange: (v: number) => void
  disabled?: boolean
}

export default function DialTrack({ value, onChange, disabled = false }: Props) {
  const track = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const pct = dialRatioFromValue(value) * 100
  const active = activeTierId(value)

  const fromX = (x: number) => {
    const el = track.current
    if (!el || disabled) return
    const rect = el.getBoundingClientRect()
    onChange(dialValueFromRatio((x - rect.left) / rect.width))
  }

  return (
    <div
      ref={track}
      className="dt"
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label="Budget"
      aria-disabled={disabled}
      aria-valuemin={DIAL_MIN}
      aria-valuemax={DIAL_MAX}
      aria-valuenow={value}
      aria-valuetext={value >= DIAL_MAX ? '$2,000 and above' : `Up to $${value}`}
      onPointerDown={e => { if (disabled) return; e.currentTarget.setPointerCapture(e.pointerId); dragging.current = true; fromX(e.clientX) }}
      onPointerMove={e => { if (dragging.current) fromX(e.clientX) }}
      onPointerUp={() => { dragging.current = false }}
      onPointerCancel={() => { dragging.current = false }}
      onKeyDown={e => {
        if (disabled) return
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); onChange(stepDial(value, 1, e.shiftKey ? 10 : 1)) }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); onChange(stepDial(value, -1, e.shiftKey ? 10 : 1)) }
      }}
    >
      <div className="dt-rail" aria-hidden="true">
        {SEGMENTS.map(s => (
          <i key={s.id} className="dt-seg" style={{ left: `${s.pos}%`, width: `${s.end - s.pos}%`, background: TIER_COLOR[s.id] }} />
        ))}
        <i className="dt-rest" style={{ left: `${pct}%` }} />
      </div>
      <div className="dt-thumb" style={{ left: `${pct}%` }} />
      <ul className="dt-ticks" aria-hidden="true">
        {SEGMENTS.map(s => (
          <li key={s.id} className={s.id === active ? 'is-on' : undefined} style={{ left: `${s.pos}%`, maxWidth: `calc(${s.end - s.pos}% - 8px)`, ['--tc' as string]: TIER_COLOR[s.id] }}>
            <span className="dt-name">{s.label}</span>
            <span className="dt-from">{s.price}</span>
          </li>
        ))}
      </ul>
      <style>{`
        .dt{position:relative;width:100%;align-self:stretch;height:84px;margin-top:24px;touch-action:none;cursor:pointer;user-select:none}
        .dt-rail{position:absolute;left:0;right:0;top:17px;height:10px;border-radius:5px;overflow:hidden}
        .dt-seg{position:absolute;top:0;bottom:0}
        .dt-seg + .dt-seg{box-shadow:inset 3px 0 0 var(--bg)}
        .dt-rest{position:absolute;top:0;bottom:0;right:0;background:color-mix(in srgb,var(--bg) 68%,transparent)}
        .dt-thumb{position:absolute;top:22px;width:32px;height:32px;border-radius:50%;background:var(--text-1);border:4px solid #fff;transform:translate(-50%,-50%);box-shadow:0 2px 8px rgba(18,18,18,.28)}
        .dt:focus-visible{outline:none}
        .dt:focus-visible .dt-thumb{outline:2px solid var(--text-1);outline-offset:3px}
        .dt-ticks{list-style:none;margin:0;padding:0;position:absolute;left:0;right:0;top:42px}
        .dt-ticks li{position:absolute;top:0;min-width:0;display:flex;flex-direction:column;gap:2px;padding-left:8px;border-left:1px solid rgba(18,18,18,.3);pointer-events:none}
        .dt-name::before{content:'';display:inline-block;width:8px;height:8px;margin-right:6px;border-radius:50%;background:var(--tc)}
        .dt-name{font-size:13px;line-height:16px;color:rgba(18,18,18,.68);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:color 160ms cubic-bezier(.22,1,.36,1)}
        .dt-from{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;line-height:16px;color:rgba(18,18,18,.68);font-variant-numeric:tabular-nums}
        .dt-ticks li.is-on .dt-name{color:var(--text-1);font-weight:600}
        @media(max-width:760px){.dt-name::before{display:none}}
        @media(max-width:520px){.dt-ticks li:not(.is-on) .dt-name,.dt-ticks li:not(.is-on) .dt-from{visibility:hidden}}
        @media(prefers-reduced-motion:reduce){.dt-name{transition:none}}
      `}</style>
    </div>
  )
}
