'use client'

import { useEffect, useState, useRef } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  BadgeDollarSign,
  Battery,
  Bolt,
  Camera,
  ChevronDown,
  Droplets,
  Feather,
  Gamepad2,
  Layers,
  Monitor,
  Smartphone,
  Waves,
  Zap,
} from 'lucide-react'

import { api } from '@/lib/api'
import { ROUTES } from '@/lib/config'
import { c, f } from '@/lib/tokens'
import { tierStyle } from '@/lib/tiers'
import { formatUsd } from '@/lib/price'
import { valueScoreColor } from '@/lib/valueScore'
import { trackBlockClick } from '@/lib/events'
import {
  DEFAULT_DIAL_VALUE,
  DIAL_MAX,
  DIAL_MIN,
} from '@/lib/priceTiers'
import type { Phone } from '@/lib/types'
import BudgetDial from '@/app/components/BudgetDial'

const PRIORITIES = [
  { id: 'camera', label: 'Camera', icon: <Camera size={14} strokeWidth={1.5} /> },
  { id: 'battery', label: 'Battery', icon: <Battery size={14} strokeWidth={1.5} /> },
  { id: 'performance', label: 'Performance', icon: <Zap size={14} strokeWidth={1.5} /> },
  { id: 'gaming', label: 'Gaming', icon: <Gamepad2 size={14} strokeWidth={1.5} /> },
  { id: 'display', label: 'Display', icon: <Monitor size={14} strokeWidth={1.5} /> },
  { id: 'value', label: 'Best value', icon: <BadgeDollarSign size={14} strokeWidth={1.5} /> },
  { id: 'smooth_display', label: 'High refresh rate', icon: <Waves size={14} strokeWidth={1.5} /> },
  { id: 'fast_charging', label: 'Fast charging', icon: <Bolt size={14} strokeWidth={1.5} /> },
  { id: 'wireless_charging', label: 'Wireless charging', icon: <Zap size={14} strokeWidth={1.5} /> },
  { id: 'compact', label: 'Compact', icon: <Smartphone size={14} strokeWidth={1.5} /> },
  { id: 'lightweight', label: 'Lightweight', icon: <Feather size={14} strokeWidth={1.5} /> },
  { id: 'foldable', label: 'Foldable', icon: <Layers size={14} strokeWidth={1.5} /> },
  { id: 'durability', label: 'Water resistant', icon: <Droplets size={14} strokeWidth={1.5} /> },
]

const COLLAPSED_CHIPS = 6
const MAX_PRIORITIES = 3
const STORE_KEY = 'specmob-dial'

function readStored(): { value: number; priorities: string[] } | null {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) ?? 'null')

    if (!raw || typeof raw.value !== 'number') return null

    const value = Math.min(DIAL_MAX, Math.max(DIAL_MIN, raw.value))
    const priorities = Array.isArray(raw.priorities)
      ? raw.priorities
          .filter((id: string) => PRIORITIES.some(p => p.id === id))
          .slice(0, MAX_PRIORITIES)
      : []

    return { value, priorities }
  } catch {
    return null
  }
}

