'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { Camera, Battery, Cpu, Monitor, HardHat, BadgeDollarSign, Smartphone } from 'lucide-react'
import { valueScoreColor } from '@/lib/valueScore'
import { tierStyle } from '@/lib/tiers'
import { formatUsd } from '@/lib/price'
import { realWeaknesses } from '@/lib/phone'
import { WhoShouldBuy } from '@/app/components/phone-detail/PhoneFit'
import type { ComparePair, Phone, PhoneAnalysis, PhoneDetail, PhoneMini } from '@/lib/types'

export function OverviewSection({ title, headline, specs }: { title: string; headline: string; specs: { label: string; value: string }[] }) {
  if (!specs.length) return null
  return (
    <div className="pp-ov">
      <div className="pp-ov-label">{title}</div>
      <h3 className="pp-ov-head">{headline}</h3>
      {specs.map(s => (
        <div key={s.label} className="pp-kv">
          <span>{s.label}</span>
          <b>{s.value}</b>
        </div>
      ))}
    </div>
  )
}

const QUALITY_ICON: Record<string, React.ReactNode> = {
  camera_score: <Camera size={16} strokeWidth={1.5} />,
  performance_score: <Cpu size={16} strokeWidth={1.5} />,
  battery_score: <Battery size={16} strokeWidth={1.5} />,
  display_score: <Monitor size={16} strokeWidth={1.5} />,
  build_score: <HardHat size={16} strokeWidth={1.5} />,
  value_score: <BadgeDollarSign size={16} strokeWidth={1.5} />,
}

const QUALITY_LABEL: Record<string, string> = {
  camera_score: 'Camera',
  performance_score: 'Performance',
  battery_score: 'Battery',
  display_score: 'Display',
  build_score: 'Build',
  value_score: 'Value',
}

function QualityBar({ field, score }: { field: string; score: number }) {
  const color = valueScoreColor(score)
  return (
    <div className="pp-q">
      <span className="pp-q-ico" style={{ color }}>{QUALITY_ICON[field]}</span>
      <span className="pp-q-label">{QUALITY_LABEL[field]}</span>
      <div className="pp-q-track">
        <div className="pp-q-fill" style={{ width: `${score * 10}%`, background: color }} />
      </div>
      <span className="pp-q-num">{score.toFixed(1)}</span>
    </div>
  )
}

function BulletList({ title, color, items }: { title: string; color: string; items: string[] }) {
  if (!items.length) return null
  return (
    <div className="pp-list">
      <h3 className="pp-list-title">
        <i style={{ background: color }} aria-hidden="true" />
        {title}
      </h3>
      {items.slice(0, 5).map((s, i) => (
        <div key={i} className="pp-li">
          <i style={{ background: color }} aria-hidden="true" />
          <span>{s}</span>
        </div>
      ))}
    </div>
  )
}

export function ReviewSection({
  phone,
  analysis,
  fallbackSections,
}: {
  phone: PhoneDetail
  analysis: PhoneAnalysis | null
  fallbackSections: { title: string; headline: string; specs: { label: string; value: string }[] }[]
}) {
  const tier = tierStyle(phone.tier)
  const reasoning = analysis?.reasoning?.trim()

  if (!analysis || !reasoning) {
    return (
      <div className="pp-ov-grid">
        {fallbackSections.map(s => <OverviewSection key={s.title} {...s} />)}
      </div>
    )
  }

  const qualityFields: [string, number | null][] = [
    ['camera_score', phone.camera_score],
    ['performance_score', phone.performance_score],
    ['battery_score', phone.battery_score],
    ['display_score', phone.display_score],
    ['build_score', phone.build_score],
    ['value_score', phone.value_score],
  ]
  const availableQuality = qualityFields.filter(([, v]) => v != null) as [string, number][]
  const weaknesses = realWeaknesses(analysis)

  return (
    <div className="pp-review">
      <div className="pp-h2-row">
        <h2 className="pp-h2">Why the {phone.name}</h2>
        {tier && (
          <span className="pp-tier pp-tier-tag">
            <i style={{ background: tier.color }} aria-hidden="true" />
            {tier.label}
          </span>
        )}
      </div>

      <WhoShouldBuy phone={phone} />

      <div className="pp-review-grid">
        <p className="pp-lede">{reasoning}</p>

        {availableQuality.length > 0 && (
          <div className="pp-quality">
            <h3 className="pp-label">Hardware quality by category</h3>
            <p className="pp-quality-note">
              The Smart Score is the average of these six components, rated within the phone&apos;s tier.
            </p>
            {availableQuality.map(([field, score]) => <QualityBar key={field} field={field} score={score} />)}
          </div>
        )}
      </div>

      {(analysis.strengths.length > 0 || weaknesses.length > 0) && (
        <div className="pp-two">
          <BulletList title="Strengths" color="var(--green)" items={analysis.strengths} />
          <BulletList title="Weaknesses" color="var(--orange)" items={weaknesses} />
        </div>
      )}
    </div>
  )
}

