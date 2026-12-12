import type { PriceTierId } from '@/lib/priceTiers'

/** Tier colors. Used only for small tier markers, never for page backgrounds. */
export const FIELD_BY_TIER: Record<PriceTierId, string> = {
  d: 'var(--field-budget)',
  c: 'var(--field-mid)',
  b: 'var(--field-upper)',
  a: 'var(--field-flagship)',
  s: 'var(--field-ultra)',
}

/** Neutral surface used for the home recommendation area. */
export const HERO_FIELD = 'var(--surface)'
