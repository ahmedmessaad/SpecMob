'use client'
import { useState, useEffect, useRef, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import {
  ArrowRight, Camera, Battery, Zap, Smartphone, Feather, Monitor, Bolt,
  BadgeDollarSign, Check, Info, Gamepad2, Layers, Droplets, Waves,
  Scale, RefreshCw, X, ArrowLeft, Pencil,
} from 'lucide-react'
import Navbar from '@/app/components/Navbar'
import Footer from '@/app/components/Footer'
import CompareBar from '@/app/components/CompareBar'
import { useToast } from '@/app/components/Toast'
import { api } from '@/lib/api'
import { ROUTES, MAX_COMPARE } from '@/lib/config'
import { formatUsd } from '@/lib/price'
import { c } from '@/lib/tokens'
import {
  budgetBounds, DEFAULT_DIAL_VALUE, DIAL_MAX, DIAL_MIN, PRICE_TIERS, getPriceTier,
  isPriceTierId, tierRangeText, type PriceTierId,
} from '@/lib/priceTiers'
import { TIER_STYLE } from '@/lib/tiers'
import type { Phone, TierId } from '@/lib/types'
import { analytics } from '@/lib/analytics'
import DialTrack from '@/app/components/dial/DialTrack'
import PickGuide from '@/app/pick/PickGuide'
import { TIER_COLOR } from '@/lib/tierColor'

const STORE_KEY = 'specmob-dial'
const MAX_PRIORITIES = 3
const QUICK_AMOUNTS = [300, 500, 800, 1200]
const STEP_NAMES = ['Budget', 'Priorities', 'Top 5']

const PRIORITIES = [
  { id: 'camera',            label: 'Camera quality',       short: 'Camera',      desc: 'Great photos & video',          icon: <Camera size={15} strokeWidth={1.5} /> },
  { id: 'battery',           label: 'Battery life',         short: 'Battery',     desc: 'Last all day and beyond',       icon: <Battery size={15} strokeWidth={1.5} /> },
  { id: 'performance',       label: 'Performance',          short: 'Performance', desc: 'No lag, fast for anything',     icon: <Zap size={15} strokeWidth={1.5} /> },
  { id: 'gaming',            label: 'Gaming',               short: 'Gaming',      desc: 'Sustained high frame rates',    icon: <Gamepad2 size={15} strokeWidth={1.5} /> },
  { id: 'display',           label: 'Display quality',      short: 'Display',     desc: 'Sharp, bright, smooth',         icon: <Monitor size={15} strokeWidth={1.5} /> },
  { id: 'value',             label: 'Best value',           short: 'Best value',  desc: 'Most specs per dollar',         icon: <BadgeDollarSign size={15} strokeWidth={1.5} /> },
  { id: 'compact',           label: 'Compact size',         short: 'Compact',     desc: 'Easy to use one-handed',        icon: <Smartphone size={15} strokeWidth={1.5} /> },
  { id: 'lightweight',       label: 'Lightweight',          short: 'Lightweight', desc: "Doesn't weigh you down",        icon: <Feather size={15} strokeWidth={1.5} /> },
  { id: 'smooth_display',    label: 'High refresh rate',    short: '120Hz+',      desc: '120Hz+ for scrolling & games',  icon: <Waves size={15} strokeWidth={1.5} /> },
  { id: 'fast_charging',     label: 'Fast charging',        short: 'Fast charge', desc: 'Quick top-ups, less waiting',   icon: <Bolt size={15} strokeWidth={1.5} /> },
  { id: 'wireless_charging', label: 'Wireless charging',    short: 'Wireless',    desc: 'Drop it on a pad, no cable',    icon: <Zap size={15} strokeWidth={1.5} /> },
  { id: 'foldable',          label: 'Foldable',             short: 'Foldable',    desc: 'Fold-out or flip form factor',  icon: <Layers size={15} strokeWidth={1.5} /> },
  { id: 'durability',        label: 'Water/dust resistant', short: 'Water proof', desc: 'Rated for rain, splashes, dust', icon: <Droplets size={15} strokeWidth={1.5} /> },
]

const PRIORITY_IDS = new Set(PRIORITIES.map(p => p.id))

interface RecommendMeta {
  budgetWidened: boolean
  insufficientMatches: boolean
  effectiveMin: number | null
}

function parseBudgetParam(raw: string | null): number | null {
  const n = Number(raw)
  return raw && Number.isFinite(n) && n >= DIAL_MIN ? Math.min(n, DIAL_MAX) : null
}

function parsePriorityParam(raw: string | null): string[] {
  if (!raw) return []
  return Array.from(new Set(raw.split(',').map(s => s.trim()).filter(id => PRIORITY_IDS.has(id)))).slice(0, MAX_PRIORITIES)
}

function readStored(): { value: number; priorities: string[] } | null {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) ?? 'null')
    if (!raw || typeof raw.value !== 'number') return null
    return {
      value: Math.min(DIAL_MAX, Math.max(DIAL_MIN, raw.value)),
      priorities: Array.isArray(raw.priorities) ? parsePriorityParam(raw.priorities.join(',')) : [],
    }
  } catch {
    return null
  }
}

const money = (n: number) => `$${n.toLocaleString('en-US')}`

function StepIntro({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="pk-intro">
      <h2>{title}</h2>
      <p>{sub}</p>
    </div>
  )
}