function computeYDomain(prices: number[]): [number, number] {
  const min = Math.min(...prices)
  const max = Math.max(...prices)
  const spread = max - min
  const padding = Math.max(spread * 0.35, 40)
  let lo = min - padding
  let hi = max + padding
  const MIN_SPAN = 300
  if (hi - lo < MIN_SPAN) {
    const mid = (hi + lo) / 2
    lo = mid - MIN_SPAN / 2
    hi = mid + MIN_SPAN / 2
  }
  lo = Math.max(0, Math.floor(lo / 50) * 50)
  hi = Math.ceil(hi / 50) * 50
  return [lo, hi]
}

export function PriceHistoryChart({ points, loading }: { points: { date: string; usd: number }[]; loading: boolean }) {
  if (loading) {
    return (
      <section className="pp-sec">
        <div className="skeleton" style={{ height: 280, borderRadius: 16 }} />
      </section>
    )
  }

  const data = points.map(p => ({ date: p.date, price: Number(p.usd) }))
  if (data.length < 2) return null

  const first = data[0].price
  const last = data[data.length - 1].price
  const deltaPct = first ? ((last - first) / first) * 100 : 0
  const yDomain = computeYDomain(data.map(d => d.price))

  return (
    <section className="pp-sec">
      <div className="pp-h2-row">
        <h2 className="pp-h2">Price history</h2>
        <p className="pp-note pp-delta" style={{ color: deltaPct <= 0 ? 'var(--green)' : 'var(--text-1)' }}>
          {deltaPct > 0 ? '+' : ''}{deltaPct.toFixed(1)}% since first tracked
        </p>
      </div>
      <div className="pp-chart">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="var(--border-hover)" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 12, fill: 'var(--text-2)' }} tickLine={false} axisLine={{ stroke: 'var(--text-1)' }} minTickGap={40} />
            <YAxis domain={yDomain} tick={{ fontSize: 12, fill: 'var(--text-2)' }} tickLine={false} axisLine={false} width={54} tickFormatter={v => `$${v}`} />
            <Tooltip
              formatter={(v: number) => [`$${v.toLocaleString()}`, 'Lowest price']}
              contentStyle={{ fontSize: 13, borderRadius: 12, border: '2px solid var(--text-1)', background: 'var(--bg)', boxShadow: 'none' }}
            />
            <Line type="monotone" dataKey="price" stroke="var(--text-1)" strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: 'var(--text-1)', stroke: 'var(--bg)', strokeWidth: 2 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

export function SimilarCard({ phone }: { phone: Phone }) {
  const [imgErr, setImgErr] = useState(false)
  return (
    <Link href={phone.path} className="pp-sim">
      <span className="pp-sim-img">
        {phone.main_image_url && !imgErr
          ? <img src={phone.main_image_url} alt={phone.display_name} loading="lazy" decoding="async" onError={() => setImgErr(true)} />
          : <Smartphone size={32} strokeWidth={1} />}
      </span>
      <span className="pp-sim-brand">{phone.brand}</span>
      <span className="pp-sim-name">{phone.name}</span>
      <span className="pp-sim-price">{formatUsd(phone.price_usd)}</span>
      {phone.main_camera_mp && (
        <span className="pp-sim-sub">{phone.main_camera_mp}MP{phone.battery_capacity ? ` · ${phone.battery_capacity}mAh` : ''}</span>
      )}
    </Link>
  )
}

export function CompareWithCard({ pair, selfId }: { pair: ComparePair; selfId: number }) {
  const [imgErr, setImgErr] = useState(false)
  const other: PhoneMini | undefined = pair.phones.find(p => p.id !== selfId)
  if (!other) return null
  const tier = tierStyle(other.tier)
  return (
    <Link href={pair.path} className="pp-cw">
      <span className="pp-cw-img">
        {other.main_image_url && !imgErr
          ? <img src={other.main_image_url} alt={other.display_name} loading="lazy" decoding="async" onError={() => setImgErr(true)} />
          : <Smartphone size={22} strokeWidth={1} />}
      </span>
      <span className="pp-cw-text">
        <span className="pp-cw-name">
          {other.display_name}
          {pair.source === 'popular' && <span className="pp-tag">Popular</span>}
        </span>
        <span className="pp-cw-meta">
          {formatUsd(other.price_usd)}
          {other.overall_score != null ? ` · Score ${other.overall_score.toFixed(1)}` : ''}
          {tier ? ` · ${tier.label}` : ''}
        </span>
      </span>
      <span className="pp-cw-go">Compare</span>
    </Link>
  )
}
