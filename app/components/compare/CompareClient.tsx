// app/components/compare/CompareClient.tsx
'use client'

import { useState, useEffect, useCallback, useMemo, useRef, Suspense } from 'react'
import { shareUrl } from '@/lib/share'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  Search, X, Plus, Star, Share2, RotateCcw, ArrowRight, Check,
  Loader2, AlertCircle, Smartphone, Camera, Battery, Zap,
  Monitor, Trophy, BadgeDollarSign, HardHat, Cpu, ArrowDown,
} from 'lucide-react'
import { ROUTES, MAX_COMPARE } from '@/lib/config'
import { api } from '@/lib/api'
import { tierStyle } from '@/lib/tiers'
import { z } from '@/lib/tokens'
import Navbar from '../Navbar'
import Footer from '../Footer'
import { useToast } from '../Toast'
import type { Phone as SearchPhone, PhoneDetail as Phone, PhoneMini, CompareVerdict, NextStep } from '@/lib/types'
import { cleanNextSteps } from '@/lib/nextSteps'
import { trackCompareVisit, trackNextStep } from '@/lib/events'
import { isLikelyBot } from '@/lib/bot'
import { formatUsd } from '@/lib/price'
import { resolveValueScore } from '@/lib/valueScore'
import { analytics } from '@/lib/analytics'

import { fmt, SPEC_SECTIONS, type SpecSectionDef, type SpecRowDef } from '@/lib/compare/specSections'
import { VERDICTS, getBestIdx, getRowRanks, pickWinnerId, type VerdictItem } from '@/lib/compare/verdictConfig'

import AdSlot from '@/app/components/ads/AdSlot'

const VERDICT_ICONS: Record<VerdictItem['iconKey'], React.ReactNode> = {
  camera:      <Camera size={18} strokeWidth={1.5} />,
  battery:     <Battery size={18} strokeWidth={1.5} />,
  charging:    <Zap size={18} strokeWidth={1.5} />,
  performance: <Cpu size={18} strokeWidth={1.5} />,
  display:     <Monitor size={18} strokeWidth={1.5} />,
  weight:      <Smartphone size={18} strokeWidth={1.5} />,
  value:       <BadgeDollarSign size={18} strokeWidth={1.5} />,
}

const SECTION_ICONS: Record<SpecSectionDef['iconKey'], React.ReactNode> = {
  display:     <Monitor size={16} strokeWidth={1.5} />,
  camera:      <Camera size={16} strokeWidth={1.5} />,
  performance: <Cpu size={16} strokeWidth={1.5} />,
  battery:     <Battery size={16} strokeWidth={1.5} />,
  build:       <HardHat size={16} strokeWidth={1.5} />,
}

function shortModelName(p: Phone): string {
  const brand = (p.brand || '').trim()
  const name  = (p.name || '').trim()
  return brand && name ? name : name || '—'
}

function displayName(p: Phone): string {
  return p.display_name
}

function buyHrefOf(p: Phone): string | null {
  return p.price_basis === 'offer' && p.price_url ? p.price_url : null
}

function setKeyOf(ps: Phone[]): string {
  return ps.map(p => p.id).sort((a, b) => a - b).join(',')
}

// ─── phone column ────────────────────────────────────────────────────────

function PhoneColumn({ phone, onRemove, isWinner }: { phone: Phone; onRemove: () => void; isWinner: boolean }) {
  const [imgErr, setImgErr] = useState(false)
  const tier = tierStyle(phone.tier)
  const buyHref = buyHrefOf(phone)
  const isAmazon = !!buyHref && buyHref.includes('amazon.')

  return (
    <div className={`cm-col${isWinner ? ' is-win' : ''}`}>
      {isWinner && (
        <div className="cm-pick" aria-label="Our pick">
          <Star size={10} fill="currentColor" strokeWidth={0} aria-hidden="true" />
          <span className="cm-pick-text">Our pick</span>
        </div>
      )}

      <div className="cm-col-head">
        <div className="cm-col-media">
          <Link href={phone.path} className="cm-col-img" tabIndex={-1} aria-hidden="true">
            {phone.main_image_url && !imgErr
              ? <img src={phone.main_image_url} alt="" loading="lazy" decoding="async" onError={() => setImgErr(true)} />
              : <Smartphone size={32} strokeWidth={1} />}
          </Link>

          <button className="cm-remove" onClick={onRemove} aria-label={`Remove ${phone.display_name}`}>
            <X size={14} strokeWidth={2} />
          </button>
        </div>

        <Link href={phone.path} className="cm-col-id">
          <p className="cm-col-brand">{phone.brand}</p>
          <p className="cm-col-name">{phone.display_name}</p>
        </Link>

        <p className="cm-col-price">{formatUsd(phone.price_usd)}</p>
      </div>

      <div className="cm-col-badges">
        {phone.overall_score != null && (
          <span className="cm-score"><b>{phone.overall_score.toFixed(1)}</b>/10 Score</span>
        )}
        {tier && (
          <span className="cm-col-tier">
            <i style={{ background: tier.color }} aria-hidden="true" />
            {tier.label}
          </span>
        )}
      </div>

      <div className="cm-col-actions">
        {buyHref && (
          <a
            href={buyHref}
            onClick={() => analytics.affiliateClick({
              phone_id: phone.id,
              phone_name: displayName(phone),
              retailer: isAmazon ? 'amazon' : undefined,
              price: phone.price_usd ?? undefined,
              location: 'compare_column',
            })}
            target="_blank"
            rel={isAmazon ? 'noopener noreferrer sponsored' : 'noopener noreferrer'}
            className="cm-btn is-primary"
          >
            Buy now
          </a>
        )}
        <Link href={phone.path} className={`cm-btn${buyHref ? '' : ' is-primary'}`}>View specs</Link>
      </div>
    </div>
  )
}

// ─── shared search box ───────────────────────────────────────────────────
// One search implementation, two call sites: the always-visible empty-state
// search and the click-to-reveal grid slot (AddPhoneSlot).