function BudgetFigure({
  budget, onBudget, activeTier, onClearTier, rangeText,
}: {
  budget: number
  onBudget: (v: number) => void
  activeTier: { name: string; range: string } | null
  onClearTier: () => void
  rangeText: string
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const shown = draft ?? (budget >= DIAL_MAX ? '2,000+' : budget.toLocaleString('en-US'))

  const commitDraft = () => {
    if (draft === null) return
    const n = Number(draft)
    if (draft !== '' && Number.isFinite(n)) onBudget(Math.min(DIAL_MAX, Math.max(DIAL_MIN, n)))
    setDraft(null)
  }

  return (
    <div className="pk-fig">
      <label className="pk-amount">
        <span className="pk-upto">{budget >= DIAL_MAX ? 'No limit' : 'Up to'}</span>
        <span className="pk-numrow">
          <span className="pk-cur">$</span>
          <input
            className="pk-input"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            aria-label="Maximum budget in US dollars"
            value={shown}
            style={{ width: `${Math.max(3, shown.length) * 0.56 + 0.3}em` }}
            onFocus={e => { setDraft(String(budget)); requestAnimationFrame(() => e.target.select()) }}
            onChange={e => {
              const digits = e.target.value.replace(/\D/g, '').slice(0, 5)
              setDraft(digits)
              const n = Number(digits)
              if (digits && n >= DIAL_MIN) onBudget(Math.min(DIAL_MAX, n))
            }}
            onBlur={commitDraft}
            onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur() }}
          />
        </span>
      </label>

      <DialTrack value={budget} onChange={v => { setDraft(null); onBudget(v) }} />

      <div className="pk-quick" role="group" aria-label="Quick amounts">
        {QUICK_AMOUNTS.map(q => (
          <button key={q} type="button" className={`pk-chip${!activeTier && budget === q ? ' is-on' : ''}`} onClick={() => { setDraft(null); onBudget(q) }}>
            {money(q)}
          </button>
        ))}
        <button type="button" className={`pk-chip${!activeTier && budget >= DIAL_MAX ? ' is-on' : ''}`} onClick={() => { setDraft(null); onBudget(DIAL_MAX) }}>
          No limit
        </button>
      </div>

      {activeTier ? (
        <button type="button" className="pk-tier" onClick={onClearTier}>
          <span>{activeTier.name}, {activeTier.range}</span>
          <X size={16} strokeWidth={1.5} aria-label="Switch back to an amount" />
        </button>
      ) : (
        <p className="pk-range">Showing phones priced <b>{rangeText}</b></p>
      )}
    </div>
  )
}

function StaticFigure({
  budget, activeTier, onEdit,
}: {
  budget: number
  activeTier: { name: string; range: string } | null
  onEdit: () => void
}) {
  return (
    <div className="pk-fig is-static">
      {activeTier ? (
        <>
          <span className="pk-upto">Price tier</span>
          <span className="pk-staticnum is-text">{activeTier.name}</span>
          <span className="pk-range">{activeTier.range}</span>
        </>
      ) : (
        <>
          <span className="pk-upto">{budget >= DIAL_MAX ? 'No limit' : 'Up to'}</span>
          <span className="pk-staticnum"><span className="pk-cur">$</span>{budget >= DIAL_MAX ? '2,000+' : budget.toLocaleString('en-US')}</span>
        </>
      )}
      <button type="button" className="pk-edit" onClick={onEdit}>Change budget</button>
    </div>
  )
}

function TierInsight({ budget, tierId }: { budget: number; tierId: PriceTierId | null }) {
  const tier = tierId ? getPriceTier(tierId) : PRICE_TIERS.find(t => budget >= t.min) ?? PRICE_TIERS[PRICE_TIERS.length - 1]
  if (!tier) return null

  return (
    <div className="pk-insight">
      <p className="pk-insight-lead">
        {tierId ? 'You are looking at' : budget >= DIAL_MAX ? 'With no limit you are shopping in' : `At ${money(budget)} you are shopping in`}
      </p>
      <h3 className="pk-insight-name">
        <i style={{ background: TIER_COLOR[tier.id] }} aria-hidden="true" />
        {tier.name}
      </h3>
      <p className="pk-insight-blurb">{tier.blurb}</p>
      <p className="pk-insight-ex"><span>Typical phones</span>{tier.examples}</p>
    </div>
  )
}

function PriorityStep({ selected, onToggle }: { selected: string[]; onToggle: (id: string) => void }) {
  const full = selected.length >= MAX_PRIORITIES

  return (
    <div>
      <StepIntro title="What matters most?" sub="Pick up to 3 and we rank the phones that are strongest in those areas first." />
      <div className="pk-prios" role="group" aria-label="Priorities">
        {PRIORITIES.map(p => {
          const on = selected.includes(p.id)
          return (
            <button
              key={p.id}
              type="button"
              className={`pk-prio${on ? ' is-on' : ''}`}
              aria-pressed={on}
              disabled={full && !on}
              onClick={() => onToggle(p.id)}
            >
              <span className="pk-prio-icon">{p.icon}</span>
              <span className="pk-prio-text">
                <b>{p.label}</b>
                <small>{p.desc}</small>
              </span>
              {on && <Check size={16} strokeWidth={2} aria-hidden="true" />}
            </button>
          )
        })}
      </div>
      <p className="pk-count" aria-live="polite">
        {selected.length === 0 ? 'Optional. Skip it if you only want the best phone for the money.' : `${selected.length} of ${MAX_PRIORITIES} selected`}
      </p>
    </div>
  )
}

function ResultCard({
  phone, rank, isBest, onCompare, isCompared, budget,
}: {
  phone: Phone
  rank: number
  isBest: boolean
  onCompare: (p: Phone) => void
  isCompared: boolean
  budget: number | null
}) {
  const outOfBudget = phone.over_budget === true
  const belowRange = (phone as Phone & { below_range?: boolean }).below_range === true
  const tier = phone.tier ? TIER_STYLE[phone.tier as TierId] : null
  const why = phone.match_line ?? phone.reason ?? (tier ? `A ${tier.label} pick in your price range.` : 'In your price range.')
  const trade = outOfBudget
    ? `Priced at ${phone.price_usd != null ? money(Math.round(phone.price_usd)) : 'slightly more'}, slightly above your ${budget != null ? `${money(budget)} ` : ''}budget (within 5%).`
    : phone.tradeoff_line ?? null

  const meta = (
    <div className="rc-meta">
      <span>{phone.brand}</span>
      <span>{phone.release_year}</span>
      {tier && <span className="rc-tier"><i style={{ background: tier.color }} />{tier.label}</span>}
    </div>
  )

  const copy = (
    <>
      <p className="rc-why">{why}</p>
      {trade && (
        <p className="rc-trade">
          <span>{outOfBudget ? 'Price' : 'Trade-off'}</span>
          {trade}
        </p>
      )}
    </>
  )

  const foot = (
    <div className="rc-foot">
      <div className="rc-price">
        <span>{formatUsd(phone.price_usd)}</span>
        {outOfBudget && <small>Within 5% over budget</small>}
        {belowRange && <small className="is-muted">Below your range</small>}
      </div>
      <div className="rc-actions">
        <button type="button" className={`rc-btn${isCompared ? ' is-active' : ''}`} onClick={() => onCompare(phone)} aria-pressed={isCompared}>
          {isCompared ? <Check size={15} strokeWidth={2} /> : <Scale size={15} strokeWidth={1.5} />}
          {isCompared ? 'In compare' : 'Compare'}
        </button>
        <Link href={phone.path} className="rc-btn is-primary">
          View specs
          <ArrowRight size={15} strokeWidth={1.5} />
        </Link>
      </div>
    </div>
  )

  if (isBest) {
    return (
      <article className="rc rc-best">
        <div className="rc-stage">
          <span className="rc-floor" aria-hidden="true" />
          <div className="rc-photo">
            {phone.main_image_url
              ? <img src={phone.main_image_url} alt={phone.display_name} />
              : <Smartphone size={48} color={c.borderHover} strokeWidth={1} />}
          </div>
        </div>
        <div className="rc-body">
          <p className="rc-label"><i />Best match</p>
          <h3 className="rc-name">{phone.display_name}</h3>
          {meta}
          {copy}
          {foot}
        </div>
      </article>
    )
  }

  return (
    <article className="rc rc-row">
      <span className="rc-rank" aria-label={`Rank ${rank}`}>{rank}</span>
      <div className="rc-img">
        {phone.main_image_url
          ? <img src={phone.main_image_url} alt={phone.display_name} loading="lazy" />
          : <Smartphone size={24} color={c.borderHover} strokeWidth={1} />}
      </div>
      <div className="rc-main">
        <h3 className="rc-name">{phone.display_name}</h3>
        {meta}
        {copy}
        {foot}
      </div>
    </article>
  )
}