function joinList(items: string[]): string {
  if (items.length <= 1) return items.join('')
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

function ResultCard({
  phone,
  loading,
  failed,
  value,
  priorities,
  pickHref,
  onRetry,
}: {
  phone: Phone | null
  loading: boolean
  failed: boolean
  value: number
  priorities: string[]
  pickHref: string
  onRetry: () => void
}) {
  const uncapped = value >= DIAL_MAX
  const budgetText = uncapped ? 'at $2,000+' : `up to ${formatUsd(value)}`
  const labels = priorities.map(id => (PRIORITIES.find(p => p.id === id)?.label ?? id).toLowerCase())
  const kicker = labels.length
    ? `Best for ${joinList(labels)} ${budgetText}`
    : `Best phone ${budgetText}`

  if (!phone && loading) {
    return (
      <div className="pd-poster" aria-busy="true">
        <div className="pd-phone"><div className="pd-sk" style={{ width: '46%', height: '100%', borderRadius: 24 }} /></div>
        <div className="pd-info is-static">
          <div className="pd-sk" style={{ height: 16, width: '70%', marginBottom: 16 }} />
          <div className="pd-sk" style={{ height: 40, width: '60%', marginBottom: 16 }} />
          <div className="pd-sk" style={{ height: 48 }} />
        </div>
      </div>
    )
  }

  if (!phone) {
    return (
      <div className="pd-poster">
        <div className="pd-phone is-empty" aria-hidden="true">
          <Smartphone size={56} strokeWidth={1} />
        </div>

        <div className="pd-info is-static">
          <p className="pd-kicker">Best phone {budgetText}</p>
          <div className="pd-name is-sm">{failed ? 'Pick unavailable' : 'No match yet'}</div>
          <p className="pd-empty-text">
            {failed
              ? 'We could not load a pick just now. Try again, or browse the full rankings.'
              : 'Nothing is listed in this range for these priorities yet. Raise the budget or drop a priority.'}
          </p>
        </div>

        <div className="pd-actions">
          {failed && <button type="button" onClick={onRetry} className="pd-btn-primary">Try again</button>}
          <Link href={ROUTES.best} className={failed ? 'pd-btn-ghost' : 'pd-btn-primary'}>
            Browse the rankings
            <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>
      </div>
    )
  }

  const tier = tierStyle(phone.tier)
  const score = phone.overall_score
  const why = priorities.length
    ? phone.match_line ?? phone.reason
    : phone.reason ?? 'Highest Smart Score in this price range.'

  return (
    <div className="pd-poster" style={{ opacity: loading ? 0.55 : 1 }}>
      <Link
        href={phone.path}
        prefetch={false}
        onClick={() => trackBlockClick('hero.card', phone.path, 'home')}
        className="pd-phone"
        aria-label={phone.display_name}
      >
        <span className="pd-floor" aria-hidden="true" />
        {phone.main_image_url ? (
          <img src={phone.main_image_url} alt={phone.display_name} />
        ) : (
          <Smartphone size={64} strokeWidth={1} />
        )}
      </Link>

      <div className="pd-info">
        <p className="pd-kicker">{kicker}</p>

        <div className="pd-id">
          <span>{phone.brand}</span>
          {tier && <span>{tier.label}</span>}
        </div>
        <div className="pd-name">{phone.name}</div>

        <div className="pd-meta">
          <span className="pd-price">{formatUsd(phone.price_usd)}</span>
          {score != null && (
            <span className="pd-score">
              <strong>{score.toFixed(1)}</strong> Smart Score
            </span>
          )}
        </div>

        {why && <p className="pd-why">{why}</p>}
        {phone.over_budget && <p className="pd-warn">Slightly over budget (within 5%).</p>}

        <div className="pd-actions">
          <Link href={phone.path} prefetch={false} className="pd-btn-primary">View specs</Link>
          <Link
            href={pickHref}
            prefetch={false}
            onClick={() => trackBlockClick('hero.top5', pickHref, 'home')}
            className="pd-btn-ghost"
          >
            Top 5 picks
            <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function PriceDial({ initialPick }: { initialPick: Phone | null }) {
  const [value, setValue] = useState(DEFAULT_DIAL_VALUE)
  const [priorities, setPriorities] = useState<string[]>([])
  const [pick, setPick] = useState<Phone | null>(initialPick)
  const [loading, setLoading] = useState(!initialPick)
  const [failed, setFailed] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const [restored, setRestored] = useState(false)
  const [retryTick, setRetryTick] = useState(0)

  const skipFetch = useRef(initialPick !== null)

  const priorityKey = [...priorities].sort().join(',')
  const uncapped = value >= DIAL_MAX

  const pickHref = `${ROUTES.pick}?budget=${value}${
    priorities.length ? `&p=${priorities.map(encodeURIComponent).join(',')}` : ''
  }`

  useEffect(() => {
    const stored = readStored()

    if (stored) {
      setValue(stored.value)
      setPriorities(stored.priorities)
    }

    setRestored(true)
  }, [])

  useEffect(() => {
    if (!restored) return

    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ value, priorities }))
    } catch {}
  }, [restored, value, priorities])

  useEffect(() => {
    if (skipFetch.current) {
      skipFetch.current = false
      return
    }

    const controller = new AbortController()
    setLoading(true)

    const timer = setTimeout(() => {
      api.phones
        .recommend(
          {
            budget: value,
            priorities: priorityKey || undefined,
            limit: 1,
          },
          controller.signal,
        )
        .then(d => {
          setFailed(false)
          setPick(d.phones[0] ?? null)
        })
        .catch(() => {
          if (controller.signal.aborted) return
          setFailed(true)
          setPick(null)
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false)
        })
    }, 250)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [value, priorityKey, retryTick])

  const toggle = (id: string) => {
    setPriorities(prev => {
      if (prev.includes(id)) return prev.filter(x => x !== id)
      return prev.length < MAX_PRIORITIES ? [...prev, id] : prev
    })
  }

  return (
    <section className="pd-wrap" aria-label="Phone budget finder">
      <div className="pd-in">
        <div className="pd-head">
          <h1 className="pd-h1">Find the best phone for your budget</h1>
          <p className="pd-lede">Set what you want to spend. We show the highest-scoring phone up to that price.</p>
          <BudgetDial value={value} onChange={setValue} big />
        </div>

        <div className="pd-card-cell" aria-live="polite">
          <ResultCard
            phone={pick}
            loading={loading}
            failed={failed}
            value={value}
            priorities={priorities}
            pickHref={pickHref}
            onRetry={() => { setFailed(false); setRetryTick(t => t + 1) }}
          />
        </div>

        <div className="pd-chips">
          <p className="pd-chips-label">
            What matters most
            <span>Optional, choose up to {MAX_PRIORITIES}</span>
          </p>

          <div className="pd-chip-row" data-all={showAll}>
            {PRIORITIES.map(p => {
              const active = priorities.includes(p.id)
              const dimmed = priorities.length >= MAX_PRIORITIES && !active

              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={active}
                  disabled={dimmed}
                  onClick={() => toggle(p.id)}
                  className={`pd-chip${active ? ' active' : ''}${PRIORITIES.indexOf(p) >= COLLAPSED_CHIPS ? ' pd-x' : ''}`}
                >
                  {p.icon}
                  {p.label}
                </button>
              )
            })}

            <button type="button" className="pd-more" onClick={() => setShowAll(v => !v)}>
              {showAll ? 'Show fewer' : 'More'}
              <ChevronDown
                size={14}
                strokeWidth={1.5}
                style={{ transform: showAll ? 'rotate(180deg)' : undefined, transition: 'transform 160ms cubic-bezier(.22,1,.36,1)' }}
              />
            </button>
          </div>
        </div>
      </div>

      <style>{PD_CSS}</style>
    </section>
  )
}