function PhoneSearchBox({
  onSelect, excludeIds, autoFocus, placeholder = 'Search for a phone...',
}: {
  onSelect: (p: SearchPhone) => void
  excludeIds: number[]
  autoFocus?: boolean
  placeholder?: string
}) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchPhone[]>([])
  const [loading, setLoading] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    clearTimeout(timerRef.current)
    if (query.length < 2) { setResults([]); return }
    setLoading(true)
    timerRef.current = setTimeout(async () => {
      try {
        const res = await api.phones.search({ q: query, page_size: 8 })
        setResults(res.results.filter(p => !excludeIds.includes(p.id)))
      } catch {
        setResults([])
      } finally {
        setLoading(false)
      }
    }, 300)
  }, [query, excludeIds.join(',')])

  const showDropdown = loading || results.length > 0 || query.length >= 2

  return (
    <div>
      <div className="cm-search">
        <Search size={18} strokeWidth={1.5} className="cm-search-icon" aria-hidden="true" />
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          aria-label="Search for a phone to add"
          className="cm-input"
        />
      </div>

      {showDropdown && (
        <div className="cm-results">
          {loading && results.length === 0 && (
            <div className="cm-results-msg"><Loader2 size={14} className="cm-spin" /> Searching...</div>
          )}

          {!loading && results.length === 0 && query.length >= 2 && (
            <p className="cm-results-msg">No phones found for &ldquo;{query}&rdquo;</p>
          )}

          {results.map(p => (
            <button key={p.id} className="cm-result" onClick={() => { onSelect(p); setQuery(''); setResults([]) }}>
              <span className="cm-result-img">
                {p.main_image_url && <img src={p.main_image_url} alt="" loading="lazy" decoding="async" />}
              </span>
              <span className="cm-result-text">
                <b>{p.display_name}</b>
                <small>{p.brand}{p.price_usd != null ? ` · ${formatUsd(p.price_usd)}` : ''}</small>
              </span>
              <span className="cm-result-add">+ Add</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── add phone slot ──────────────────────────────────────────────────────

function AddPhoneSlot({ onSelect, excludeIds }: { onSelect: (p: SearchPhone) => void; excludeIds: number[] }) {
  const [open, setOpen] = useState(false)

  if (!open) return (
    <button className="cm-add" onClick={() => setOpen(true)}>
      <span className="cm-add-icon"><Plus size={20} strokeWidth={1.5} /></span>
      <span className="cm-add-label">Add phone</span>
      <span className="cm-add-hint">Up to {MAX_COMPARE} total</span>
    </button>
  )

  return (
    <div className="cm-add-open">
      <div className="cm-add-open-head">
        <span>Search phone</span>
        <button onClick={() => setOpen(false)} aria-label="Close search" className="cm-add-close">
          <X size={14} strokeWidth={2} />
        </button>
      </div>
      <PhoneSearchBox
        onSelect={p => { onSelect(p); setOpen(false) }}
        excludeIds={excludeIds}
        autoFocus
        placeholder="Type phone name..."
      />
    </div>
  )
}

// ─── suggested comparisons ───────────────────────────────────────────────

export interface PairCard {
  path: string
  phones: PhoneMini[]
  label?: string
}

function PairLink({ pair }: { pair: PairCard }) {
  return (
    <Link href={pair.path} className="cm-pair">
      {pair.label && <span className="cm-pair-label">{pair.label}</span>}
      <span className="cm-pair-thumbs">
        {pair.phones.map((p, i) => (
          <span key={p.id} className="cm-pair-item">
            <span className="cm-pair-img">
              {p.main_image_url
                ? <img src={p.main_image_url} alt={p.display_name} loading="lazy" decoding="async" />
                : <Smartphone size={18} strokeWidth={1} />}
            </span>
            {i < pair.phones.length - 1 && <span className="cm-pair-vs">vs</span>}
          </span>
        ))}
      </span>
      <span className="cm-pair-names">{pair.phones.map(p => p.display_name).join(' vs ')}</span>
    </Link>
  )
}

function SuggestedComparisons({ title, pairs, columns }: { title: string; pairs: PairCard[]; columns?: number }) {
  if (pairs.length === 0) return null
  return (
    <section>
      <h2 className="cm-h2">{title}</h2>
      <div className={columns === 2 ? 'cm-pairs is-wide' : 'cm-pairs'}>
        {pairs.map(pair => <PairLink key={pair.path} pair={pair} />)}
      </div>
    </section>
  )
}

// Landing browser: one visible grid at a time instead of four stacked ones.
// Inactive panels stay in the DOM (hidden) so every matchup link remains crawlable.
function MatchupBrowser({ groups }: { groups: { key: string; label: string; pairs: PairCard[]; wide?: boolean }[] }) {
  const tabs = groups.filter(g => g.pairs.length > 0)
  const [active, setActive] = useState(tabs[0]?.key ?? '')
  if (tabs.length === 0) return null
  return (
    <section>
      <h2 className="cm-h2">Browse matchups</h2>
      <div role="tablist" aria-label="Browse matchups" className="cm-tabs">
        {tabs.map(t => {
          const on = t.key === active
          return (
            <button
              key={t.key}
              role="tab"
              id={`matchup-tab-${t.key}`}
              aria-selected={on}
              aria-controls={`matchup-panel-${t.key}`}
              onClick={() => setActive(t.key)}
              className={`cm-tab${on ? ' is-on' : ''}`}
            >
              {t.label}
            </button>
          )
        })}
      </div>
      {tabs.map(t => (
        <div
          key={t.key}
          role="tabpanel"
          id={`matchup-panel-${t.key}`}
          aria-labelledby={`matchup-tab-${t.key}`}
          hidden={t.key !== active}
          className={`cm-pairs${t.wide ? ' is-wide' : ''}`}
          style={{ display: t.key === active ? 'grid' : 'none' }}
        >
          {t.pairs.map(pair => <PairLink key={pair.path} pair={pair} />)}
        </div>
      ))}
    </section>
  )
}

// ─── verdict hero: the answer, stated once, up front ─────────────────────

function VerdictHero({ phones, verdict, winnerId, loading }: {
  phones: Phone[]
  verdict: CompareVerdict | null
  winnerId: number | null
  loading: boolean
}) {
  const scores  = phones.map(p => resolveValueScore(p).score).sort((a, b) => b - a)
  const winner  = phones.find(p => p.id === winnerId) ?? phones[0]
  const gap     = scores.length > 1 ? scores[0] - scores[1] : 0
  const isClose = gap < 0.3

  const cheapest = phones.reduce((a, b) => (a.price_usd ?? Infinity) < (b.price_usd ?? Infinity) ? a : b)
  const others    = phones.filter(p => p.id !== winner.id)
  const priceDiff = cheapest.id !== winner.id && winner.price_usd != null && cheapest.price_usd != null
    ? winner.price_usd - cheapest.price_usd
    : 0

  const wonCategories = VERDICTS.filter(v => {
    const idx = getBestIdx(phones, v.getter, v.lower)
    return idx >= 0 && phones[idx].id === winner.id
  })

  const winnerBuy = buyHrefOf(winner)
  const isAmazon = !!winnerBuy && winnerBuy.includes('amazon.')

  // Ranking: our pick first, the rest by overall score.
  const scoreOf = (p: Phone) => p.overall_score ?? resolveValueScore(p).score
  const ranked = [winner, ...others.slice().sort((a, b) => scoreOf(b) - scoreOf(a))]

  return (
    <section className="cm-vh" aria-labelledby="cm-vh-title">
      <div className="cm-vh-grid">
        <div className="cm-vh-main">
          <div className="cm-vh-copy">
            <div className="cm-vh-eyebrow">
              <Trophy size={16} strokeWidth={1.5} aria-hidden="true" />
              <span>{isClose ? "It's close, but here's our pick" : 'Our verdict'}</span>
            </div>

            <h2 id="cm-vh-title" className="cm-vh-title">
              Get the {winner.display_name}
              {others.length === 1 ? ` over the ${others[0].name}` : ''}.
            </h2>
          {loading && !verdict ? (
            <div aria-busy="true" aria-label="Writing our verdict" className="cm-vh-skel">
              <i style={{ width: '100%' }} /><i style={{ width: '94%' }} /><i style={{ width: '82%' }} /><i style={{ width: '58%' }} />
            </div>
          ) : verdict?.verdict ? (
            <p className="cm-vh-text">{verdict.verdict}</p>
          ) : wonCategories.length > 0 ? (
            <ul className="cm-vh-wins">
              {wonCategories.slice(0, 3).map(v => {
                const idx = phones.findIndex(p => p.id === winner.id)
                const val = v.getter(phones[idx])
                return (
                  <li key={v.label}>
                    <Check size={16} strokeWidth={2.5} aria-hidden="true" />
                    <span><b>Wins on {v.label.toLowerCase()}</b> — {fmt(val, v.unit)}</span>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="cm-vh-text">Best overall specs-per-dollar of the phones you&apos;re comparing.</p>
          )}

          {priceDiff > 0 && (
            <p className="cm-vh-note">
              Costs {formatUsd(priceDiff)} more than the {cheapest.name}, worth it for what it wins on above.
            </p>
          )}
          </div>

          <div className="cm-vh-actions">
            {winnerBuy ? (
              <a
                href={winnerBuy}
                onClick={() => analytics.affiliateClick({
                  phone_id: winner.id,
                  phone_name: displayName(winner),
                  retailer: isAmazon ? 'amazon' : undefined,
                  price: winner.price_usd ?? undefined,
                  location: 'compare_hero',
                })}
                target="_blank"
                rel={isAmazon ? 'noopener noreferrer sponsored' : 'noopener noreferrer'}
                className="cm-vh-btn is-solid"
              >
                Buy the {displayName(winner)} <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
              </a>
            ) : (
              <Link href={winner.path} className="cm-vh-btn is-solid">
                View the {winner.display_name} <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
              </Link>
            )}
            <a
              href="#spec-table"
              onClick={e => {
                e.preventDefault()
                document.getElementById('spec-table')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                history.replaceState(null, '', '#spec-table')
              }}
              className="cm-vh-btn"
            >
              See the full comparison ↓
            </a>
          </div>
        </div>

        <div className="cm-board-wrap">
          <div className="cm-board-cap" aria-hidden="true"><span>Our ranking</span><span>Score</span></div>
          <ol className="cm-board" aria-label="Our ranking of these phones">
            {ranked.map((p, i) => (
              <li key={p.id}>
                <Link href={p.path} className={`cm-board-row${i === 0 ? ' is-win' : ''}`}>
                  <span className="cm-board-rank" aria-hidden="true">{i + 1}</span>
                  <span className="cm-board-img">
                    {p.main_image_url
                      ? <img src={p.main_image_url} alt="" loading="lazy" decoding="async" />
                      : <Smartphone size={22} strokeWidth={1} />}
                  </span>
                  <span className="cm-board-name">
                    {i === 0 && <em>Our pick</em>}
                    <b>{p.display_name}</b>
                    <small>{formatUsd(p.price_usd)}</small>
                  </span>
                  <span className="cm-board-score">
                    <b>{scoreOf(p).toFixed(1)}</b><small>/10</small>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

// ─── category breakdown ──────────────────────────────────────────────────

function CategoryBreakdown({ phones }: { phones: Phone[] }) {
  const items = VERDICTS.map(v => {
    const bestIdx = getBestIdx(phones, v.getter, v.lower)
    const bestVal = bestIdx >= 0 ? v.getter(phones[bestIdx]) : null
    const isTie   = bestIdx === -1 && phones.some(p => v.getter(p) != null)
    return { ...v, bestIdx, bestVal, isTie }
  })

  return (
    <section className="cm-section">
      <h2 className="cm-h2">Category breakdown</h2>

      <div className="cm-cb-desktop">
        <div className="cm-cb-grid">
          {items.map(item => {
            const winnerPhone = item.bestIdx >= 0 ? phones[item.bestIdx] : null
            return (
              <div key={item.label} className="cm-cb-cell">
                <div className="cm-cb-label">
                  {VERDICT_ICONS[item.iconKey]}
                  <span>{item.label}</span>
                </div>
                <div className="cm-cb-name">{winnerPhone ? winnerPhone.name : item.isTie ? '≈ Tie' : '—'}</div>
                <div className="cm-cb-desc">
                  {item.desc}{item.bestVal != null && ` (${fmt(item.bestVal, item.unit)})`}
                </div>
                <span className={`cm-tag${item.bestIdx >= 0 ? ' is-win' : ''}`}>
                  {item.isTie ? '≈ Tie' : item.bestIdx >= 0 ? <><Check size={11} strokeWidth={3} aria-hidden="true" /> Wins</> : '—'}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      <div className="cm-cb-mobile">
        <div className="cm-cb-list">
          {items.map(item => {
            const winner = item.bestIdx >= 0 ? phones[item.bestIdx] : null
            return (
              <div key={item.label} className="cm-cb-row">
                <span className="cm-cb-row-icon">{VERDICT_ICONS[item.iconKey]}</span>
                <div className="cm-cb-row-text">
                  <b>{item.label}</b>
                  <small>{item.desc}</small>
                </div>
                <div className="cm-cb-row-win">
                  {winner ? (
                    <>
                      <span>{winner.name}</span>
                      <small>{fmt(item.bestVal, item.unit)}</small>
                    </>
                  ) : (
                    <small>{item.isTie ? 'Tie' : '—'}</small>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

// ─── spec table ──────────────────────────────────────────────────────────

function SpecRowMobile({ row, phones, cols }: { row: SpecRowDef; phones: Phone[]; cols: string }) {
  const values = phones.map(p => row.getValue(p))
  const ranks = row.getRaw ? getRowRanks(phones, row.getRaw as (p: Phone) => number | null, row.lower) : phones.map(() => null)

  return (
    <div className="cm-sm-row">
      <div className="cm-sm-label">{row.label}</div>
      <div className="cm-sm-vals" style={{ gridTemplateColumns: cols }}>
        {values.map((val, i) => {
          const win = ranks[i] === 'best'
          const low = ranks[i] === 'low'
          return (
            <div key={phones[i].id} className={`cm-sm-val${win ? ' is-win' : ''}${low ? ' is-low' : ''}`}>
              {win && <Check size={12} strokeWidth={3} aria-label="Best" className="cm-sm-check" />}
              {low && <ArrowDown size={12} strokeWidth={3} aria-label="Lower than the leaders" className="cm-sm-check" />}
              {val === '—' ? <span className="cm-dash">—</span> : val}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function visibleRows(section: SpecSectionDef, phones: Phone[], diffOnly: boolean): SpecRowDef[] {
  return section.rows
    .filter(row => phones.some(p => row.getValue(p) !== '—'))
    .filter(row => !diffOnly || new Set(phones.map(p => row.getValue(p))).size > 1)
}

function DiffToggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button onClick={onToggle} aria-pressed={on} className={`cm-toggle${on ? ' is-on' : ''}`}>
      Differences only
    </button>
  )
}

function SpecListMobile({ phones, diffOnly }: { phones: Phone[]; diffOnly: boolean }) {
  const cols = `repeat(${phones.length}, minmax(0, 1fr))`

  return (
    <div className="cm-spec-mobile">
      <div className="cm-sm-head" style={{ gridTemplateColumns: cols, zIndex: z.sticky }}>
        {phones.map(p => (
          <div key={p.id} className="cm-sm-phone">
            {p.main_image_url && <img src={p.main_image_url} alt="" width={28} height={28} loading="lazy" />}
            <div>{shortModelName(p)}</div>
          </div>
        ))}
      </div>

      {SPEC_SECTIONS.map(section => {
        const rows = visibleRows(section, phones, diffOnly)
        if (!rows.length) return null
        return (
          <div key={section.title} className="cm-sm-section">
            <div className="cm-sm-title">{SECTION_ICONS[section.iconKey]}{section.title}</div>
            {rows.map(row => <SpecRowMobile key={row.label} row={row} phones={phones} cols={cols} />)}
          </div>
        )
      })}
    </div>
  )
}

function SpecTable({ phones }: { phones: Phone[] }) {
  const LABEL_W = 148
  const [diffOnly, setDiffOnly] = useState(false)
  return (
    <section id="spec-table" className="cm-section cm-spec">
      <div className="cm-spec-head">
        <h2 className="cm-h2">Full spec comparison</h2>
        <DiffToggle on={diffOnly} onToggle={() => setDiffOnly(v => !v)} />
      </div>
      {phones.length >= 3 && (
        <p className="cm-legend">
          <span><Check size={13} strokeWidth={3} aria-hidden="true" /> Clear winner</span>
          <span className="is-low"><ArrowDown size={13} strokeWidth={3} aria-hidden="true" /> Behind the others</span>
        </p>
      )}
      <div className="cm-spec-desktop">
        <table className="cm-table" style={{ minWidth: `${LABEL_W + phones.length * 150}px` }}>
          <thead>
            <tr>
              <th className="cm-th-label" style={{ width: LABEL_W, zIndex: z.base + 2 }}>Spec</th>
              {phones.map(p => (
                <th key={p.id} className="cm-th-phone">{shortModelName(p)}</th>
              ))}
            </tr>
          </thead>
          {SPEC_SECTIONS.map(section => {
            const rows = visibleRows(section, phones, diffOnly)
            if (!rows.length) return null
            return (
              <tbody key={section.title}>
                <tr>
                  <td colSpan={phones.length + 1} className="cm-td-section">
                    {SECTION_ICONS[section.iconKey]}
                    <span>{section.title}</span>
                  </td>
                </tr>
                {rows.map(row => {
                  const ranks = row.getRaw ? getRowRanks(phones, row.getRaw as (p: Phone) => number | null, row.lower) : phones.map(() => null)
                  return (
                    <tr key={row.label}>
                      <td className="cm-td-label" style={{ width: LABEL_W, zIndex: z.base + 1 }}>{row.label}</td>
                      {phones.map((p, i) => {
                        const isWinner = ranks[i] === 'best'
                        const isLow    = ranks[i] === 'low'
                        const val      = row.getValue(p)
                        return (
                          <td key={p.id} className={`cm-td${isWinner ? ' is-win' : ''}${isLow ? ' is-low' : ''}`}>
                            <span>
                              {val === '—' ? <span className="cm-dash">—</span> : val}
                              {isWinner && <Check size={14} strokeWidth={3} aria-label="Best" />}
                              {isLow && <ArrowDown size={14} strokeWidth={3} aria-label="Lower than the leaders" />}
                            </span>
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </tbody>
            )
          })}
        </table>
      </div>
      <SpecListMobile phones={phones} diffOnly={diffOnly} />
    </section>
  )
}

// ─── bottom line ─────────────────────────────────────────────────────────

function BottomLineShell({ sub, children, busy }: { sub: string; children: React.ReactNode; busy?: boolean }) {
  return (
    <section className="cm-section cm-bottom" aria-busy={busy || undefined}>
      <h2 className="cm-h2">Who each phone is really for</h2>
      <p className="cm-bottom-sub">{sub}</p>
      {children}
    </section>
  )
}

function BottomLine({ phones, verdict, winnerId, loading }: {
  phones: Phone[]
  verdict: CompareVerdict | null
  winnerId: number | null
  loading: boolean
}) {
  if (phones.length < 2) return null

  if (loading && !verdict) {
    return (
      <BottomLineShell sub="Putting this together..." busy>
        <div className="cm-recs" style={{ '--n': Math.min(phones.length, 3) } as React.CSSProperties}>
          {phones.slice(0, 3).map(p => <div key={p.id} className="cm-sk" style={{ height: 112 }} />)}
        </div>
      </BottomLineShell>
    )
  }

  const renderRecs = (recs: { for: string; phone: Phone; reason: string }[]) => (
    <BottomLineShell sub="If your priorities differ from the verdict above, start here.">
      <div className="cm-recs" style={{ '--n': Math.min(recs.length, 3) } as React.CSSProperties}>
        {recs.map(rec => (
          <div key={rec.for} className="cm-rec">
            <div className="cm-rec-for">{rec.for}</div>
            <div className="cm-rec-name">{rec.phone.display_name}</div>
            <div className="cm-rec-why">{rec.reason}</div>
          </div>
        ))}
      </div>
    </BottomLineShell>
  )

  if (verdict?.picks?.length) {
    const byId = new Map(phones.map(p => [p.id, p]))
    const recs = verdict.picks
      .map(pick => ({ for: pick.for_label, phone: byId.get(pick.id), reason: pick.reason }))
      .filter((rec): rec is { for: string; phone: Phone; reason: string } => !!rec.phone)

    if (recs.length > 0) return renderRecs(recs)
  }

  const getScore = (p: Phone) => resolveValueScore(p).score
  const bestValue  = phones.find(p => p.id === winnerId) ?? phones.reduce((a, b) => getScore(a) > getScore(b) ? a : b)
  const cheapest   = phones.reduce((a, b) => (a.price_usd ?? Infinity) < (b.price_usd ?? Infinity) ? a : b)
  const bestCamera = phones.reduce((a, b) => (a.main_camera_mp ?? 0) > (b.main_camera_mp ?? 0) ? a : b)
  return renderRecs([
    { for: 'Best overall value', phone: bestValue,  reason: 'Highest value score — most specs per dollar.' },
    { for: 'Budget pick',        phone: cheapest,   reason: 'Lowest price while still competitive.' },
    { for: 'Photography',        phone: bestCamera, reason: 'Highest resolution main camera.' },
  ])
}

// ─── main content ────────────────────────────────────────────────────────

// Reading the query string inside its own Suspense boundary keeps the rest of the page
// server-rendered. useSearchParams in the main tree would make every compare URL ship
// only the loading skeleton in its HTML (no h1, no phone names).
function UrlSync({ onChange }: { onChange: (query: string) => void }) {
  const query = useSearchParams().toString()
  useEffect(() => { onChange(query) }, [query, onChange])
  return null
}

function CompareContent({
  initialPhones, initialVerdict, initialWinnerId, suggested = [], matchups = [], trios = [], quads = [], nextSteps = [], guides,
}: {
  initialPhones: Phone[]
  initialVerdict: CompareVerdict | null
  initialWinnerId: number | null
  suggested?: PairCard[]
  matchups?: PairCard[]
  trios?: PairCard[]
  quads?: PairCard[]
  guides?: React.ReactNode
  nextSteps?: NextStep[]
}) {
  const router       = useRouter()
  const [spString, setSpString] = useState('')
  const searchParams = useMemo(() => new URLSearchParams(spString), [spString])
  const { toast }    = useToast()

  const [phones, setPhones]   = useState<Phone[]>(initialPhones)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState<string | null>(null)
  const [copied, setCopied]   = useState(false)
  const [serverWinner, setServerWinner] = useState<{ key: string; id: number } | null>(
    initialWinnerId != null ? { key: setKeyOf(initialPhones), id: initialWinnerId } : null,
  )
  const [verdictState, setVerdictState] = useState<{ key: string; verdict: CompareVerdict } | null>(
    initialVerdict ? { key: setKeyOf(initialPhones), verdict: initialVerdict } : null,
  )
  const [verdictLoading, setVerdictLoading] = useState(false)

  const currentKey = setKeyOf(phones)
  const verdict = verdictState && verdictState.key === currentKey ? verdictState.verdict : null
  const activeWinnerId = serverWinner && serverWinner.key === currentKey
    ? serverWinner.id
    : pickWinnerId(phones, p => resolveValueScore(p).score)

  const ownUpdate = useRef(false)

  const hydratedKey = useRef<string | null>(
    initialPhones.length > 0 ? initialPhones.map(p => p.id).join(',') : null,
  )

  const initialKey = initialPhones.map(p => p.id).join(',')
  useEffect(() => {
    if (initialPhones.length === 0) return
    setPhones(initialPhones)
    setError(null)
  }, [initialKey])

  useEffect(() => {
    if (ownUpdate.current) { ownUpdate.current = false; return }
    if (initialPhones.length > 0) return

    const idsParam = searchParams.get('ids')
    if (!idsParam) { setPhones([]); setError(null); return }

    const idList = Array.from(new Set(
      idsParam.split(',').map(Number).filter(id => Number.isFinite(id) && id > 0)
    ))
    if (idList.length === 0) { setPhones([]); return }

    let cancelled = false
    setLoading(true)
    setError(null)

    api.phones.compare(idList)
      .then(data => {
        if (cancelled) return
        if (data.phones?.length) {
          const byId    = new Map(data.phones.map(p => [p.id, p]))
          const ordered = idList.map(id => byId.get(id)).filter((p): p is Phone => Boolean(p))
          const finalPhones = ordered.length ? ordered : data.phones
          const dataKey = setKeyOf(finalPhones)
          setPhones(finalPhones)
          setServerWinner(data.winner_id != null ? { key: dataKey, id: data.winner_id } : null)
          setVerdictState(data.verdict ? { key: dataKey, verdict: data.verdict } : null)
          hydratedKey.current = ordered.map(p => p.id).join(',')
        } else {
          setError('Could not find the requested phones.')
          setPhones([])
        }
      })
      .catch(() => {
        if (cancelled) return
        setError('Failed to load phones. Please try again.')
        setPhones([])
      })
      .finally(() => { if (!cancelled) setLoading(false) })

    return () => { cancelled = true }
  }, [spString, initialPhones.length])

  const phoneIdsKey = phones.map(p => p.id).join(',')
  useEffect(() => {
    if (phones.length < 2 || hydratedKey.current === phoneIdsKey) return

    const ids = phones.map(p => p.id)
    const reqKey = setKeyOf(phones)
    let cancelled = false

    api.phones.compare(ids)
      .then(data => {
        if (cancelled) return
        if (data.phones?.length) {
          const byId = new Map(data.phones.map(p => [p.id, p]))
          setPhones(prev => prev.map(p => byId.get(p.id) ?? p))
        }
        setServerWinner(data.winner_id != null ? { key: reqKey, id: data.winner_id } : null)
        if (data.verdict) setVerdictState({ key: reqKey, verdict: data.verdict })
        hydratedKey.current = phoneIdsKey
      })
      .catch(() => {})

    return () => { cancelled = true }
  }, [phoneIdsKey])

  const hasVerdict = verdict !== null
  useEffect(() => {
    if (phones.length < 2 || hasVerdict || isLikelyBot()) { setVerdictLoading(false); return }

    const reqKey = setKeyOf(phones)
    let cancelled = false
    setVerdictLoading(true)

    api.phones.compareVerdict(phones.map(p => p.id))
      .then(res => {
        if (cancelled) return
        if (res.winner_id != null) setServerWinner({ key: reqKey, id: res.winner_id })
        if (res.verdict) setVerdictState({ key: reqKey, verdict: res.verdict })
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setVerdictLoading(false) })

    return () => { cancelled = true }
  }, [currentKey, hasVerdict, phoneIdsKey])

  const viewedKey = useRef<string | null>(null)
  useEffect(() => {
    if (phones.length < 2 || viewedKey.current === phoneIdsKey) return
    viewedKey.current = phoneIdsKey
    analytics.compareView(phones)
    trackCompareVisit(phones.map(p => p.id), 'direct')
  }, [phoneIdsKey])

  const navigateToSlugs = useCallback((updated: Phone[]) => {
    ownUpdate.current = true
    router.replace(updated.length ? ROUTES.comparePair(...updated.map(p => p.full_slug)) : ROUTES.compare, { scroll: false })
  }, [router])

  const handleAdd = useCallback((picked: SearchPhone) => {
    const phone = picked as unknown as Phone
    if (phones.some(p => p.id === phone.id)) { toast('Already in comparison', 'info'); return }
    if (phones.length >= MAX_COMPARE) { toast(`Max ${MAX_COMPARE} phones`, 'error'); return }
    const updated = [...phones, phone]
    setPhones(updated)
    navigateToSlugs(updated)
    toast('Phone added', 'success')
  }, [phones, navigateToSlugs, toast])

  const handleRemove = useCallback((id: number) => {
    const updated = phones.filter(p => p.id !== id)
    setPhones(updated)
    navigateToSlugs(updated)
    toast('Phone removed', 'info')
  }, [phones, navigateToSlugs, toast])

  const handleShare = async () => {
    const result = await shareUrl({ title: document.title })
    if (result === 'copied') {
      setCopied(true)
      toast('Link copied!', 'success')
      setTimeout(() => setCopied(false), 2000)
    } else if (result === 'failed' && !navigator.share) {
      toast('Could not copy link. Copy it from the address bar instead.', 'error')
    }
  }

  const handleClear = () => {
    setPhones([])
    navigateToSlugs([])
    toast('Comparison cleared', 'info')
  }

  const hasPhones  = phones.length > 0
  const slots      = Math.min(phones.length + (phones.length < MAX_COMPARE ? 1 : 0), MAX_COMPARE)
  const canCompare = phones.length >= 2

  return (
    <div className="cm-page">
      <Suspense fallback={null}><UrlSync onChange={setSpString} /></Suspense>
      <Navbar />

      <div className="cm-shell">
        <nav aria-label="Breadcrumb" className="cm-crumb">
          <Link href={ROUTES.home}>Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Compare</span>
        </nav>

        {error && (
          <div role="alert" className="cm-error">
            <AlertCircle size={18} strokeWidth={1.5} aria-hidden="true" />
            <p>{error}</p>
          </div>
        )}

        {loading && (
          <div className="cm-loading">
            <Loader2 size={28} strokeWidth={1.5} className="cm-spin" />
            <p>Loading phones...</p>
          </div>
        )}

        {/* Empty state: one heading, one search box, autofocused, no button gating it.
            Suggested pairs sit below as a secondary path for people browsing. */}
        {!loading && !hasPhones && !error && (
          <div className="cm-empty">
            <header className="cm-empty-head">
              <h1 className="cm-h1">Compare up to {MAX_COMPARE} phones side by side</h1>
              <div className="cm-empty-side">
                <p className="cm-lede">
                  Pick 2, 3 or {MAX_COMPARE} phones and get a full spec table, category winners and a clear verdict.
                </p>
                <PhoneSearchBox onSelect={handleAdd} excludeIds={[]} autoFocus />
              </div>
            </header>

            <div className="cm-browse">
              <SuggestedComparisons title="Popular comparisons" pairs={suggested.slice(0, 6)} />
              <MatchupBrowser
                groups={[
                  { key: 'category', label: 'By category', pairs: matchups },
                  { key: 'three', label: '3 phones', pairs: trios },
                  { key: 'four', label: '4 phones', pairs: quads, wide: true },
                ]}
              />
            </div>

            <section className="cm-why">
              <h2 className="cm-h2">Why compare more than two phones</h2>
              <p className="cm-why-text">
                Real shopping rarely comes down to two phones. You are usually choosing between a few finalists across brands, or between a flagship, last year&apos;s model and a cheaper option. Put them in one table and the differences in camera, battery, charging, performance, display, weight and value show up in a single view.
              </p>
              <div className="cm-how">
                {[
                  { t: '2 phones', b: 'A head-to-head for two finalists. The classic matchup, with a winner in every category.' },
                  { t: '3 phones', b: 'Add a safer or cheaper alternative to see whether the extra money actually buys anything.' },
                  { t: '4 phones', b: 'Lay out your whole shortlist at once instead of comparing pair after pair.' },
                ].map(i => (
                  <article key={i.t} className="cm-how-item">
                    <h3>{i.t}</h3>
                    <p>{i.b}</p>
                  </article>
                ))}
              </div>
              <p className="cm-why-text">
                Every comparison ends with a verdict and a short note on who each phone suits, and the winner is chosen the same way for every brand.
              </p>

              <Link href="/pick" className="cm-cta">
                <span className="cm-cta-text">
                  <b>Don&apos;t know which phones to compare?</b>
                  <small>Answer a few quick questions about your budget and what matters to you. We&apos;ll hand you a shortlist, ready to compare.</small>
                </span>
                <span className="cm-cta-btn">Pick a phone <span aria-hidden="true">→</span></span>
              </Link>
            </section>
          </div>
        )}

        {hasPhones && !loading && (
          <>
            <div className="cm-top">

              <h1 className="cm-h1-sm">
              {phones.length > 1
                ? `Compare ${phones.map(p => p.display_name).join(' vs ')}`
                : `Compare ${phones[0].display_name}`}
            </h1>

              <div className="cm-tools">
              <button onClick={handleShare} className="cm-pill">
                <Share2 size={14} strokeWidth={1.5} aria-hidden="true" /> {copied ? 'Copied!' : 'Share link'}
              </button>
              <button onClick={handleClear} className="cm-pill">
                <RotateCcw size={14} strokeWidth={1.5} aria-hidden="true" /> Clear all
              </button>
            </div>

            </div>

            <div className="cm-cols" style={{ '--cols': slots } as React.CSSProperties}>
              {phones.map(p => (
                <PhoneColumn key={p.id} phone={p} onRemove={() => handleRemove(p.id)} isWinner={phones.length >= 2 && p.id === activeWinnerId} />
              ))}
              {phones.length < MAX_COMPARE && (
                <AddPhoneSlot onSelect={handleAdd} excludeIds={phones.map(p => p.id)} />
              )}
            </div>

            {!canCompare && (
              <div className="cm-hint">
                <Plus size={16} strokeWidth={1.5} aria-hidden="true" />
                <p>Add another phone to unlock comparisons</p>
              </div>
            )}

            {canCompare && (
              <>
                <VerdictHero phones={phones} verdict={verdict} winnerId={activeWinnerId} loading={verdictLoading} />
                <CategoryBreakdown phones={phones} />
                <AdSlot id="compare-2" />
                <SpecTable phones={phones} />
                <BottomLine phones={phones} verdict={verdict} winnerId={activeWinnerId} loading={verdictLoading} />
                <AdSlot id="compare-1" />
              </>
            )}

            <div className="cm-foot">
              {phones.length < MAX_COMPARE && (
                <button
                  onClick={() => { document.querySelector('.cm-cols')?.scrollIntoView({ behavior: 'smooth', block: 'center' }) }}
                  className="cm-pill is-solid"
                >
                  <Plus size={16} strokeWidth={1.5} aria-hidden="true" /> Add another phone
                </button>
              )}
              <Link href="/" className="cm-pill">
                <Search size={16} strokeWidth={1.5} aria-hidden="true" /> Browse all phones
              </Link>
              <Link href="/pick" className="cm-pill">Not sure? Pick a phone →</Link>
            </div>
          </>
        )}

        {nextSteps.length > 0 && hasPhones && (
          <section aria-label="Next steps" className="cm-steps">
            {cleanNextSteps(nextSteps).map(step => (
              <Link
                key={step.slot + step.href}
                href={step.href}
                onClick={() => trackNextStep(step.slot, step.href, 'compare')}
                className="cm-pill"
              >
                {step.label}
                <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
              </Link>
            ))}
          </section>
        )}
        {guides}
      </div>

      <Footer />

      <style>{`
        @keyframes cm-spin { to { transform: rotate(360deg); } }
        @keyframes cm-pulse { 0%, 100% { opacity: .5; } 50% { opacity: 1; } }
        .cm-spin { animation: cm-spin 1s linear infinite; }

        .cm-page { min-height: 100vh; background: var(--bg); color: var(--text-1); }
        .cm-shell { max-width: var(--max-w); margin: 0 auto; padding: 28px var(--page-px) 128px; }
        .cm-crumb { display: flex; align-items: center; gap: 10px; font-size: 14px; font-weight: 500; }
        .cm-crumb a { text-decoration: underline; text-decoration-thickness: 1.5px; text-underline-offset: 4px; }
        .cm-crumb a:hover { text-decoration-thickness: 3px; }

        .cm-h1 { margin: 0; text-wrap: balance; font-family: var(--font-serif); font-weight: 800; font-size: clamp(44px, 7vw, 104px); line-height: 0.94; letter-spacing: -0.045em; }
        .cm-top { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px 32px; margin-top: 28px; }
        .cm-h1-sm { margin: 0; flex: 1 1 420px; min-width: 0; max-width: 30ch; text-wrap: balance; font-family: var(--font-serif); font-weight: 800; font-size: clamp(26px, 3vw, 42px); line-height: 1; letter-spacing: -0.04em; }
        .cm-h2 { margin: 0 0 28px; text-wrap: balance; font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: clamp(28px, 3.4vw, 44px); line-height: 1; letter-spacing: -0.035em; }
        .cm-lede { margin: 0 0 24px; max-width: 40rem; font-size: clamp(17px, 1.5vw, 19px); line-height: 1.55; font-weight: 500; }
        .cm-section { margin-top: 80px; }
        .cm-dash { color: var(--text-3); }

        /* Buttons / pills */
        .cm-pill { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 48px; padding: 0 24px; border: 2px solid var(--text-1); border-radius: var(--r-full); background: transparent; color: var(--text-1); font-size: 15px; font-weight: 600; cursor: pointer; transition: background 160ms cubic-bezier(.22,1,.36,1), color 160ms cubic-bezier(.22,1,.36,1); }
        .cm-pill:hover { background: var(--text-1); color: #fff; }
        .cm-pill:active { transform: scale(.98); }
        .cm-pill.is-solid { background: var(--text-1); color: #fff; }
        .cm-pill.is-solid:hover { background: #2C2C2C; border-color: #2C2C2C; }
        .cm-btn { flex: 1; min-width: 0; display: inline-flex; align-items: center; justify-content: center; height: 40px; padding: 0 12px; border: 2px solid var(--text-1); border-radius: var(--r-full); font-size: 14px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--text-1); transition: background 160ms cubic-bezier(.22,1,.36,1), color 160ms cubic-bezier(.22,1,.36,1); }
        .cm-btn:hover { background: var(--text-1); color: #fff; }
        .cm-btn.is-primary { background: var(--text-1); color: #fff; }
        .cm-btn.is-primary:hover { background: #2C2C2C; border-color: #2C2C2C; }

        .cm-error { display: flex; align-items: center; gap: 12px; margin: 24px 0; padding: 14px 0 14px 16px; border-left: 3px solid var(--text-1); font-size: 15px; font-weight: 500; }
        .cm-error p { margin: 0; }
        .cm-loading { display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 80px 0; font-size: 15px; color: var(--text-2); }
        .cm-loading p { margin: 0; }

        /* Search */
        .cm-search { position: relative; }
        .cm-search-icon { position: absolute; left: 18px; top: 50%; transform: translateY(-50%); color: var(--text-1); pointer-events: none; }
        .cm-input { width: 100%; height: 52px; padding: 0 20px 0 48px; background: transparent; border: 2px solid rgba(18,18,18, 0.35); border-radius: var(--r-full); font-size: 16px; color: var(--text-1); transition: border-color 160ms cubic-bezier(.22,1,.36,1); }
        .cm-input::placeholder { color: var(--text-3); }
        .cm-input:hover, .cm-input:focus { border-color: var(--text-1); outline: none; }
        .cm-input:focus-visible { outline: 3px solid var(--text-1); outline-offset: 3px; }
        .cm-results { margin-top: 8px; display: flex; flex-direction: column; background: var(--bg); border: 2px solid var(--text-1); border-radius: 20px; overflow: hidden; text-align: left; }
        .cm-results-msg { display: flex; align-items: center; justify-content: center; gap: 8px; margin: 0; padding: 18px 0; font-size: 14px; color: var(--text-2); }
        .cm-result { display: flex; align-items: center; gap: 12px; padding: 10px 14px; text-align: left; background: transparent; border: 0; border-bottom: 1px solid var(--border); cursor: pointer; color: var(--text-1); transition: background 120ms; }
        .cm-result:last-child { border-bottom: 0; }
        .cm-result:hover, .cm-result:focus-visible { background: var(--surface); outline: none; }
        .cm-result-img { width: 40px; height: 40px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; border-radius: 12px; background: var(--surface); }
        .cm-result-img img { width: 78%; height: 78%; object-fit: contain; }
        .cm-result-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
        .cm-result-text b { font-size: 15px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .cm-result-text small { font-size: 13px; color: var(--text-2); }
        .cm-result-add { flex-shrink: 0; padding: 4px 12px; border: 1.5px solid var(--text-1); border-radius: var(--r-full); font-size: 13px; font-weight: 600; }

        /* Empty state */
        .cm-empty-head { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); gap: 32px 80px; align-items: end; padding: 72px 0 72px; }
        .cm-empty-side { min-width: 0; }
        .cm-browse { display: grid; gap: 72px; }
        .cm-tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 24px; }
        .cm-tab { min-height: 44px; padding: 0 20px; border: 2px solid var(--text-1); border-radius: var(--r-full); background: transparent; color: var(--text-1); font-size: 14px; font-weight: 600; cursor: pointer; transition: background 160ms cubic-bezier(.22,1,.36,1), color 160ms cubic-bezier(.22,1,.36,1); }
        .cm-tab.is-on, .cm-tab:hover { background: var(--text-1); color: #fff; }
        .cm-pairs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0 40px; border-top: 3px solid var(--text-1); }
        .cm-pairs.is-wide { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .cm-pair { display: flex; flex-direction: column; gap: 12px; padding: 22px 0; border-bottom: 1px solid var(--border-hover); color: var(--text-1); }
        .cm-pair-label { font-size: 12px; font-weight: 700; letter-spacing: .4px; text-transform: uppercase; color: var(--text-2); }
        .cm-pair-thumbs { display: flex; align-items: center; gap: 8px; }
        .cm-pair-item { display: flex; align-items: center; gap: 8px; }
        .cm-pair-img { width: 56px; height: 56px; display: flex; align-items: center; justify-content: center; border-radius: 16px; background: var(--surface); color: var(--text-3); overflow: hidden; transition: background 160ms cubic-bezier(.22,1,.36,1); }
        .cm-pair-img img { width: 78%; height: 78%; object-fit: contain; }
        .cm-pair:hover .cm-pair-img { background: var(--surface-2); }
        .cm-pair-vs { font-size: 13px; font-weight: 700; color: var(--text-2); }
        .cm-pair-names { font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: 19px; line-height: 1.15; letter-spacing: -0.025em; }
        .cm-pair:hover .cm-pair-names { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }

        .cm-why { margin-top: 96px; padding-top: 32px; border-top: 3px solid var(--text-1); display: grid; gap: 24px; max-width: 64rem; }
        .cm-why .cm-h2 { margin-bottom: 0; }
        .cm-why-text { margin: 0; max-width: 62ch; font-size: 17px; line-height: 1.7; color: var(--text-2); }
        .cm-how { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0 40px; }
        .cm-how-item { padding: 20px 0; border-top: 1px solid var(--border-hover); }
        .cm-how-item h3 { margin: 0 0 8px; font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: 24px; letter-spacing: -0.03em; }
        .cm-how-item p { margin: 0; font-size: 15px; line-height: 1.6; color: var(--text-2); }
        .cm-cta { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 24px; margin-top: 16px; padding: 40px; background: var(--text-1); color: #fff; border-radius: 28px; transition: background 160ms cubic-bezier(.22,1,.36,1); }
        .cm-cta:hover { background: #2C2C2C; }
        .cm-cta-text { flex: 1 1 320px; min-width: 0; display: flex; flex-direction: column; gap: 10px; }
        .cm-cta-text b { font-family: var(--font-serif); font-weight: 700; font-size: clamp(26px, 3vw, 38px); line-height: 1.05; letter-spacing: -0.035em; }
        .cm-cta-text small { max-width: 44rem; font-size: 16px; line-height: 1.6; color: rgba(255,255,255,.75); }
        .cm-cta-btn { display: inline-flex; align-items: center; gap: 8px; height: 52px; padding: 0 28px; background: #fff; color: var(--text-1); border-radius: var(--r-full); font-size: 15px; font-weight: 700; white-space: nowrap; }

        /* Phone columns */
        .cm-cols { display: grid; grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); gap: 24px; margin-top: 24px; align-items: stretch; }
        .cm-col { position: relative; min-width: 0; display: flex; flex-direction: column; padding: 22px 0 0; border-top: 1px solid var(--border-hover); text-align: left; container: cmc / inline-size; }
        .cm-col.is-win { border-top: 3px solid var(--text-1); }
        .cm-pick { position: absolute; top: -13px; left: 0; display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; background: var(--text-1); color: #fff; border-radius: var(--r-full); font-size: 11px; font-weight: 700; letter-spacing: .4px; text-transform: uppercase; white-space: nowrap; }
        .cm-remove { position: absolute; top: 8px; right: 8px; z-index: 2; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; background: var(--bg); border: 2px solid var(--text-1); border-radius: 50%; color: var(--text-1); cursor: pointer; transition: background 160ms cubic-bezier(.22,1,.36,1), color 160ms cubic-bezier(.22,1,.36,1); }
        .cm-remove:hover { background: var(--text-1); color: #fff; }
        .cm-remove::after { content: ''; position: absolute; inset: -8px; }
        /* Head: image on the left, brand / name / price on the right. Collapses to a stack when the column itself is narrow. */
        .cm-col-head { display: grid; grid-template-columns: minmax(0, 40%) minmax(0, 1fr); grid-template-areas: "media id" "media price"; column-gap: 16px; align-content: center; margin-bottom: 14px; }
        .cm-col-media { grid-area: media; position: relative; min-width: 0; }
        .cm-col-img { height: 132px; display: flex; align-items: center; justify-content: center; padding: 10px; border-radius: 16px; background: var(--surface); color: var(--text-3); overflow: hidden; transition: background 160ms cubic-bezier(.22,1,.36,1); }
        .cm-col-img img { width: auto; max-width: 100%; height: 100%; object-fit: contain; }
        .cm-col-head:hover .cm-col-img { background: var(--surface-2); }
        .cm-col-id { grid-area: id; align-self: end; display: block; min-width: 0; color: var(--text-1); }
        .cm-col-brand { margin: 0 0 4px; font-size: 12px; font-weight: 600; color: var(--text-2); }
        .cm-col-name { margin: 0; font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: 20px; line-height: 1.08; letter-spacing: -0.03em; overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
        .cm-col-id:hover .cm-col-name { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
        .cm-col-price { grid-area: price; align-self: start; margin: 8px 0 0; font-family: var(--font-serif); font-weight: 700; font-size: 24px; line-height: 1; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
        @container cmc (max-width: 279px) {
          .cm-col-head { flex: 1; grid-template-columns: minmax(0, 1fr); grid-template-areas: "media" "id" "price"; grid-template-rows: auto auto 1fr; align-content: stretch; margin-bottom: 8px; }
          .cm-col-img { margin-bottom: 12px; }
          .cm-col-id { align-self: start; }
          .cm-col-price { align-self: end; margin-top: 8px; }
        }
        .cm-col-badges { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; margin-bottom: 12px; font-size: 13px; color: var(--text-2); }
        .cm-score b { font-weight: 700; color: var(--text-1); font-variant-numeric: tabular-nums; }
        .cm-col-tier { display: inline-flex; align-items: center; gap: 6px; font-weight: 600; color: var(--text-1); }
        .cm-col-tier i { width: 7px; height: 7px; border-radius: 50%; }
        .cm-col-actions { display: flex; gap: 8px; margin-top: auto; min-width: 0; }

        .cm-add { width: 100%; min-width: 0; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; margin-top: 22px; background: transparent; border: 2px dashed rgba(18,18,18, 0.35); border-radius: 20px; color: var(--text-1); cursor: pointer; transition: border-color 160ms cubic-bezier(.22,1,.36,1), background 160ms cubic-bezier(.22,1,.36,1); }
        .cm-add:hover { border-color: var(--text-1); background: var(--surface); }
        .cm-add-icon { width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; border: 2px solid var(--text-1); border-radius: 50%; }
        .cm-add-label { font-size: 15px; font-weight: 600; }
        .cm-add-hint { font-size: 13px; color: var(--text-2); }
        .cm-add-open { min-width: 0; min-height: 0; display: flex; flex-direction: column; gap: 12px; margin-top: 22px; padding: 16px; border: 2px solid var(--text-1); border-radius: 20px; }
        .cm-add-open-head { display: flex; align-items: center; justify-content: space-between; font-size: 14px; font-weight: 600; }
        .cm-add-close { display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; background: none; border: 0; border-radius: 50%; color: var(--text-1); cursor: pointer; }
        .cm-add-close:hover { background: var(--surface); }
        .cm-add-open .cm-input { height: 44px; font-size: 15px; }

        .cm-tools { display: flex; flex-shrink: 0; gap: 10px; }
        .cm-tools .cm-pill { min-height: 44px; padding: 0 20px; font-size: 14px; }
        .cm-hint { display: flex; align-items: center; gap: 10px; margin-top: 32px; padding: 14px 0 14px 16px; border-left: 3px solid var(--text-1); font-size: 15px; font-weight: 500; }
        .cm-hint p { margin: 0; }

        /* Verdict hero */

        /* Verdict */
        .cm-vh { margin-top: 36px; padding-top: 28px; border-top: 3px solid var(--text-1); }
        .cm-vh-eyebrow { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; font-size: 13px; font-weight: 700; letter-spacing: .6px; text-transform: uppercase; color: var(--text-2); }
        .cm-vh-title { margin: 0 0 16px; max-width: 32ch; text-wrap: balance; font-family: var(--font-serif); font-weight: 800; font-size: clamp(22px, 2.2vw, 30px); line-height: 1.1; letter-spacing: -0.03em; }
        .cm-vh-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 0.95fr); gap: 32px 80px; align-items: center; }
        .cm-vh-main { min-width: 0; }
        .cm-vh-text { margin: 0 0 20px; max-width: 56ch; font-size: 17px; line-height: 1.7; }
        .cm-vh-wins { list-style: none; margin: 0 0 20px; padding: 0; display: grid; gap: 10px; max-width: 56ch; }
        .cm-vh-wins li { display: flex; align-items: flex-start; gap: 12px; font-size: 16px; line-height: 1.5; }
        .cm-vh-wins svg { flex-shrink: 0; margin-top: 3px; }
        .cm-vh-note { margin: 0 0 28px; font-size: 14px; color: var(--text-2); }
        .cm-vh-skel { display: flex; flex-direction: column; gap: 12px; margin-bottom: 24px; max-width: 56ch; }
        .cm-vh-skel i { display: block; height: 14px; border-radius: 7px; background: var(--surface-2); animation: cm-pulse 1.4s ease-in-out infinite; }
        .cm-vh-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
        .cm-vh-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 52px; padding: 0 28px; border: 2px solid var(--text-1); border-radius: var(--r-full); color: var(--text-1); font-size: 15px; font-weight: 600; transition: background 160ms cubic-bezier(.22,1,.36,1), color 160ms cubic-bezier(.22,1,.36,1); }
        .cm-vh-btn:hover { background: var(--text-1); color: #fff; }
        .cm-vh-btn.is-solid { background: var(--text-1); color: #fff; }
        .cm-vh-btn.is-solid:hover { background: #2C2C2C; border-color: #2C2C2C; }
        .cm-vh-btn:active { transform: scale(.98); }
        .cm-vh-btn:focus-visible, .cm-board-row:focus-visible { outline: 3px solid var(--text-1); outline-offset: 3px; }

        .cm-board-wrap { min-width: 0; }
        .cm-board-cap { display: flex; justify-content: space-between; padding: 0 16px 10px; font-size: 12px; font-weight: 700; letter-spacing: .5px; text-transform: uppercase; color: var(--text-2); }
        .cm-board { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
        .cm-board-row { display: grid; grid-template-columns: 28px 64px minmax(0, 1fr) auto; align-items: center; gap: 16px; padding: 12px 20px 12px 16px; border-radius: 20px; background: var(--surface); color: var(--text-1); transition: background 160ms cubic-bezier(.22,1,.36,1); }
        .cm-board-row:hover { background: var(--surface-2); }
        .cm-board-row.is-win { grid-template-columns: 28px 88px minmax(0, 1fr) auto; padding: 18px 24px 18px 18px; background: var(--text-1); color: #fff; }
        .cm-board-row.is-win:hover { background: #2C2C2C; }
        .cm-board-rank { font-family: var(--font-serif); font-weight: 800; font-size: 28px; line-height: 1; letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
        .cm-board-img { height: 64px; display: flex; align-items: center; justify-content: center; border-radius: 14px; background: var(--bg); color: var(--text-3); overflow: hidden; }
        .cm-board-row.is-win .cm-board-img { height: 88px; border-radius: 18px; }
        .cm-board-img img { width: auto; max-width: 88%; height: 88%; object-fit: contain; mix-blend-mode: multiply; }
        .cm-board-name { min-width: 0; display: flex; flex-direction: column; gap: 3px; }
        .cm-board-name em { font-style: normal; font-size: 11px; font-weight: 700; letter-spacing: .5px; text-transform: uppercase; opacity: .75; }
        .cm-board-name b { font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: 19px; line-height: 1.1; letter-spacing: -0.025em; }
        .cm-board-row.is-win .cm-board-name b { font-size: 26px; }
        .cm-board-name small { font-size: 14px; color: var(--text-2); font-variant-numeric: tabular-nums; }
        .cm-board-row.is-win .cm-board-name small { color: rgba(255,255,255,.72); }
        .cm-board-score { display: flex; align-items: baseline; gap: 2px; font-variant-numeric: tabular-nums; }
        .cm-board-score b { font-family: var(--font-serif); font-weight: 700; font-size: 28px; letter-spacing: -0.03em; }
        .cm-board-row.is-win .cm-board-score b { font-size: 44px; }
        .cm-board-score small { font-size: 14px; color: var(--text-2); }
        .cm-board-row.is-win .cm-board-score small { color: rgba(255,255,255,.72); }
        .cm-board-row.is-win:focus-visible { outline-color: var(--text-1); }
        @media (max-width: 1023px) {
          .cm-vh-grid { grid-template-columns: minmax(0, 1fr); gap: 28px; align-items: start; }
          .cm-vh-main { display: contents; }
          .cm-vh-copy { order: 1; }
          .cm-board-wrap { order: 2; }
          .cm-vh-actions { order: 3; }
        }
        @media (max-width: 640px) {
          .cm-vh { margin-top: 28px; padding-top: 22px; }
                    .cm-vh-text { font-size: 16px; line-height: 1.6; }
          .cm-vh-actions { flex-direction: column; align-items: stretch; }
          .cm-board-row { grid-template-columns: 22px 52px minmax(0, 1fr) auto; gap: 12px; padding: 10px 14px 10px 12px; }
          .cm-board-row.is-win { grid-template-columns: 22px 72px minmax(0, 1fr) auto; padding: 14px 16px 14px 12px; }
          .cm-board-rank { font-size: 22px; }
          .cm-board-img { height: 52px; }
          .cm-board-row.is-win .cm-board-img { height: 72px; }
          .cm-board-name b { font-size: 16px; }
          .cm-board-row.is-win .cm-board-name b { font-size: 20px; }
          .cm-board-score b { font-size: 22px; }
          .cm-board-row.is-win .cm-board-score b { font-size: 32px; }
        }

        /* Category breakdown */
        .cm-cb-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0 40px; border-top: 3px solid var(--text-1); }
        .cm-cb-cell { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; padding: 24px 0 28px; border-bottom: 1px solid var(--border-hover); }
        .cm-cb-label { display: flex; align-items: center; gap: 10px; font-size: 13px; font-weight: 700; letter-spacing: .4px; text-transform: uppercase; color: var(--text-2); }
        .cm-cb-name { font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: 26px; line-height: 1.05; letter-spacing: -0.03em; }
        .cm-cb-desc { margin-bottom: 8px; font-size: 14px; line-height: 1.45; color: var(--text-2); }
        .cm-tag { display: inline-flex; align-items: center; gap: 4px; padding: 3px 12px; border: 1.5px solid var(--text-1); border-radius: var(--r-full); font-size: 12px; font-weight: 700; }
        .cm-tag.is-win { background: var(--text-1); color: #fff; }
        .cm-cb-mobile, .cm-spec-mobile { display: none; }
        .cm-cb-list { border-top: 3px solid var(--text-1); }
        .cm-cb-row { display: grid; grid-template-columns: 28px minmax(0, 1fr) auto; align-items: center; column-gap: 12px; padding: 14px 0; border-bottom: 1px solid var(--border-hover); }
        .cm-cb-row-text { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
        .cm-cb-row-text b { font-size: 15px; font-weight: 600; }
        .cm-cb-row-text small, .cm-cb-row-win small { font-size: 13px; color: var(--text-2); line-height: 1.35; }
        .cm-cb-row-win { max-width: 140px; display: flex; flex-direction: column; align-items: flex-end; text-align: right; }
        .cm-cb-row-win span { font-family: var(--font-serif); font-weight: 600; font-size: 16px; line-height: 1.15; }

        /* Spec table */
        .cm-spec { scroll-margin-top: calc(var(--nav-h) + 16px); }
        .cm-spec-head { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 16px; margin-bottom: 28px; }
        .cm-spec-head .cm-h2 { margin: 0; }
        .cm-toggle { min-height: 44px; padding: 0 20px; border: 2px solid var(--text-1); border-radius: var(--r-full); background: transparent; color: var(--text-1); font-size: 14px; font-weight: 600; cursor: pointer; transition: background 160ms cubic-bezier(.22,1,.36,1), color 160ms cubic-bezier(.22,1,.36,1); }
        .cm-toggle:hover, .cm-toggle.is-on { background: var(--text-1); color: #fff; }
        .cm-spec-desktop { overflow-x: auto; -webkit-overflow-scrolling: touch; }
        .cm-table { width: 100%; border-collapse: collapse; table-layout: fixed; }
        .cm-th-label, .cm-th-phone { padding: 14px 12px; border-bottom: 3px solid var(--text-1); background: var(--bg); text-align: left; }
        .cm-th-label { position: sticky; left: 0; font-size: 13px; font-weight: 600; color: var(--text-2); }
        .cm-th-phone { font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: 20px; line-height: 1.1; letter-spacing: -0.025em; }
        .cm-td-section { padding: 28px 12px 12px 0; border-bottom: 2px solid var(--text-1); }
        .cm-td-section > * { vertical-align: middle; }
        .cm-td-section svg { margin-right: 10px; }
        .cm-td-section span { font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: 22px; letter-spacing: -0.03em; }
        .cm-td-label { position: sticky; left: 0; padding: 14px 12px 14px 0; background: var(--bg); border-bottom: 1px solid var(--border-hover); font-size: 14px; font-weight: 500; color: var(--text-2); }
        .cm-td { padding: 14px 12px; border-bottom: 1px solid var(--border-hover); font-size: 15px; line-height: 1.4; color: var(--text-2); overflow-wrap: anywhere; }
        .cm-td > span { display: inline-flex; align-items: center; gap: 8px; }
        .cm-td.is-win { background: var(--surface); font-weight: 700; color: var(--text-1); }
        .cm-legend { display: flex; gap: 20px; margin: -4px 0 12px; font-size: 13px; font-weight: 600; color: var(--text-2); }
        .cm-legend span { display: inline-flex; align-items: center; gap: 5px; }
        .cm-legend .is-low { color: var(--orange); }
        .cm-td.is-low { color: var(--orange); font-weight: 600; }
        .cm-td.is-low svg, .cm-sm-val.is-low svg { color: var(--orange); }

        .cm-sm-head { position: sticky; top: var(--nav-h); display: grid; gap: 8px; padding: 10px 0; background: var(--bg); border-bottom: 3px solid var(--text-1); }
        .cm-sm-phone { min-width: 0; text-align: center; }
        .cm-sm-phone img { display: block; margin: 0 auto 4px; object-fit: contain; }
        .cm-sm-phone div { font-family: var(--font-serif); font-weight: 600; font-size: 13px; line-height: 1.15; }
        .cm-sm-section { margin-top: 28px; }
        .cm-sm-title { display: flex; align-items: center; gap: 10px; padding-bottom: 8px; border-bottom: 2px solid var(--text-1); font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: 20px; letter-spacing: -0.03em; }
        .cm-sm-row { padding: 12px 0; border-bottom: 1px solid var(--border-hover); }
        .cm-sm-label { margin-bottom: 6px; font-size: 13px; color: var(--text-2); }
        .cm-sm-vals { display: grid; gap: 6px; }
        .cm-sm-val { padding: 6px 4px; border-radius: 10px; text-align: center; font-size: 14px; line-height: 1.35; overflow-wrap: anywhere; }
        .cm-sm-val.is-win { background: var(--surface); font-weight: 700; }
        .cm-sm-val.is-low { color: var(--orange); font-weight: 600; }
        .cm-sm-check { margin-right: 3px; vertical-align: -1px; }

        /* Bottom line */
        .cm-bottom-sub { margin: -12px 0 28px; font-size: 16px; color: var(--text-2); }
        .cm-recs { display: grid; grid-template-columns: repeat(var(--n, 3), minmax(0, 1fr)); gap: 0 40px; border-top: 3px solid var(--text-1); }
        .cm-rec { padding: 24px 0 28px; border-bottom: 1px solid var(--border-hover); }
        .cm-rec-for { margin-bottom: 10px; font-size: 13px; font-weight: 700; letter-spacing: .4px; text-transform: uppercase; color: var(--text-2); }
        .cm-rec-name { margin-bottom: 8px; font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: 26px; line-height: 1.05; letter-spacing: -0.03em; }
        .cm-rec-why { font-size: 15px; line-height: 1.55; color: var(--text-2); }
        .cm-sk { border-radius: 16px; background: var(--surface); animation: cm-pulse 1.4s ease-in-out infinite; }

        .cm-foot { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 80px; }
        .cm-steps { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 48px; }

        .cm-crumb a:focus-visible, .cm-pill:focus-visible, .cm-btn:focus-visible, .cm-remove:focus-visible, .cm-col-id:focus-visible, .cm-add:focus-visible,
        .cm-add-close:focus-visible, .cm-tab:focus-visible, .cm-pair:focus-visible, .cm-cta:focus-visible, .cm-toggle:focus-visible, .cm-vh-btn:focus-visible { outline: 3px solid var(--text-1); outline-offset: 3px; }
        .cm-result:focus-visible { outline: 3px solid var(--text-1); outline-offset: -3px; }

        @media (max-width: 1023px) {
          .cm-empty-head { grid-template-columns: minmax(0, 1fr); padding: 56px 0 56px; }
          .cm-cols { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .cm-cb-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .cm-pairs { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .cm-recs { grid-template-columns: minmax(0, 1fr); }
        }
        @media (max-width: 640px) {
          .cm-shell { padding-bottom: 88px; }
          .cm-empty-head { padding: 40px 0 40px; }
          .cm-section { margin-top: 64px; }
          .cm-browse { gap: 56px; }
          .cm-pairs, .cm-pairs.is-wide, .cm-how { grid-template-columns: minmax(0, 1fr); }
          .cm-cta { padding: 28px 24px; border-radius: 24px; }
          .cm-cta-btn { width: 100%; justify-content: center; }
          .cm-why { margin-top: 72px; }

          .cm-cols { grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); gap: 8px; margin-top: 20px; }
          .cm-col { padding-top: 22px; }
          .cm-col-img { height: 84px; padding: 6px; margin-bottom: 8px; border-radius: 12px; }
          .cm-col-brand, .cm-col-tier, .cm-col-actions, .cm-add-hint { display: none; }
          .cm-col-name { font-size: 14px; line-height: 1.15; }
          .cm-col-price { font-size: 17px; margin-top: 6px; }
          .cm-col-badges { margin-bottom: 0; font-size: 12px; }
          .cm-remove { top: 4px; right: 4px; width: 26px; height: 26px; }
          .cm-pick { top: -11px; padding: 3px 8px; }
          .cm-pick-text { display: none; }
          .cm-add { min-height: 0; margin-top: 22px; padding: 16px 4px; }
          .cm-add-icon { width: 36px; height: 36px; }
          .cm-add-label { font-size: 13px; }
          .cm-add-open { grid-column: 1 / -1; min-height: 0; margin-top: 12px; }
          .cm-tools { width: 100%; }
          .cm-tools .cm-pill, .cm-foot .cm-pill { flex: 1 1 auto; }
          .cm-top { margin-top: 20px; gap: 14px; }


          .cm-cb-desktop, .cm-spec-desktop { display: none; }
          .cm-cb-mobile, .cm-spec-mobile { display: block; }
          .cm-cb-grid, .cm-pairs { grid-template-columns: minmax(0, 1fr); }
          .cm-foot { margin-top: 56px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .cm-spin, .cm-sk, .cm-vh-skel i { animation: none; }
          .cm-pill, .cm-btn, .cm-tab, .cm-toggle, .cm-remove, .cm-input, .cm-vh-btn, .cm-cta, .cm-add, .cm-col-img, .cm-pair-img { transition: none; }
        }
      `}</style>
    </div>
  )
}

function CompareSkeleton() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 14 }}>
      <Loader2 size={28} strokeWidth={1.5} style={{ animation: 'spin 1s linear infinite', color: 'var(--text-1)' }} />
      <p style={{ margin: 0, fontSize: 15, color: 'var(--text-2)' }}>Loading comparison...</p>
    </div>
  )
}

export default function CompareClient({
  initialPhones = [],
  initialVerdict = null,
  initialWinnerId = null,
  suggested = [],
  matchups = [],
  trios = [],
  quads = [],
  nextSteps = [],
  guides,
}: {
  initialPhones?: Phone[]
  initialVerdict?: CompareVerdict | null
  initialWinnerId?: number | null
  suggested?: PairCard[]
  matchups?: PairCard[]
  trios?: PairCard[]
  quads?: PairCard[]
  nextSteps?: NextStep[]
  guides?: React.ReactNode
}) {
  return (
    <Suspense fallback={<CompareSkeleton />}>
      <CompareContent
        initialPhones={initialPhones}
        initialVerdict={initialVerdict}
        initialWinnerId={initialWinnerId}
        suggested={suggested}
        matchups={matchups}
        trios={trios}
        quads={quads}
        nextSteps={nextSteps}
        guides={guides}
      />
    </Suspense>
  )
}