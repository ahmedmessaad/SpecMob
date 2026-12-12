import { buyNowOrWait } from './articles/buy-now-or-wait-galaxy-s27'
import { lastYearsFlagship } from './articles/last-years-flagship-or-this-years-phone'
import { phoneLongevity } from './articles/how-long-will-a-phone-last'
import { chinaVsGlobal } from './articles/china-version-vs-global-version'
import { realPhoneDeal } from './articles/how-to-spot-a-real-phone-deal'
import { switchToAndroid } from './articles/switching-from-iphone-to-android'
import { cameraByUse } from './articles/choose-a-phone-camera-by-what-you-shoot'
import { refurbishedGuide } from './articles/buying-a-refurbished-phone'
import { smartScoreGuide } from './articles/what-a-smart-score-means'
import { ramGuide } from './articles/how-much-ram-does-a-phone-need'
import { displayGuide } from './articles/oled-lcd-and-refresh-rate-explained'
import { specSheetGuide } from './articles/how-to-read-a-phone-spec-sheet'
import { fastChargingGuide } from './articles/fast-charging-explained'
import { budgetGuide } from './articles/how-much-should-you-spend-on-a-phone'
import { foldableGuide } from './articles/are-foldable-phones-worth-it'
import type { Guide, GuideBlock } from './types'

export const GUIDES: Guide[] = [
  buyNowOrWait,
  realPhoneDeal,
  lastYearsFlagship,
  phoneLongevity,
  chinaVsGlobal,
  switchToAndroid,
  cameraByUse,
  refurbishedGuide,
  smartScoreGuide,
  budgetGuide,
  specSheetGuide,
  displayGuide,
  ramGuide,
  fastChargingGuide,
  foldableGuide,
]

export function getGuide(slug: string): Guide | null {
  return GUIDES.find(g => g.slug === slug) ?? null
}

function plain(text: string): string {
  return text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*/g, '')
}

function blockWords(b: GuideBlock): number {
  const count = (s: string) => plain(s).split(/\s+/).filter(Boolean).length
  switch (b.t) {
    case 'h2': case 'p': case 'note': return count(b.text)
    case 'ul': return b.items.reduce((n, i) => n + count(i), 0)
    case 'table': return b.rows.reduce((n, r) => n + r.reduce((m, c) => m + count(c), 0), 0)
    default: return 0
  }
}

export function guideWords(g: Guide): number {
  return g.blocks.reduce((n, b) => n + blockWords(b), 0) + g.takeaways.reduce((n, t) => n + plain(t).split(/\s+/).length, 0)
}

export function readMinutes(g: Guide): number {
  return Math.max(3, Math.round(guideWords(g) / 220))
}

export { plain }