const PD_CSS = `
.pd-wrap{--ease:cubic-bezier(.22,1,.36,1);--ink-2:rgba(18,18,18,.72);color:var(--text-1)}
.pd-in{max-width:1240px;margin:0 auto;padding:48px var(--page-px) 56px;min-height:calc(90svh - var(--nav-h));align-content:center;display:grid;gap:40px 64px;grid-template-columns:minmax(0,1fr);grid-template-areas:"head" "chips" "poster"}
.pd-head{grid-area:head;min-width:0}
.pd-card-cell{grid-area:poster;min-width:0}
.pd-chips{grid-area:chips;min-width:0}
.pd-h1{text-wrap:balance;font-family:var(--font-serif);font-weight:600;font-stretch:90%;font-size:clamp(36px,4vw,60px);line-height:1;letter-spacing:-0.035em;margin:0 0 12px;max-width:11em}
.pd-lede{font-size:clamp(16px,1.4vw,18px);line-height:1.55;color:var(--ink-2);margin:0 0 28px;max-width:30rem}
@media(min-width:1024px){
  .pd-in{grid-template-columns:minmax(0,1.2fr) minmax(0,.8fr);grid-template-areas:"head poster" "chips poster";padding-top:40px;padding-bottom:40px}
  .pd-chips{align-self:end}
}
.pd-poster{display:grid;grid-template-columns:minmax(0,34%) minmax(0,1fr);grid-template-areas:"kicker kicker" "phone id" "phone name" "phone meta" "why why" "warn warn" "actions actions";gap:0 28px;align-items:center;min-width:0;transition:opacity 160ms var(--ease)}
.pd-info:not(.is-static){display:contents}
.pd-info.is-static{grid-area:id / id / meta / id}
.pd-phone{grid-area:phone}
.pd-kicker{grid-area:kicker}
.pd-id{grid-area:id;align-self:end}
.pd-name{grid-area:name}
.pd-meta{grid-area:meta;align-self:start}
.pd-why{grid-area:why}
.pd-warn{grid-area:warn}
.pd-actions{grid-area:actions}
.pd-phone{position:relative;display:flex;align-items:center;justify-content:center;box-sizing:border-box;height:clamp(150px,min(15vw,24svh),200px);padding:14px;overflow:hidden;background:var(--surface);border-radius:20px;color:var(--text-3);transition:background 160ms var(--ease)}
.pd-phone:hover{background:var(--surface-2)}
.pd-floor{display:none}
.pd-phone img{position:relative;max-width:100%;max-height:100%;width:auto;height:100%;object-fit:contain}
.pd-info{min-width:0}
.pd-kicker{font-size:14px;line-height:20px;color:var(--ink-2);margin:0 0 20px}
.pd-id{display:flex;gap:12px;font-size:14px;line-height:20px;font-weight:600;margin-bottom:4px}
.pd-id span + span{font-weight:400;color:var(--ink-2)}
.pd-name{font-family:var(--font-serif);font-weight:600;font-stretch:90%;font-size:clamp(30px,3vw,44px);line-height:1;letter-spacing:-0.03em;margin-bottom:16px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.pd-meta{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 16px;margin-bottom:16px}
.pd-price{font-family:var(--font-serif);font-weight:700;font-size:36px;line-height:1;letter-spacing:-0.03em;font-variant-numeric:tabular-nums}
.pd-score{font-size:14px;color:var(--ink-2)}
.pd-score strong{font-size:16px;font-weight:700;color:var(--text-1);margin-right:4px;font-variant-numeric:tabular-nums}
.pd-why{font-size:15px;line-height:1.55;margin:22px 0 16px;max-width:none;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.pd-warn{font-size:14px;line-height:20px;font-weight:600;margin:0 0 16px}
.pd-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:4px}
.pd-btn-primary,.pd-btn-ghost{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:48px;padding:0 24px;border-radius:var(--r-full);font-size:15px;font-weight:600;white-space:nowrap;transition:background 160ms var(--ease),color 160ms var(--ease),border-color 160ms var(--ease)}
.pd-btn-primary{background:var(--text-1);color:#fff;border:2px solid var(--text-1)}
.pd-btn-primary:hover{background:#2C2C2C;border-color:#2C2C2C}
.pd-btn-ghost{color:var(--text-1);border:2px solid var(--text-1)}
.pd-btn-ghost:hover{background:var(--text-1);color:#fff}
.pd-btn-primary:active,.pd-btn-ghost:active{transform:scale(.98)}
.pd-btn-primary:focus-visible,.pd-btn-ghost:focus-visible,.pd-chip:focus-visible,.pd-more:focus-visible,.pd-link:focus-visible,.pd-phone:focus-visible{outline:3px solid var(--text-1);outline-offset:3px}
.pd-phone.is-empty{background:var(--surface);opacity:.75}
.pd-phone.is-empty:hover{background:var(--surface)}
.pd-name.is-sm{font-size:clamp(22px,2.2vw,30px);margin-bottom:10px}
.pd-empty-text{font-size:15px;line-height:1.55;color:var(--ink-2);margin:0}
.pd-link{font-weight:600;text-decoration:underline;text-underline-offset:4px}
.pd-sk{background:rgba(18,18,18,.1);animation:pd-pulse 1.4s ease-in-out infinite}
@keyframes pd-pulse{0%,100%{opacity:1}50%{opacity:.5}}
.pd-chips-label{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 12px;font-size:15px;font-weight:600;margin:0 0 12px}
.pd-chips-label span{font-size:14px;font-weight:400;color:var(--ink-2)}
.pd-chip-row{display:flex;flex-wrap:wrap;gap:8px}
.pd-chip{display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 16px;border-radius:var(--r-full);border:2px solid rgba(18,18,18,.35);background:transparent;color:var(--text-1);font-size:14px;font-weight:500;transition:background 160ms var(--ease),border-color 160ms var(--ease),color 160ms var(--ease)}
.pd-chip:hover:not(:disabled){border-color:var(--text-1)}
.pd-chip.active{background:var(--text-1);border-color:var(--text-1);color:#fff}
.pd-chip:disabled{opacity:.4;cursor:not-allowed}
.pd-more{display:inline-flex;align-items:center;gap:4px;height:40px;padding:0 8px;font-size:14px;font-weight:600}
.pd-chip{flex:0 0 auto}
@media(min-width:1024px){.pd-chip-row:not([data-all="true"]) .pd-x:not(.active){display:none}}
@media(max-width:1023px){
  .pd-in{box-sizing:border-box;min-height:calc(90svh - var(--nav-h));align-content:space-evenly;gap:14px;padding-top:12px;padding-bottom:16px}
  .pd-h1{font-size:clamp(26px,7.4vw,34px);margin-bottom:0;max-width:none}
  .pd-lede{display:none}
  .pd-head .bd-slider{height:54px;margin-top:6px}
  .pd-head .bd-rail{top:14px}
  .pd-head .bd-thumb{top:20px}
  .pd-head .bd-min,.pd-head .bd-max{top:40px}
  .pd-chips-label{margin-bottom:8px;font-size:14px}
  .pd-chips-label span{font-size:13px}
  .pd-chip-row{flex-wrap:nowrap;overflow-x:auto;margin:0 calc(-1 * var(--page-px));padding:2px var(--page-px);scrollbar-width:none;-webkit-overflow-scrolling:touch}
  .pd-chip-row::-webkit-scrollbar{display:none}
  .pd-chip{height:36px;padding:0 14px;font-size:13px}
  .pd-more{display:none}
  .pd-poster{display:grid;grid-template-columns:minmax(0,34%) minmax(0,1fr);grid-template-areas:"kicker kicker" "phone id" "phone name" "phone meta" "why why" "warn warn" "actions actions";gap:0 16px;align-items:center}
  .pd-info:not(.is-static){display:contents}
  .pd-info.is-static{grid-area:id / id / meta / id}
  .pd-phone{grid-area:phone;height:clamp(110px,17svh,150px);padding:8px;border-radius:16px}
  .pd-phone img{max-width:100%}
  .pd-name.is-sm{font-size:clamp(18px,5.4vw,22px);margin-bottom:6px}
  .pd-empty-text{font-size:13px;line-height:1.45}
  .pd-kicker{grid-area:kicker;font-size:12px;line-height:16px;margin-bottom:12px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  .pd-id{grid-area:id;align-self:end;font-size:12px;line-height:16px;margin-bottom:2px}
  .pd-name{grid-area:name;font-size:clamp(22px,6.4vw,28px);margin-bottom:8px}
  .pd-meta{grid-area:meta;align-self:start;gap:2px 12px;margin-bottom:0}
  .pd-price{font-size:26px}
  .pd-score{font-size:12px}
  .pd-score strong{font-size:14px}
  .pd-why{grid-area:why;font-size:14px;line-height:1.45;margin:14px 0 10px;max-width:none;-webkit-line-clamp:3}
  .pd-warn{grid-area:warn;font-size:12px;line-height:16px;margin:0 0 10px}
  .pd-actions{grid-area:actions;display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px}
  .pd-btn-primary,.pd-btn-ghost{min-width:0;height:40px;padding:0 8px;font-size:13px}
  .pd-btn-ghost svg{display:none}
}
@media(max-width:1023px) and (max-height:700px){
  .pd-why{display:none}
  .pd-phone{height:clamp(96px,16svh,130px)}
}
@media(prefers-reduced-motion:reduce){.pd-wrap,.pd-poster,.pd-btn-primary,.pd-btn-ghost,.pd-chip{transition:none}.pd-sk{animation:none}}
@media(min-width:1024px) and (max-height:800px){
  .pd-in{padding-top:24px;padding-bottom:24px;gap:24px 48px}
  .pd-h1{font-size:clamp(34px,3.4vw,46px)}
  .pd-lede{margin-bottom:18px}
  .pd-poster{gap:14px}
  .pd-name{margin-bottom:10px}
}
`