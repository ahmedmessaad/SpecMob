import type { PriceTierId } from '@/lib/priceTiers'

export type GuideBlock =
  | { t: 'h2'; id: string; text: string }
  | { t: 'p'; text: string }
  | { t: 'ul'; items: string[] }
  | { t: 'note'; text: string }
  | { t: 'table'; head: string[]; rows: string[][] }
  | { t: 'best'; title: string; budget: number; priorities?: string[]; limit?: number; note?: string }
  | { t: 'ranking'; title: string; category: string; limit?: number }

export interface Guide {
  slug: string
  title: string
  metaTitle: string
  description: string
  lede: string
  field: PriceTierId
  published: string
  updated: string
  takeaways: string[]
  blocks: GuideBlock[]
  related: string[]
}