function Skeleton() {
  return (
    <div aria-hidden="true">
      <div className="rc rc-best pk-skel" style={{ height: 320 }} />
      {[0, 1, 2].map(i => <div key={i} className="pk-skel" style={{ height: 120, marginTop: 24, borderRadius: 16 }} />)}
    </div>
  )
}

function EmptyState({
  budget, tierId, onCompare, compareIds,
}: {
  budget: number
  tierId: PriceTierId | null
  onCompare: (p: Phone) => void
  compareIds: number[]
}) {
  const [fallback, setFallback] = useState<Phone[]>([])
  const [scope, setScope] = useState<'budget' | 'all'>('budget')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        let res = await api.phones.recommend(tierId ? { tier: tierId, limit: 3 } : { budget, limit: 3 })
        let s: 'budget' | 'all' = 'budget'
        if (res.phones.length === 0) {
          res = await api.phones.recommend({ limit: 3 })
          s = 'all'
        }
        if (!cancelled) { setFallback(res.phones as Phone[]); setScope(s) }
      } catch {
        if (!cancelled) setFallback([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => { cancelled = true }
  }, [budget, tierId])

  return (
    <div>
      <div className="pk-state">
        <h3>No phone fits every priority</h3>
        <p>
          {fallback.length > 0
            ? scope === 'budget'
              ? 'Here are the top rated phones in this price range instead. Remove a priority or raise the budget to widen the list.'
              : 'Nothing is listed in this budget yet, so here are the top rated phones overall.'
            : loading ? 'Finding the closest picks...' : 'Try a different budget or fewer priorities.'}
        </p>
      </div>
      {fallback.map((phone, i) => (
        <ResultCard
          key={phone.id}
          phone={phone}
          rank={i + 1}
          isBest={i === 0}
          onCompare={onCompare}
          isCompared={compareIds.includes(phone.id)}
          budget={tierId ? null : budget}
        />
      ))}
    </div>
  )
}

