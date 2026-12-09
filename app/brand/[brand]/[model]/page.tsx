// app/brand/[brand]/[model]/page.tsx
import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import PhoneDetailClient from '@/app/components/phone-detail/PhoneDetailClient'
import PhoneFaq from '@/app/components/phone-detail/PhoneFaq'
import JsonLd from '@/app/components/JsonLd'
import { APIError, api, getPhoneBySlug } from '@/lib/api'
import { buildMetadata, firstSentence, ogImageUrl } from '@/lib/seo'
import { buildBreadcrumbList, buildFaqPage, buildProductNode } from '@/lib/structuredData'
import { buildPhoneFaq, releaseLabel } from '@/lib/phoneCopy'
import { tierLabel } from '@/lib/tiers'
import { ROUTES, formatPrice } from '@/lib/config'
import type { PhoneDetail, RelatedResponse } from '@/lib/types'

export const revalidate = 86400

interface PageProps {
  params: Promise<{ brand: string; model: string }>
}

async function orFallbackOn404<T>(promise: Promise<T>, fallback: T): Promise<T> {
  try {
    return await promise
  } catch (err) {
    if (err instanceof APIError && err.isNotFound) return fallback
    throw err
  }
}

async function resolveLegacyPath(brand: string, model: string): Promise<string | null> {
  for (const candidate of [model, `${brand}-${model}`]) {
    try {
      const found = await api.phones.resolve(candidate)
      return found.path
    } catch (err) {
      if (!(err instanceof APIError && err.isNotFound)) throw err
    }
  }
  return null
}

function phoneDescription(phone: PhoneDetail): string {
  const sentence = firstSentence(phone.analysis?.reasoning)
  const tier = tierLabel(phone.tier)
  if (phone.overall_score != null && sentence) {
    return `${phone.display_name}: Smart Score ${phone.overall_score.toFixed(1)}/10${tier ? ` (${tier})` : ''}. ${sentence}`
  }
  const parts = [
    phone.main_camera_mp ? `${phone.main_camera_mp}MP main camera` : null,
    phone.battery_capacity ? `${phone.battery_capacity.toLocaleString('en-US')}mAh battery` : null,
    phone.chipset,
    phone.screen_size ? `${phone.screen_size}" display` : null,
  ].filter(Boolean)
  const specLine = parts.length ? parts.join(', ') : 'full specifications'
  const score = phone.overall_score != null ? ` Smart Score ${phone.overall_score.toFixed(1)}/10.` : ''
  return `${phone.display_name}: ${specLine}.${score} Compare price and alternatives on Specmob.`
}

function displaySpec(phone: PhoneDetail): string | null {
  if (!phone.screen_size) return null
  const type = phone.display_type?.trim() ?? ''
  const hz = phone.refresh_rate_hz && phone.refresh_rate_hz >= 90 && !/hz/i.test(type) ? ` ${phone.refresh_rate_hz}Hz` : ''
  const panel = type && type.length <= 24 ? ` ${type}` : ''
  return `${phone.screen_size}"${hz}${panel}`
}

// Search snippet: the phone's real name, then the specs people search for, price and score.
// Brand and model name only; no internal model codes. Falls back to phoneDescription when
// the phone has no usable spec data.
function phoneMetaDescription(phone: PhoneDetail): string {
  const specs = [
    displaySpec(phone),
    phone.chipset,
    phone.battery_capacity ? `${phone.battery_capacity}mAh` : null,
    phone.main_camera_mp ? `${phone.main_camera_mp}MP` : null,
  ].filter(Boolean).join(', ')
  if (!specs) return phoneDescription(phone)

  const tier = tierLabel(phone.tier)
  const price = phone.price_usd && phone.price_usd > 0 && phone.price_basis !== 'placeholder'
    ? `From ${formatPrice(phone.price_usd)}.`
    : ''
  const score = phone.overall_score != null
    ? `Smart Score ${phone.overall_score.toFixed(1)}/10${tier ? ` among ${tier.toLowerCase()} phones` : ''}.`
    : ''
  const released = releaseLabel(phone)
  const when = released ? `Released ${released}.` : ''
  return [`${phone.display_name}: ${specs}.`, when, price, score].filter(Boolean).join(' ')
}

// Google shows about 155 characters of a description. The full text still feeds the JSON-LD below.
function clip(text: string, max = 155): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max - 1)
  const lastSpace = cut.lastIndexOf(' ')
  const base = lastSpace > 60 ? cut.slice(0, lastSpace) : cut
  return `${base.replace(/[\s,;:.\-\u2013]+$/, '')}\u2026`
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { brand, model } = await params
  const phone = await getPhoneBySlug(brand, model)
  if (!phone) return { title: 'Phone not found', robots: { index: false, follow: true } }

  const hasDate = releaseLabel(phone) != null
  const title = [
    `${phone.display_name}: Full Specs, Price${hasDate ? ' & Release Date' : ''}`,
    `${phone.display_name}: Specs, Price${hasDate ? ' & Release Date' : ''}`,
    `${phone.display_name}: Specs & Price`,
  ].find(t => t.length <= 50) ?? `${phone.display_name}: Specs & Price`
  return buildMetadata({
    title,
    description: clip(phoneMetaDescription(phone)),
    path: phone.path,
    // The generated 1200x630 card (./opengraph-image.tsx), NOT the raw phone
    // photo. A raw 160x212 photo is what showed up as og:image before.
    image: ogImageUrl(phone.path),
    imageAlt: `${phone.display_name} specs, price and score`,
    noindex: !phone.seo.indexable,
  })
}

export default async function PhoneDetailPage({ params }: PageProps) {
  const { brand, model } = await params
  const phone = await getPhoneBySlug(brand, model)

  if (!phone) {
    const legacy = await resolveLegacyPath(brand, model)
    if (legacy) permanentRedirect(legacy)
    notFound()
  }

  if (phone.path !== ROUTES.phone(brand, model)) permanentRedirect(phone.path)

  const empty: RelatedResponse = { similar: [], compare_with: [], next_steps: [] }
  const [related, specsRes] = await Promise.all([
    orFallbackOn404(api.phones.related(phone.id, 14), empty),
    orFallbackOn404(api.phones.fullSpecs(phone.id), { phone_id: phone.id, full_specifications: null }),
  ])

  const faq = buildPhoneFaq(phone, related.similar)

  return (
    <>
      <JsonLd data={buildProductNode(phone, phoneDescription(phone))} />
      {faq.length >= 3 && <JsonLd data={buildFaqPage(faq)} />}
      <JsonLd
        data={buildBreadcrumbList([
          { name: 'Home', path: ROUTES.home },
          { name: phone.brand, path: phone.brand_path },
          { name: phone.name, path: phone.path },
        ])}
      />
      <PhoneDetailClient
        key={phone.id}
        phone={phone}
        similar={related.similar}
        compareWith={related.compare_with}
        nextSteps={related.next_steps}
        fullSpecs={specsRes.full_specifications}
        extra={<PhoneFaq phone={phone} items={faq} />}
      />
    </>
  )
}
