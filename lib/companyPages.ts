import { ROUTES } from '@/lib/config'

export type CompanyPageKey = 'about' | 'methodology' | 'fund' | 'contact' | 'privacy' | 'terms'

export interface CompanyPage {
  label: string
  href: string
  /** Header field. Wayfinding only: price tiers are the only place color carries data. */
  field: string
}

export const COMPANY_PAGES: Record<CompanyPageKey, CompanyPage> = {
  about: { label: 'About Specmob', href: ROUTES.about, field: 'var(--field-upper)' },
  methodology: { label: 'How we score', href: ROUTES.methodology, field: 'var(--field-mid)' },
  fund: { label: 'Fund Specmob', href: ROUTES.fund, field: 'var(--field-budget)' },
  contact: { label: 'Contact Specmob', href: ROUTES.contact, field: 'var(--field-flagship)' },
  privacy: { label: 'Privacy policy', href: ROUTES.privacy, field: 'var(--field-ultra)' },
  terms: { label: 'Terms of use', href: ROUTES.terms, field: 'var(--field-ultra)' },
}