function PickPageContent() {
  const searchParams = useSearchParams()
  const { toast } = useToast()

  const hasLink = ['budget', 'tier'].some(k => searchParams.get(k))
  const [step, setStep] = useState<number>(() => {
    const s = parseInt(searchParams.get('step') ?? (hasLink ? '3' : '1'), 10)
    return [1, 2, 3].includes(s) ? s : 1
  })
  const [dir, setDir] = useState<'fwd' | 'back'>('fwd')
  const [budget, setBudget] = useState<number>(() => parseBudgetParam(searchParams.get('budget')) ?? DEFAULT_DIAL_VALUE)
  const [tierId, setTierId] = useState<PriceTierId | null>(() => {
    const t = searchParams.get('tier')
    return isPriceTierId(t) ? t : null
  })
  const [priorities, setPriorities] = useState<string[]>(() => parsePriorityParam(searchParams.get('p') ?? searchParams.get('priority')))
  const [ready, setReady] = useState(false)
  const [touched, setTouched] = useState(false)

  const [results, setResults] = useState<Phone[] | null>(null)
  const [meta, setMeta] = useState<RecommendMeta | null>(null)
  const [busy, setBusy] = useState(true)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const reported = useRef(false)
  const [comparePhones, setComparePhones] = useState<Phone[]>([])

  useEffect(() => {
    analytics.pickStart()
    const hasUrlState = ['budget', 'tier', 'p', 'priority'].some(k => searchParams.get(k))
    if (!hasUrlState) {
      const stored = readStored()
      if (stored) {
        setBudget(stored.value)
        setPriorities(stored.priorities)
      }
    }
    setReady(true)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!ready) return
    try { localStorage.setItem(STORE_KEY, JSON.stringify({ value: budget, priorities })) } catch {}
    if (!touched) return

    const timer = setTimeout(() => {
      const params = new URLSearchParams()
      params.set('step', String(step))
      if (tierId) params.set('tier', tierId)
      else params.set('budget', String(budget))
      if (priorities.length > 0) params.set('p', priorities.join(','))
      window.history.replaceState(null, '', `/pick?${params.toString()}`)
    }, 300)

    return () => clearTimeout(timer)
  }, [ready, touched, step, budget, tierId, priorities])

  const priorityKey = [...priorities].sort().join(',')

  useEffect(() => {
    if (!ready || step !== 3) return
    const controller = new AbortController()
    let retryTimer: ReturnType<typeof setTimeout> | undefined
    setBusy(true)
    setFailed(false)

    const run = (n: number) => {
      api.phones
        .recommend(
          { ...(tierId ? { tier: tierId } : { budget }), priorities: priorityKey || undefined, limit: 5 },
          controller.signal,
        )
        .then(data => {
          setResults(data.phones as Phone[])
          setMeta({
            budgetWidened: data.budget_widened,
            insufficientMatches: data.insufficient_matches,
            effectiveMin: data.effective_price_range?.min ?? null,
          })
          setBusy(false)
          if (!reported.current) {
            reported.current = true
            analytics.pickComplete({
              priorities: priorityKey,
              result_count: data.phones.length,
              max_price: data.requested_price_range?.max ?? undefined,
              min_price: data.requested_price_range?.min ?? undefined,
            })
          }
        })
        .catch(() => {
          if (controller.signal.aborted) return
          if (n < 2) {
            retryTimer = setTimeout(() => run(n + 1), 1500 * (n + 1))
            return
          }
          setFailed(true)
          setBusy(false)
        })
    }

    const timer = setTimeout(() => run(0), 200)
    return () => { clearTimeout(timer); clearTimeout(retryTimer); controller.abort() }
  }, [ready, step, tierId ? null : budget, tierId, priorityKey, attempt]) // eslint-disable-line react-hooks/exhaustive-deps

  const go = (n: number) => {
    if (n === step || n < 1 || n > 3) return
    setTouched(true)
    setDir(n > step ? 'fwd' : 'back')
    setStep(n)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const handleBudget = (v: number) => { setTouched(true); setTierId(null); setBudget(v) }
  const handleTierClear = () => { setTouched(true); setTierId(null) }
  const handleToggle = (id: string) => {
    setTouched(true)
    setPriorities(prev => prev.includes(id) ? prev.filter(x => x !== id) : prev.length >= MAX_PRIORITIES ? prev : [...prev, id])
  }
  const handleTierPick = (id: PriceTierId) => {
    setTouched(true)
    setTierId(id)
    setDir('back')
    setStep(1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCompare = (phone: Phone) => {
    setComparePhones(prev => {
      if (prev.find(p => p.id === phone.id)) {
        toast('Removed from compare', 'info')
        return prev.filter(p => p.id !== phone.id)
      }
      if (prev.length >= MAX_COMPARE) {
        toast(`Maximum ${MAX_COMPARE} phones in compare`, 'error')
        return prev
      }
      toast('Added to compare', 'success')
      analytics.compareAddPhone(phone, prev.length + 1)
      return [...prev, phone]
    })
  }
  const compareIds = comparePhones.map(p => p.id)

  const activeTier = tierId ? getPriceTier(tierId) : null
  const bounds = budgetBounds(budget)
  const dialRange = bounds.max == null ? `${money(bounds.min)}+` : `${money(bounds.min)} – ${money(bounds.max)}`
  const budgetLabel = activeTier ? activeTier.name : budget >= DIAL_MAX ? 'No limit' : `Up to ${money(budget)}`
  const heading = activeTier
    ? `Top 5 ${activeTier.name} phones`
    : budget >= DIAL_MAX ? 'Top 5 phones at $2,000+' : `Top 5 phones up to ${money(budget)}`
  const priorityLabels = priorities.map(id => PRIORITIES.find(p => p.id === id)?.label ?? id)
  const prioritySummary = priorityLabels.length > 0 ? priorityLabels.join(', ') : 'Any'
  const top3 = (results ?? []).filter(p => p.over_budget !== true).slice(0, 3)
  const summaries = [budgetLabel, prioritySummary, results && step === 3 && !failed ? `${results.length} phone${results.length === 1 ? '' : 's'}` : '']

  const tierInfo = activeTier ? { name: activeTier.name, range: tierRangeText(activeTier) } : null

  return (
    <div style={{ minHeight: '100vh', background: c.bg }}>
      <Navbar />
      <main>
        <div className={`pk${step > 1 ? ' is-compact' : ''}`}>
        <aside className="pk-field">
          <div className="pk-field-in">
            <div>
              <h1>Pick a phone</h1>
              <p className="pk-sub">Which phone should you buy? Two quick questions, then a ranked top 5 with the trade-offs spelled out.</p>

              <nav aria-label="Progress">
                <ol className="pk-prog">
                  {STEP_NAMES.map((name, i) => {
                    const n = i + 1
                    const state = n < step ? 'is-done' : n === step ? 'is-active' : ''
                    return (
                      <li key={name} className={state}>
                        <button type="button" onClick={() => go(n)} aria-current={n === step ? 'step' : undefined}>
                          <span className="pk-num">{n < step ? <Check size={14} strokeWidth={2} /> : n}</span>
                          {name}
                        </button>
                      </li>
                    )
                  })}
                </ol>
              </nav>
            </div>

            <div>
              {step === 1 ? (
                <BudgetFigure
                  budget={budget}
                  onBudget={handleBudget}
                  activeTier={tierInfo}
                  onClearTier={handleTierClear}
                  rangeText={dialRange}
                />
              ) : (
                <>
                  <StaticFigure budget={budget} activeTier={tierInfo} onEdit={() => go(1)} />
                  <p className="pk-prio-sum">
                    <span>Priorities</span>
                    {prioritySummary}
                    <button type="button" className="pk-edit" onClick={() => go(2)}>Change</button>
                  </p>
                </>
              )}
            </div>
          </div>
        </aside>

        <section className="pk-pane" aria-live="polite">
          <div key={step} className={`pk-stage ${dir}`}>
            {step === 1 && (
              <div>
                <StepIntro title="How much do you want to spend?" sub="Drag the dial or type an amount. We will only show phones up to that price." />
                <TierInsight budget={budget} tierId={tierId} />
              </div>
            )}

            {step === 2 && <PriorityStep selected={priorities} onToggle={handleToggle} />}

            {step === 3 && (
              <div aria-busy={busy}>
                <div className="pk-results-head">
                  <div style={{ minWidth: 0 }}>
                    <h2>{heading}</h2>
                    {priorityLabels.length > 0 && <p>Ranked for {priorityLabels.map(l => l.toLowerCase()).join(', ')}</p>}
                  </div>
                  {top3.length >= 2 && !failed && (
                    <Link href={ROUTES.comparePair(...top3.map(p => p.full_slug))} className="rc-btn is-primary pk-compare-top">
                      <Scale size={16} strokeWidth={1.5} />
                      Compare top {top3.length}
                    </Link>
                  )}
                </div>

                {failed ? (
                  <div className="pk-state">
                    <h3>Could not load your matches</h3>
                    <p>The server may be waking up. This usually clears in a few seconds.</p>
                    <button type="button" className="rc-btn is-primary" onClick={() => setAttempt(a => a + 1)}>
                      <RefreshCw size={16} strokeWidth={1.5} />
                      Try again
                    </button>
                  </div>
                ) : results === null ? (
                  <Skeleton />
                ) : (
                  <div style={{ opacity: busy ? 0.55 : 1, transition: 'opacity 0.15s' }}>
                    {meta?.insufficientMatches && results.length > 0 && (
                      <p className="pk-note is-warn">
                        <Info size={18} strokeWidth={1.5} />
                        <span>Only {results.length} phone{results.length !== 1 ? 's' : ''} match{results.length === 1 ? 'es' : ''} every requirement you picked. That is the full catalog for this combination right now.</span>
                      </p>
                    )}
                    {meta?.budgetWidened && !tierId && (
                      <p className="pk-note">
                        <Info size={18} strokeWidth={1.5} />
                        <span>Not enough matches in this range, so we lowered the floor{meta.effectiveMin != null ? ` to ${money(Math.round(meta.effectiveMin))}` : ''}. Your ceiling of {bounds.max != null ? money(bounds.max) : 'no limit'} stays the same.</span>
                      </p>
                    )}

                    {results.length === 0 ? (
                      <EmptyState budget={budget} tierId={tierId} onCompare={handleCompare} compareIds={compareIds} />
                    ) : (
                      results.map((phone, i) => (
                        <ResultCard
                          key={phone.id}
                          phone={phone}
                          rank={i + 1}
                          isBest={i === 0}
                          onCompare={handleCompare}
                          isCompared={compareIds.includes(phone.id)}
                          budget={tierId ? null : budget}
                        />
                      ))
                    )}
                  </div>
                )}

                <Link href={ROUTES.best} className="pk-more-link">
                  Browse the best-of lists
                  <ArrowRight size={16} strokeWidth={1.5} />
                </Link>
              </div>
            )}
          </div>

          {step < 3 && (
            <div className="pk-actions">
              {step > 1 && (
                <button type="button" className="rc-btn" onClick={() => go(step - 1)}>
                  <ArrowLeft size={16} strokeWidth={1.5} />
                  Back
                </button>
              )}
              <button type="button" className="rc-btn is-primary pk-next" onClick={() => go(step + 1)}>
                {step === 1 ? 'Continue' : priorities.length === 0 ? 'Skip and see my top 5' : 'See my top 5'}
                <ArrowRight size={16} strokeWidth={1.5} />
              </button>
            </div>
          )}
        </section>

        </div>

        <section className="pk-info" aria-labelledby="pick-how-it-works">
          <h2 id="pick-how-it-works">How it works</h2>
          <p className="pk-lead">
            Not sure which phone to buy? Set what you can spend and, if you like, what matters most. You get a ranked top 5 with the trade-offs of each pick spelled out. No spec knowledge needed.
          </p>

          <ol className="pk-steps">
            <li>
              <span>1</span>
              <div>
                <h3>Set your budget</h3>
                <p>Drag the dial to the most you want to spend. It works as a ceiling, with a small allowance for regional price differences.</p>
              </div>
            </li>
            <li>
              <span>2</span>
              <div>
                <h3>Choose priorities</h3>
                <p>Pick up to 3 things that matter, such as camera, battery or gaming. Skip it if you only want the best phone for the money.</p>
              </div>
            </li>
            <li>
              <span>3</span>
              <div>
                <h3>Compare your matches</h3>
                <p>See a one-line reason and trade-off for each phone, then compare your favourites side by side, up to 4 at a time.</p>
              </div>
            </li>
          </ol>

          <div className="pk-cols">
            <article>
              <h2>Price tiers</h2>
              <p>Prefer a range to an exact number? Each tier groups phones that compete with each other.</p>
              <ul>
                {PRICE_TIERS.map(t => (
                  <li key={t.id}>
                    <button type="button" className="pk-linkbtn" onClick={() => handleTierPick(t.id)}>{t.name}</button>
                    {' '}({tierRangeText(t)}): {t.blurb}
                  </li>
                ))}
              </ul>
            </article>
            <article>
              <h2>What you can prioritise</h2>
              <p>Choose up to three. Some, like foldable, are strict requirements; the rest shift the ranking toward phones that are strong in those areas.</p>
              <ul>
                {PRIORITIES.map(p => (
                  <li key={p.id}><strong>{p.label}</strong>: {p.desc}</li>
                ))}
              </ul>
            </article>
          </div>

          <div className="pk-cols">
            <article>
              <h2>How are phones ranked?</h2>
              <p>
                Phones are scored the same way for every brand, and sponsors or affiliate links never change a result. Your budget sets the range, your priorities decide the order, and no brand takes more than two of the five slots. If you pick a strict requirement such as foldable, phones without it are left out.
              </p>
              <Link href={ROUTES.methodology} className="pk-textlink">How we score</Link>
            </article>
            <article>
              <h2>Want more options?</h2>
              <p>Explore our curated rankings for the best phones in different categories and price ranges.</p>
              <Link href={ROUTES.best} className="pk-textlink">Browse the best phone rankings <ArrowRight size={14} strokeWidth={1.5} /></Link>
            </article>
          </div>
        </section>
        <PickGuide />
      </main>
      <Footer />
      <CompareBar
        phones={comparePhones}
        onRemove={id => setComparePhones(prev => prev.filter(p => p.id !== id))}
        onClear={() => setComparePhones([])}
      />

      <style>{`
        .pk, .pk-info { --ease: cubic-bezier(.22, 1, .36, 1); --ink-2: rgba(18,18,18, .72); }
        .pk { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); min-height: calc(90svh - var(--nav-h)); }
        .pk-field { background: var(--surface); border-right: 1px solid var(--border); }
        .pk-field-in { position: sticky; top: var(--nav-h); min-height: calc(90svh - var(--nav-h)); display: flex; flex-direction: column; justify-content: space-between; gap: 32px; padding: 40px clamp(24px, 4vw, 64px) 32px; }
        .pk-field h1 { text-wrap: balance; font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: clamp(40px, 4.4vw, 64px); line-height: 1; letter-spacing: -0.035em; color: var(--text-1); margin: 0 0 16px; }
        .pk-sub { margin: 0 0 32px; font-size: 16px; line-height: 1.55; color: var(--ink-2); max-width: 28rem; }
        .pk-prog { list-style: none; margin: 0; padding: 0; display: flex; gap: 24px; flex-wrap: wrap; }
        .pk-prog button { display: inline-flex; align-items: center; gap: 8px; padding: 8px 0; font-size: 15px; font-weight: 500; color: var(--ink-2); background: none; border: 0; border-bottom: 3px solid transparent; cursor: pointer; }
        .pk-prog .is-active button { color: var(--text-1); font-weight: 700; border-bottom-color: var(--text-1); }
        .pk-prog .is-done button { color: var(--text-1); }
        .pk-num { font-variant-numeric: tabular-nums; display: inline-flex; align-items: center; }

        .pk-fig { display: flex; flex-direction: column; align-items: flex-start; }
        .pk-fig .dt { align-self: stretch; }
        .pk-amount { display: flex; flex-direction: column; gap: 4px; cursor: text; }
        .pk-upto { font-size: 18px; line-height: 24px; font-weight: 500; color: var(--ink-2); }
        .pk-numrow { display: flex; align-items: baseline; }
        .pk-cur { font-size: .34em; font-weight: 600; letter-spacing: 0; color: var(--ink-2); margin-right: .1em; vertical-align: .95em; }
        .pk-numrow .pk-cur { font-family: var(--font-serif); font-size: clamp(32px, 5vw, 72px); vertical-align: baseline; align-self: flex-start; margin-top: .22em; }
        .pk-input { min-width: 0; padding: 0; font-family: var(--font-serif); font-weight: 700; font-stretch: 85%; font-size: clamp(88px, min(12vw, 22svh), 192px); line-height: .9; letter-spacing: -0.045em; color: var(--text-1); background: transparent; border: 0; border-bottom: 4px solid transparent; outline: none; font-variant-numeric: tabular-nums; }
        .pk-input:hover { border-bottom-color: rgba(18,18,18, .25); }
        .pk-input:focus { border-bottom-color: var(--text-1); }
        .pk-quick { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
        .pk-range { margin: 24px 0 0; font-size: 15px; color: var(--ink-2); }
        .pk-range b { color: var(--text-1); font-weight: 700; font-variant-numeric: tabular-nums; }
        .pk-tier { display: inline-flex; align-items: center; gap: 12px; margin-top: 24px; height: 44px; padding: 0 16px; font-size: 15px; font-weight: 600; color: var(--text-1); background: transparent; border: 2px solid var(--text-1); border-radius: var(--r-full); cursor: pointer; }
        .pk-tier:hover { background: var(--text-1); color: #fff; }
        .pk-staticnum { font-family: var(--font-serif); font-weight: 700; font-stretch: 85%; font-size: clamp(72px, min(9vw, 17svh), 144px); line-height: .9; letter-spacing: -0.045em; color: var(--text-1); font-variant-numeric: tabular-nums; }
        .pk-staticnum.is-text { font-size: clamp(40px, 5vw, 72px); font-stretch: 90%; letter-spacing: -0.035em; line-height: 1; }
        .pk-fig.is-static .pk-range { margin-top: 8px; }
        .pk-edit { margin-top: 16px; padding: 0; font-size: 14px; font-weight: 600; color: var(--text-1); background: none; border: 0; border-bottom: 2px solid var(--text-1); cursor: pointer; }
        .pk-prio-sum { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; margin: 32px 0 0; font-size: 16px; font-weight: 600; color: var(--text-1); }
        .pk-prio-sum span { font-size: 14px; font-weight: 400; color: var(--ink-2); }
        .pk-prio-sum .pk-edit { margin-top: 0; }

        .pk-chip { display: inline-flex; align-items: center; gap: 8px; height: 40px; padding: 0 16px; font-size: 14px; font-weight: 500; color: var(--text-1); background: transparent; border: 2px solid rgba(18,18,18, .35); border-radius: var(--r-full); cursor: pointer; transition: background 160ms var(--ease), border-color 160ms var(--ease), color 160ms var(--ease); }
        .pk-chip:hover:not(:disabled) { border-color: var(--text-1); }
        .pk-chip:active:not(:disabled) { transform: scale(.98); }
        .pk-chip.is-on { color: #fff; background: var(--text-1); border-color: var(--text-1); }

        .pk-pane { min-width: 0; padding: 56px clamp(24px, 5vw, 80px) 96px; }
        .pk-stage { max-width: 760px; animation: pk-in-fwd 320ms var(--ease) both; }
        .pk-stage.back { animation-name: pk-in-back; }
        @keyframes pk-in-fwd { from { opacity: 0; transform: translateY(12px) } to { opacity: 1; transform: none } }
        @keyframes pk-in-back { from { opacity: 0; transform: translateY(-12px) } to { opacity: 1; transform: none } }
        .pk-intro { margin-bottom: 32px; }
        .pk-intro h2 { text-wrap: balance; font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: clamp(32px, 3.4vw, 48px); line-height: 1; letter-spacing: -0.035em; color: var(--text-1); margin: 0 0 12px; }
        .pk-intro p { margin: 0; font-size: 16px; line-height: 1.55; color: var(--text-2); max-width: 44ch; }

        .pk-insight { padding-top: 24px; border-top: 3px solid var(--text-1); }
        .pk-insight-lead { margin: 0 0 12px; font-size: 16px; color: var(--text-2); }
        .pk-insight-name { display: flex; align-items: center; gap: 16px; margin: 0 0 16px; font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: clamp(36px, 4vw, 56px); line-height: 1; letter-spacing: -0.035em; color: var(--text-1); }
        .pk-insight-name i { width: 28px; height: 28px; flex-shrink: 0; border-radius: 50%; box-shadow: inset 0 0 0 1px rgba(18,18,18, .15); transition: background-color 480ms var(--ease); }
        .pk-insight-blurb { margin: 0 0 16px; font-size: 18px; line-height: 1.55; color: var(--text-1); max-width: 40ch; }
        .pk-insight-ex { margin: 0; font-size: 15px; line-height: 1.55; color: var(--text-2); }
        .pk-insight-ex span { display: block; margin-bottom: 2px; font-size: 13px; color: var(--text-3); }

        .pk-prios { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
        .pk-prio { display: flex; align-items: center; gap: 16px; width: 100%; min-height: 72px; padding: 12px 16px; text-align: left; color: var(--text-1); background: var(--surface); border: 2px solid transparent; border-radius: 20px; cursor: pointer; transition: background 160ms var(--ease), border-color 160ms var(--ease); }
        .pk-prio:hover:not(:disabled) { border-color: var(--border-hover); }
        .pk-prio.is-on { background: rgba(18,18,18, .06); border-color: var(--text-1); }
        .pk-prio:disabled { opacity: .4; cursor: not-allowed; }
        .pk-prio-icon { display: flex; flex-shrink: 0; }
        .pk-prio-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
        .pk-prio-text b { font-size: 16px; line-height: 20px; font-weight: 600; }
        .pk-prio-text small { font-size: 13px; line-height: 18px; color: var(--text-2); }
        .pk-prio.is-on small { color: var(--ink-2); }
        .pk-prio > svg:last-child { flex-shrink: 0; }
        .pk-count { margin: 24px 0 0; font-size: 14px; color: var(--text-2); }

        @media (min-width: 1024px) and (max-height: 800px) {
          .pk-field-in { gap: 18px; padding-top: 24px; padding-bottom: 20px; }
          .pk-field h1 { font-size: clamp(34px, 3.6vw, 48px); margin-bottom: 8px; }
          .pk-sub { margin-bottom: 14px; font-size: 15px; }
          .pk-range { margin-top: 12px; }
          .pk-tier { margin-top: 12px; }
          .pk-input { font-size: clamp(72px, min(10vw, 17svh), 140px); }
          .pk-staticnum { font-size: clamp(60px, min(8vw, 14svh), 110px); }
          .pk-pane { padding-top: 32px; padding-bottom: 20px; }
          .pk-actions { margin-top: 12px; padding-top: 10px; padding-bottom: 10px; }
        }
        .pk-actions { position: sticky; bottom: 0; z-index: 5; display: flex; gap: 12px; max-width: 760px; margin-top: 32px; padding: 16px 0 calc(16px + env(safe-area-inset-bottom, 0px)); background: var(--bg); }
        .pk-next { flex: 0 1 auto; min-width: 220px; }

        .pk-results-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; margin-bottom: 32px; flex-wrap: wrap; }
        .pk-results-head h2 { text-wrap: balance; font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: clamp(32px, 3.4vw, 48px); line-height: 1; letter-spacing: -0.035em; color: var(--text-1); margin: 0; }
        .pk-results-head p { margin: 8px 0 0; font-size: 15px; color: var(--text-2); }
        .pk-note { display: flex; gap: 12px; align-items: flex-start; margin: 0 0 24px; padding: 16px 20px; font-size: 14px; line-height: 1.55; color: var(--text-1); background: var(--surface); border-radius: 16px; }
        .pk-note svg { flex-shrink: 0; margin-top: 1px; }
        .pk-state { padding: 24px 0; }
        .pk-state h3 { font-family: var(--font-serif); font-weight: 600; font-size: 28px; letter-spacing: -0.03em; color: var(--text-1); margin: 0 0 8px; }
        .pk-state p { font-size: 15px; line-height: 1.55; color: var(--text-2); margin: 0 0 16px; max-width: 52ch; }
        .pk-more-link { display: inline-flex; align-items: center; gap: 8px; margin-top: 40px; font-size: 15px; font-weight: 600; color: var(--text-1); border-bottom: 2px solid var(--text-1); padding-bottom: 2px; }
        .pk-skel { background: var(--skeleton); animation: pk-pulse 1.4s ease-in-out infinite; }
        @keyframes pk-pulse { 0%, 100% { opacity: 1 } 50% { opacity: .55 } }

        .rc-best { display: grid; grid-template-columns: 200px minmax(0, 1fr); gap: 32px; margin: 40px 0 0; padding-bottom: 40px; border-bottom: 3px solid var(--text-1); }
        .rc-stage { position: relative; min-height: 280px; border-radius: 28px; background: var(--surface); border: 1px solid var(--border); }
        .rc-floor { position: absolute; left: 50%; bottom: 20px; width: 50%; height: 14px; border-radius: 50%; background: rgba(18,18,18, .24); filter: blur(8px); transform: translateX(-50%); }
        .rc-photo { position: absolute; left: 50%; bottom: 24px; width: 70%; height: calc(100% + 28px); transform: translateX(-50%); display: flex; align-items: flex-end; justify-content: center; }
        .rc-photo img { width: 100%; height: 100%; object-fit: contain; object-position: center bottom; filter: drop-shadow(0 18px 14px rgba(18,18,18, .26)); }
        .rc-body { min-width: 0; display: flex; flex-direction: column; }
        .rc-label { display: flex; align-items: center; gap: 8px; margin: 0 0 8px; font-size: 14px; line-height: 20px; font-weight: 700; color: var(--text-1); }
        .rc-label i { width: 8px; height: 8px; border-radius: 50%; background: var(--text-1); }

        .rc-row { display: grid; grid-template-columns: 32px 72px minmax(0, 1fr); gap: 20px; padding: 28px 0; border-bottom: 1px solid var(--border-hover); }
        .rc-rank { font-family: var(--font-serif); font-weight: 700; font-size: 28px; line-height: 1; color: var(--text-3); font-variant-numeric: tabular-nums; }
        .rc-img { width: 72px; height: 72px; display: flex; align-items: center; justify-content: center; background: var(--surface); border-radius: 20px; }
        .rc-img img { width: 100%; height: 100%; object-fit: contain; padding: 8px; }
        .rc-main { min-width: 0; }
        .rc-name { font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: 26px; line-height: 1.05; letter-spacing: -0.03em; color: var(--text-1); margin: 0 0 8px; overflow-wrap: anywhere; }
        .rc-best .rc-name { font-size: clamp(32px, 3.4vw, 44px); line-height: 1; letter-spacing: -0.035em; }
        .rc-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 16px; font-size: 14px; line-height: 20px; color: var(--text-2); }
        .rc-tier { display: inline-flex; align-items: center; gap: 6px; }
        .rc-tier i { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
        .rc-why { margin: 16px 0 0; font-size: 16px; line-height: 1.55; color: var(--text-1); max-width: 56ch; }
        .rc-trade { margin: 8px 0 0; font-size: 15px; line-height: 1.55; color: var(--text-2); max-width: 56ch; }
        .rc-trade span { margin-right: 8px; font-weight: 700; color: var(--text-1); }
        .rc-foot { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 16px; margin-top: 24px; }
        .rc-best .rc-foot { margin-top: auto; padding-top: 24px; }
        .rc-price { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
        .rc-price span { font-family: var(--font-serif); font-weight: 700; font-size: 36px; line-height: 1; letter-spacing: -0.03em; color: var(--text-1); font-variant-numeric: tabular-nums; }
        .rc-price small { font-size: 13px; font-weight: 600; color: var(--orange); }
        .rc-price small.is-muted { color: var(--text-3); font-weight: 400; }
        .rc-actions { display: flex; gap: 8px; }
        .rc-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 48px; padding: 0 24px; font-size: 15px; font-weight: 600; white-space: nowrap; color: var(--text-1); background: transparent; border: 2px solid var(--text-1); border-radius: var(--r-full); cursor: pointer; transition: background 160ms var(--ease), color 160ms var(--ease); }
        .rc-btn:hover { background: var(--text-1); color: #fff; }
        .rc-btn:active { transform: scale(.98); }
        .rc-btn.is-primary { color: #fff; background: var(--text-1); }
        .rc-btn.is-primary:hover { background: #2C2C2C; border-color: #2C2C2C; }
        .rc-btn.is-active { color: var(--text-1); background: rgba(18,18,18, .08); }
        .pk-chip:focus-visible, .pk-prio:focus-visible, .rc-btn:focus-visible, .pk-prog button:focus-visible, .pk-tier:focus-visible, .pk-more-link:focus-visible, .pk-edit:focus-visible, .pk-input:focus-visible { outline: 3px solid var(--text-1); outline-offset: 3px; }

        .pk-info { max-width: 1240px; margin: 0 auto; padding: 120px var(--page-px) 120px; }
        .pk-info h2 { font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: clamp(32px, 4vw, 52px); line-height: 1; letter-spacing: -0.035em; color: var(--text-1); margin: 0 0 16px; }
        .pk-lead { max-width: 56ch; margin: 0 0 48px; font-size: 17px; line-height: 1.6; color: var(--text-2); }
        .pk-steps { list-style: none; margin: 0 0 80px; padding: 0; max-width: 760px; border-top: 3px solid var(--text-1); }
        .pk-steps li { display: grid; grid-template-columns: 48px minmax(0, 1fr); gap: 16px; padding: 24px 0; border-bottom: 1px solid var(--border-hover); }
        .pk-steps span { font-family: var(--font-serif); font-weight: 700; font-size: 28px; line-height: 1; color: var(--text-3); font-variant-numeric: tabular-nums; }
        .pk-steps h3 { font-family: var(--font-serif); font-weight: 600; font-size: 22px; line-height: 1.1; letter-spacing: -0.025em; color: var(--text-1); margin: 0 0 6px; }
        .pk-steps p { font-size: 15px; line-height: 1.6; color: var(--text-2); margin: 0; }
        .pk-cols { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 64px; margin-bottom: 64px; align-items: start; }
        .pk-cols h2 { font-size: clamp(26px, 2.6vw, 34px); }
        .pk-cols p { font-size: 15px; line-height: 1.7; color: var(--text-2); margin: 0 0 16px; }
        .pk-cols ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; }
        .pk-cols li { font-size: 15px; line-height: 1.6; color: var(--text-2); }
        .pk-cols strong { color: var(--text-1); font-weight: 600; }
        .pk-linkbtn { padding: 0; font: inherit; font-weight: 600; color: var(--text-1); background: none; border: 0; cursor: pointer; text-decoration: underline; text-underline-offset: 3px; }
        .pk-textlink { display: inline-flex; align-items: center; gap: 6px; font-size: 15px; font-weight: 600; color: var(--text-1); border-bottom: 2px solid var(--text-1); padding-bottom: 2px; }

        @media (max-width: 1023px) {
          .pk { grid-template-columns: minmax(0, 1fr); min-height: 0; }
          .pk-field-in { position: static; min-height: 0; gap: 32px; padding: 32px var(--page-px) 32px; }
          .pk-pane { padding: 32px var(--page-px) 96px; }
          .pk-prios { grid-template-columns: minmax(0, 1fr); }
          .pk.is-compact .pk-sub { display: none; }
          .pk.is-compact .pk-field h1 { font-size: 32px; margin-bottom: 0; }
          .pk.is-compact .pk-field-in { gap: 16px; padding-top: 20px; padding-bottom: 20px; }
          .pk.is-compact .pk-prog { margin-top: 12px; }
          .pk.is-compact .pk-upto { font-size: 15px; line-height: 20px; }
          .pk.is-compact .pk-staticnum { font-size: 56px; }
          .pk.is-compact .pk-staticnum.is-text { font-size: 32px; }
          .pk.is-compact .pk-edit { margin-top: 8px; }
          .pk.is-compact .pk-prio-sum { margin-top: 12px; }
          .pk.is-compact .pk-pane { padding-top: 24px; }
          .rc-best { grid-template-columns: minmax(0, 1fr); }
          .rc-stage { min-height: 260px; }
        }
        @media (max-width: 640px) {
          .pk-actions { position: fixed; left: 0; right: 0; max-width: none; margin: 0; padding: 12px 16px calc(12px + env(safe-area-inset-bottom, 0px)); background: var(--bg); border-top: 1px solid var(--border-hover); }
          .pk-next { flex: 1; min-width: 0; }
          .pk-compare-top { width: 100%; }
                    .rc-row { grid-template-columns: 56px minmax(0, 1fr); gap: 16px; }
          .rc-rank { display: none; }
          .rc-img { width: 56px; height: 56px; }
          .rc-foot { grid-template-columns: minmax(0, 1fr); gap: 16px; }
          .rc-actions .rc-btn { flex: 1; padding: 0 12px; }
          .pk-cols { grid-template-columns: minmax(0, 1fr); gap: 40px; }
          .pk-info { padding-top: 88px; padding-bottom: 88px; }
        }
        @media (prefers-reduced-motion: reduce) { .pk-stage, .pk-skel { animation: none } .pk-field, .rc-stage, .pk-chip, .pk-prio, .rc-btn, }
      `}</style>
    </div>
  )
}

export default function PickClient({ fallback = null }: { fallback?: React.ReactNode }) {
  return (
    <Suspense fallback={fallback}>
      <PickPageContent />
    </Suspense>
  )
}
