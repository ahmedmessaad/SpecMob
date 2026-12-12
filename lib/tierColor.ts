import type { PriceTierId } from '@/lib/priceTiers'

// Small marks only: tier swatches and the dial legend. Never a page or section background.
export const TIER_COLOR: Record<PriceTierId, string> = {
  d: 'var(--tier-budget)',
  c: 'var(--tier-mid)',
  b: 'var(--tier-upper)',
  a: 'var(--tier-flagship)',
  s: 'var(--tier-ultra)',
}
