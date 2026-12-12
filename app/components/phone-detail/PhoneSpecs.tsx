'use client'

import { specValueToString } from '@/lib/specs'
import type { FullSpecificationsResponse } from '@/lib/types'

export type FullSpecs = FullSpecificationsResponse['full_specifications']

export function formatStorage(gb: number | null | undefined): string {
  if (!gb) return ''
  if (gb >= 1000) {
    const tb = gb / 1024
    return Number.isInteger(tb) ? `${tb}TB` : `${tb.toFixed(1)}TB`
  }
  return `${gb}GB`
}

// "Our Tests" is another site's lab data. Specmob runs no hands-on tests, so the block is not shown.
const HIDDEN_GROUPS = /^our tests$/i
const GROUP_TITLES: Record<string, string> = { 'EU LABEL': 'EU energy label' }

const SKIP_SPEC_KEYS = new Set([
  'metadata', 'media', 'benchmarks', 'price_info',
  'quick_specs', 'processed_at', 'source_url', 'specifications',
])

export function getFullSpecGroups(fullSpecs: FullSpecs): Array<[string, Record<string, string>]> {
  if (!fullSpecs || typeof fullSpecs !== 'object') return []
  const raw = fullSpecs as Record<string, unknown>
  const root: Record<string, unknown> =
    raw.specifications && typeof raw.specifications === 'object'
      ? (raw.specifications as Record<string, unknown>)
      : raw

  const groups: Array<[string, Record<string, string>]> = []
  for (const [groupName, groupVal] of Object.entries(root)) {
    if (SKIP_SPEC_KEYS.has(groupName) || HIDDEN_GROUPS.test(groupName.trim())) continue
    if (!groupVal || typeof groupVal !== 'object' || Array.isArray(groupVal)) continue
    const rows: Record<string, string> = {}
    for (const [k, v] of Object.entries(groupVal as Record<string, unknown>)) {
      if (/url|price/i.test(k) && typeof v === 'string' && (v.startsWith('http') || /price/i.test(k))) continue
      const val = specValueToString(v)
      if (val && val !== '—') rows[k.trim() || 'Details'] = val
    }
    if (Object.keys(rows).length > 0) groups.push([GROUP_TITLES[groupName] ?? groupName, rows])
  }
  return groups
}

const SPEC_GROUP_ORDER = [
  'launch', 'availability', 'status', 'network', 'sim', 'display', 'screen',
  'platform', 'performance', 'chipset', 'processor', 'memory', 'storage',
  'main camera', 'rear camera', 'camera', 'selfie', 'front camera', 'secondary camera',
  'sound', 'audio', 'comms', 'connectivity', 'wlan', 'bluetooth', 'nfc',
  'sensors', 'features', 'battery', 'body', 'build', 'design', 'dimensions',
  'tests', 'misc', 'other',
]

export function rankSpecGroup(name: string): number {
  const lower = name.toLowerCase()
  const idx = SPEC_GROUP_ORDER.findIndex(k => lower.includes(k))
  return idx === -1 ? 998 : idx
}

export function sortedSpecGroups(fullSpecs: FullSpecs): Array<[string, Record<string, string>]> {
  return [...getFullSpecGroups(fullSpecs)].sort(([a], [b]) => rankSpecGroup(a) - rankSpecGroup(b))
}

function SpecRow({ label, value }: { label: string; value: string }) {
  const lines = value.split('\n').filter(Boolean)
  return (
    <div className="pp-sr">
      <div className="pp-sr-k">{label}</div>
      <div className="pp-sr-v">
        {lines.length <= 1
          ? value
          : lines.map((line, i) => <div key={i}>{line}</div>)}
      </div>
    </div>
  )
}

export function SpecGroup({ title, specs }: { title: string; specs: Record<string, string> }) {
  const entries = Object.entries(specs)
  if (!entries.length) return null
  return (
    <section className="pp-sg">
      <div className="pp-sg-head">
        <h3>{title}</h3>
        <span>{entries.length} specs</span>
      </div>
      {entries.map(([k, v]) => <SpecRow key={k} label={k} value={v} />)}
    </section>
  )
}

export function QuickSpecCard({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="pp-qs">
      <span className="pp-qs-icon" aria-hidden="true">{icon}</span>
      <b>{value}</b>
      <small>{label}</small>
    </div>
  )
}
