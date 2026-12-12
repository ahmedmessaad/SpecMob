import { formatPrice } from './config'
import { tierLabel } from './tiers'
import type { Phone, PhoneDetail } from './types'

export interface FaqItem { q: string; a: string }

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

function releaseInfo(phone: PhoneDetail): { label: string; future: boolean } | null {
  const raw = phone.release_date_full
  if (raw) {
    const d = new Date(raw)
    if (!Number.isNaN(d.getTime())) {
      return { label: `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`, future: d.getTime() > Date.now() }
    }
  }
  if (phone.release_year) {
    const month = phone.release_month && phone.release_month >= 1 && phone.release_month <= 12 ? `${MONTHS[phone.release_month - 1]} ` : ''
    return { label: `${month}${phone.release_year}`, future: phone.release_year > new Date().getUTCFullYear() }
  }
  return null
}

export function releaseLabel(phone: PhoneDetail): string | null {
  return releaseInfo(phone)?.label ?? null
}

function join(items: string[]): string {
  if (items.length <= 1) return items[0] ?? ''
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

const AREAS: Array<[keyof Phone, string]> = [
  ['camera_score', 'camera quality'],
  ['performance_score', 'speed'],
  ['battery_score', 'battery life'],
  ['display_score', 'the screen'],
  ['build_score', 'build quality'],
  ['value_score', 'value for money'],
]

export function buildPhoneFaq(phone: PhoneDetail, similar: Phone[]): FaqItem[] {
  const name = phone.display_name
  const items: FaqItem[] = []

  const release = releaseInfo(phone)
  if (release) {
    items.push({
      q: `When did the ${name} come out?`,
      a: release.future ? `The ${name} is expected in ${release.label}.` : `The ${name} was released in ${release.label}.`,
    })
  }

  if (phone.battery_capacity) {
    const charging: string[] = []
    if (phone.fast_charging_w) charging.push(`${phone.fast_charging_w}W wired charging`)
    if (phone.has_wireless_charging) charging.push('wireless charging')
    const tail = charging.length ? ` and supports ${join(charging)}` : ''
    items.push({
      q: `How big is the battery on the ${name}?`,
      a: `It has a ${phone.battery_capacity.toLocaleString('en-US')}mAh battery${tail}.`,
    })
  }

  if (phone.chipset) {
    const ram = (phone.ram_options?.length ? phone.ram_options : phone.ram_max_gb ? [phone.ram_max_gb] : []).map(String)
    const storage = (phone.storage_options ?? []).map(String)
    const extras: string[] = []
    if (ram.length) extras.push(`${join(ram)}GB of RAM`)
    if (storage.length) extras.push(`${join(storage)}GB of storage`)
    const tail = extras.length ? `, offered with ${join(extras)} depending on the version` : ''
    items.push({ q: `What chipset does the ${name} use?`, a: `It runs on the ${phone.chipset}${tail}.` })
  }

  if (phone.water_resistance && phone.is_water_resistant !== false) {
    items.push({ q: `Is the ${name} water resistant?`, a: `Yes, it is rated ${phone.water_resistance}.` })
  }

  if (phone.price_usd && phone.price_usd > 0 && phone.price_basis !== 'placeholder') {
    items.push({
      q: `How much does the ${name} cost?`,
      a: `Specmob tracks it from ${formatPrice(phone.price_usd)}. The price changes with region and storage size, so check the offers above for your country.`,
    })
  }

  const strong = AREAS
    .map(([key, label]) => ({ label, score: phone[key] as number | null }))
    .filter((x): x is { label: string; score: number } => x.score != null && x.score >= 7)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map(x => x.label)
  if (strong.length) {
    const tier = tierLabel(phone.tier)
    const peers = tier ? `other ${tier.toLowerCase()} phones` : 'phones in its price class'
    items.push({ q: `What is the ${name} best at?`, a: `It does best on ${join(strong)} when set against ${peers}.` })
  }

  const alts = similar.filter(p => p.id !== phone.id).slice(0, 3).map(p => p.display_name)
  if (alts.length) {
    items.push({ q: `Which phones are close to the ${name}?`, a: `Phones people look at next include ${join(alts)}.` })
  }

  return items
}
