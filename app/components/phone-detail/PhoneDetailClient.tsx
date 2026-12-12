// app/components/phone-detail/PhoneDetailClient.tsx
'use client'

import { useState, useEffect, useRef, useMemo, useId, Suspense } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Share2, ShoppingCart, Check, Camera, Battery, Cpu, Monitor,
  Weight, Zap, ArrowRight, ExternalLink, Scale,
} from 'lucide-react'
import { api } from '@/lib/api'
import { MAX_COMPARE, ROUTES } from '@/lib/config'
import { tierStyle } from '@/lib/tiers'
import { formatLocal, formatUsd } from '@/lib/price'
import { isRealOffer, lowestVariantPrice, variantLabel } from '@/lib/phone'
import { getPanelType, getFrontCamera } from '@/lib/specs'
import { z } from '@/lib/tokens'
import { valueScoreColor } from '@/lib/valueScore'
import { analytics } from '@/lib/analytics'
import { cleanNextSteps } from '@/lib/nextSteps'
import { trackNextStep, trackPageView } from '@/lib/events'
import { isLikelyBot } from '@/lib/bot'
import { useRegion } from '@/lib/regionStore'
import type { ComparePair, NextStep, Phone, PhoneDetail, PhoneOffer, PhoneVariant } from '@/lib/types'
import Navbar from '@/app/components/Navbar'
import { useToast } from '@/app/components/Toast'
import CompareBar from '@/app/components/CompareBar'
import Footer from '@/app/components/Footer'
import AdSlot from '@/app/components/ads/AdSlot'
import { AlternateOffersPanel, AlternateOffersToggle } from '@/app/components/phone-detail/AlternateOfferPicker'
import PhoneGallery from '@/app/components/phone-detail/PhoneGallery'
import { ReviewSection, PriceHistoryChart, SimilarCard, CompareWithCard } from '@/app/components/phone-detail/PhoneOverview'
import PhoneFit from '@/app/components/phone-detail/PhoneFit'
import { shareUrl } from '@/lib/share'
import { QuickSpecCard, SpecGroup, formatStorage, sortedSpecGroups, type FullSpecs } from '@/app/components/phone-detail/PhoneSpecs'

type SectionId = 'review' | 'specs' | 'compare'

function VariantPicker({
  variants, selected, onSelect, viewerRegion,
}: {
  variants: PhoneVariant[]
  selected: PhoneVariant | null
  onSelect: (v: PhoneVariant) => void
  viewerRegion: string
}) {
  if (variants.length < 2) return null

  const priced = variants.filter(v => v.price_usd != null)
  const hasRam = variants.some(v => v.ram_gb != null)
  const cheapest = priced.length ? Math.min(...priced.map(v => v.price_usd as number)) : null

  return (
    <div className="pp-seg-track" role="group" aria-label="Choose storage and RAM">
      {variants.map(v => {
        const isSelected = selected?.id === v.id
        const isCheapest = cheapest != null && v.price_usd === cheapest
        const local = viewerRegion && v.region && viewerRegion.toUpperCase() === v.region.toUpperCase() ? formatLocal(v.local) : null

        return (
          <button
            key={v.id}
            type="button"
            className="pp-seg"
            aria-pressed={isSelected}
            onClick={() => onSelect(v)}
          >
            <span className="pp-seg-name">
              {hasRam && v.ram_gb ? `${v.ram_gb}/${formatStorage(v.storage_gb)}` : formatStorage(v.storage_gb) || variantLabel(v)}
            </span>
            <span className="pp-seg-price">{formatUsd(v.price_usd)}</span>
            {local && <span className="pp-seg-local">{local}</span>}
            {isCheapest && <span className="pp-seg-tag">Lowest price</span>}
          </button>
        )
      })}
    </div>
  )
}

interface PhoneDetailClientProps {
  phone: PhoneDetail
  similar: Phone[]
  compareWith: ComparePair[]
  nextSteps: NextStep[]
  fullSpecs: FullSpecs
  extra?: React.ReactNode
}

function PhoneDetailInner({ phone, similar, compareWith, nextSteps, fullSpecs, extra }: PhoneDetailClientProps) {
  const router = useRouter()
  const { toast } = useToast()
  const { region } = useRegion()

  const [copied, setCopied] = useState(false)
  const [comparePhones, setComparePhones] = useState<Phone[]>([])
  const [history, setHistory] = useState<{ date: string; usd: number }[]>([])
  const [historyLoading, setHistoryLoading] = useState(phone.price_history_points >= 2)
  const [offers, setOffers] = useState<PhoneOffer[]>(phone.offers?.offers ?? [])
  const [active, setActive] = useState<SectionId>('review')
  const [storesOpen, setStoresOpen] = useState(false)
  const storesId = useId()
  const scrollRef = useRef<HTMLDivElement>(null)

  const variants = phone.variants ?? []
  const defaultVariant = useMemo(() => {
    const priced = variants.filter(v => v.price_usd != null)
    if (!priced.length) return variants[0] ?? null
    return priced.reduce((a, b) => ((a.price_usd as number) <= (b.price_usd as number) ? a : b))
  }, [variants])
  const [selectedVariant, setSelectedVariant] = useState<PhoneVariant | null>(defaultVariant)

  useEffect(() => {
    if (phone.price_history_points < 2 || isLikelyBot()) return
    const controller = new AbortController()
    api.phones.priceHistory(phone.id, controller.signal)
      .then(res => { if (!controller.signal.aborted) setHistory(res.lowest ?? []) })
      .catch(() => { if (!controller.signal.aborted) setHistory([]) })
      .finally(() => { if (!controller.signal.aborted) setHistoryLoading(false) })
    return () => controller.abort()
  }, [phone.id, phone.price_history_points])

  useEffect(() => {
    if (isLikelyBot()) return
    let cancelled = false
    api.phones.offers(phone.id, region)
      .then(res => { if (!cancelled) setOffers(res.offers) })
      .catch(() => {})
    return () => { cancelled = true }
  }, [phone.id, region])

  useEffect(() => {
    analytics.phoneView({ id: phone.id, brand: phone.brand, display_name: phone.display_name, price_usd: phone.price_usd })
    trackPageView('phone', phone.path, phone.id, region)
  }, [phone.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const groups = useMemo(() => sortedSpecGroups(fullSpecs), [fullSpecs])
  const hasSpecs = groups.length > 0
  const hasCompareSection = compareWith.length > 0 || similar.length > 0

  const compareCards = useMemo(() => {
    if (compareWith.length > 0) return compareWith.slice(0, 3)
    return similar.slice(0, 3).map(p => ({
      path: ROUTES.comparePair(phone.full_slug, p.full_slug),
      phones: [phone, p],
      source: 'rival',
    }))
  }, [phone, similar, compareWith])

  const similarList = useMemo(() => {
    const used = new Set<number>(
      compareCards.flatMap(pair => pair.phones.map(p => p.id)),
    )
    return similar.filter(p => !used.has(p.id)).slice(0, 8)
  }, [similar, compareCards])

  useEffect(() => {
    const ids: SectionId[] = ['review', ...(hasSpecs ? ['specs' as const] : []), ...(hasCompareSection ? ['compare' as const] : [])]
    const els = ids.map(id => document.getElementById(id)).filter((el): el is HTMLElement => !!el)
    if (!els.length || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      entries => {
        const visible = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id as SectionId)
      },
      { rootMargin: '-120px 0px -60% 0px', threshold: 0 },
    )
    els.forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [hasSpecs, hasCompareSection])

  const inCompare = comparePhones.some(p => p.id === phone.id)

  const handleCompareToggle = () => {
    setComparePhones(prev => {
      if (prev.find(p => p.id === phone.id)) {
        toast('Removed from compare', 'info')
        return prev.filter(p => p.id !== phone.id)
      }
      if (prev.length >= MAX_COMPARE) { toast(`Maximum ${MAX_COMPARE} phones`, 'error'); return prev }
      toast('Added to compare', 'success')
      analytics.compareAddPhone(phone, prev.length + 1)
      return [...prev, phone]
    })
  }

  const handleShare = async () => {
    const result = await shareUrl({ title: phone.display_name })
    if (result === 'failed') {
      // Closing the native share sheet also lands here; only warn if nothing could be copied.
      if (!navigator.share) toast('Could not copy link. Copy it from the address bar instead.', 'error')
      return
    }
    if (result === 'copied') {
      setCopied(true)
      toast('Link copied!', 'success')
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const effectivePrice = selectedVariant?.price_usd ?? lowestVariantPrice(variants, phone.price_usd)
  const localPrice =
    selectedVariant && region && selectedVariant.region && region.toUpperCase() === selectedVariant.region.toUpperCase()
      ? formatLocal(selectedVariant.local)
      : !selectedVariant && region && phone.price_region && region.toUpperCase() === phone.price_region.toUpperCase()
        ? formatLocal(phone.price_local)
        : null

  const variantOffers = offers.filter(o => !selectedVariant || o.variant_id === selectedVariant.id)
  const isSearchOffer = (o: PhoneOffer) => !!o.url && !!o.is_placeholder && !!o.is_available
  const realOffers = variantOffers.filter(isRealOffer)
  const primaryOffer = realOffers[0] ?? null
  const searchOffer = !primaryOffer ? variantOffers.find(isSearchOffer) ?? null : null
  // Everything else goes in the dropdown (real offers AND search/placeholder
  // offers), in the exact order the API returned them (regional order).
  const alternateOffers = variantOffers.filter(
    o => o !== primaryOffer && o !== searchOffer && (isRealOffer(o) || isSearchOffer(o)),
  )

  const buyUrl = primaryOffer?.url ?? null
  const hasAlternates = Boolean((buyUrl && primaryOffer) || (!buyUrl && searchOffer)) && alternateOffers.length > 0
  const subLabel = selectedVariant && variants.length > 1 ? variantLabel(selectedVariant) : variants.length > 1 ? 'Starting price' : ''
  const offerRegionMatch = !!region && !!primaryOffer?.region && region.toUpperCase() === primaryOffer.region.toUpperCase()
  const buyPrice = primaryOffer && primaryOffer.usd != null
    ? (offerRegionMatch && primaryOffer.local ? formatLocal(primaryOffer.local) : formatUsd(primaryOffer.usd))
    : null
  const isAmazon = !!buyUrl && buyUrl.includes('amazon.')
  const tier = tierStyle(phone.tier)
  const overall = phone.overall_score

  const shareButton = (
    <button
      type="button"
      onClick={handleShare}
      aria-label={copied ? 'Link copied' : 'Copy link to this phone'}
      className={`pp-pill pp-share is-sm${copied ? ' is-solid' : ''}`}
    >
      {copied ? <Check size={14} strokeWidth={2.5} /> : <Share2 size={14} strokeWidth={1.5} />}
      <span className="pp-share-label">{copied ? 'Copied' : <>Share<span className="pp-hide-sm"> link</span></>}</span>
    </button>
  )

  const quickSpecs = [
    phone.screen_size ? { icon: <Monitor size={20} strokeWidth={1.5} />, value: `${phone.screen_size}"`, label: 'Display' } : null,
    phone.main_camera_mp ? { icon: <Camera size={20} strokeWidth={1.5} />, value: `${phone.main_camera_mp}MP`, label: 'Camera' } : null,
    phone.battery_capacity ? { icon: <Battery size={20} strokeWidth={1.5} />, value: `${phone.battery_capacity.toLocaleString()}`, label: 'mAh' } : null,
    phone.ram_max_gb ? { icon: <Cpu size={20} strokeWidth={1.5} />, value: `${phone.ram_max_gb}GB`, label: 'Max RAM' } : null,
    phone.fast_charging_w ? { icon: <Zap size={20} strokeWidth={1.5} />, value: `${phone.fast_charging_w}W`, label: 'Charging' } : null,
    phone.weight_g ? { icon: <Weight size={20} strokeWidth={1.5} />, value: `${phone.weight_g}g`, label: 'Weight' } : null,
  ].filter(Boolean) as { icon: React.ReactNode; value: string; label: string }[]

  const specSource = { full_specifications: fullSpecs }
  const panelFromSpecs = getPanelType(specSource)
  const panelType = phone.display_type ?? (panelFromSpecs !== '—' ? panelFromSpecs : null)
  const frontFromSpecs = getFrontCamera(specSource)
  const frontCamera = phone.selfie_mp ? `${phone.selfie_mp} MP` : frontFromSpecs !== '—' ? frontFromSpecs : null

  const overviewSections = [
    {
      title: 'Display',
      headline: phone.screen_size ? `${phone.screen_size}" Screen` : 'Display',
      specs: [
        phone.screen_size ? { label: 'Screen Size', value: `${phone.screen_size}"` } : null,
        phone.screen_resolution ? { label: 'Resolution', value: phone.screen_resolution } : null,
        panelType ? { label: 'Type', value: panelType } : null,
        phone.refresh_rate_hz ? { label: 'Refresh Rate', value: `${phone.refresh_rate_hz}Hz` } : null,
      ].filter(Boolean) as { label: string; value: string }[],
    },
    {
      title: 'Camera',
      headline: phone.main_camera_mp ? `${phone.main_camera_mp}MP Main Camera` : 'Camera System',
      specs: [
        phone.main_camera_mp ? { label: 'Main Camera', value: `${phone.main_camera_mp} MP` } : null,
        phone.camera_summary ? { label: 'Setup', value: phone.camera_summary } : null,
        phone.has_ois != null ? { label: 'OIS', value: phone.has_ois ? 'Yes' : 'No' } : null,
        frontCamera ? { label: 'Front Camera', value: frontCamera } : null,
      ].filter(Boolean) as { label: string; value: string }[],
    },
    {
      title: 'Performance',
      headline: phone.chipset || 'Processor',
      specs: [
        phone.chipset ? { label: 'Chipset', value: phone.chipset } : null,
        phone.ram_options?.length ? { label: 'RAM', value: phone.ram_options.map(r => `${r}GB`).join(' / ') } : null,
        phone.storage_options?.length ? { label: 'Storage', value: phone.storage_options.map(formatStorage).join(' / ') } : null,
        phone.antutu_score ? { label: 'AnTuTu Score', value: phone.antutu_score.toLocaleString() } : null,
      ].filter(Boolean) as { label: string; value: string }[],
    },
    {
      title: 'Battery & Charging',
      headline: phone.battery_capacity ? `${phone.battery_capacity.toLocaleString()} mAh` : 'Battery',
      specs: [
        phone.battery_capacity ? { label: 'Capacity', value: `${phone.battery_capacity.toLocaleString()} mAh` } : null,
        phone.fast_charging_w ? { label: 'Fast Charging', value: `${phone.fast_charging_w}W wired` } : null,
        phone.wireless_charging_w ? { label: 'Wireless Charging', value: `${phone.wireless_charging_w}W` } : null,
      ].filter(Boolean) as { label: string; value: string }[],
    },
    {
      title: 'Build & Design',
      headline: phone.weight_g ? `${phone.weight_g}g` : 'Build',
      specs: [
        phone.weight_g ? { label: 'Weight', value: `${phone.weight_g}g` } : null,
        phone.thickness_mm ? { label: 'Thickness', value: `${phone.thickness_mm}mm` } : null,
        phone.build_material ? { label: 'Materials', value: phone.build_material } : null,
        phone.water_resistance ? { label: 'Water Resistance', value: phone.water_resistance } : null,
      ].filter(Boolean) as { label: string; value: string }[],
    },
  ].filter(s => s.specs.length > 0)

  const anchors: { id: SectionId; label: string }[] = [
    { id: 'review', label: 'Review' },
    ...(hasSpecs ? [{ id: 'specs' as const, label: 'Full specs' }] : []),
    ...(hasCompareSection ? [{ id: 'compare' as const, label: 'Compare' }] : []),
  ]

  return (
    <div className="pp-page">
      <Navbar />

      <div className="pp-shell">
        <nav aria-label="Breadcrumb" className="pp-crumb">
          <Link href={ROUTES.home}>Home</Link>
          <span aria-hidden="true">/</span>
          <Link href={phone.brand_path}>{phone.brand}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="pp-crumb-now">{phone.name}</span>
        </nav>

        <div className="pp-hero">
          <PhoneGallery phone={phone} />

          <div className="pp-info">
            <div className="pp-top">
              <p className="pp-eyebrow">
                <span className="pp-brand">
                  {phone.brand}
                </span>
                {tier && (
                  <span className="pp-tier">
                    <i style={{ background: tier.color }} aria-hidden="true" />
                    {tier.label}
                  </span>
                )}
                {phone.release_year && <span>{phone.release_year}</span>}
              </p>
              {shareButton}
            </div>

            <h1 className="pp-h1">{phone.display_name}</h1>

            <div className="pp-buy">
              <div className="pp-buy-head">
                <div style={{ minWidth: 0 }}>
                  <div className="pp-price">{formatUsd(effectivePrice)}</div>
                  {(subLabel || localPrice) && (
                    <div className="pp-sub">
                      {subLabel && <span>{subLabel}</span>}
                      {localPrice && <span>{localPrice}</span>}
                    </div>
                  )}
                </div>

                {overall != null && (
                  <div
                    className="pp-score"
                    title="Average of camera, performance, battery, display, build and value, rated within the phone's tier."
                  >
                    <div className="pp-score-num"><b>{overall.toFixed(1)}</b><small>/10</small></div>
                    <div className="pp-score-label">Smart Score</div>
                    <span className="pp-score-bar" style={{ background: valueScoreColor(overall) }} aria-hidden="true" />
                    {tier && (
                      <div className="pp-score-tier">within {tier.label}</div>
                    )}
                  </div>
                )}
              </div>

              <VariantPicker variants={variants} selected={selectedVariant} onSelect={setSelectedVariant} viewerRegion={region} />

              <div className="pp-actions">
                {buyUrl && primaryOffer && (
                  <a
                    href={buyUrl}
                    onClick={() => analytics.affiliateClick({
                      phone_id: phone.id, phone_name: phone.display_name,
                      retailer: primaryOffer.retailer_name, price: primaryOffer.usd ?? undefined, location: 'detail_primary',
                    })}
                    target="_blank"
                    rel={isAmazon ? 'noopener noreferrer sponsored' : 'noopener noreferrer'}
                    className="pp-buy-btn"
                  >
                    {isAmazon ? <ShoppingCart size={18} strokeWidth={2} /> : <ExternalLink size={18} strokeWidth={2} />}
                    <span>Buy on {primaryOffer.retailer_name}</span>
                    {buyPrice && <span className="pp-buy-price">{buyPrice}</span>}
                  </a>
                )}

                {!buyUrl && searchOffer && (
                  <a
                    href={searchOffer.url ?? '#'}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="pp-buy-btn is-search"
                  >
                    <ExternalLink size={18} strokeWidth={2} />
                    Find on {searchOffer.retailer_name}
                  </a>
                )}

                {buyUrl && (
                  <p className="pp-buy-meta">
                    <span>
                      {isAmazon
                        ? 'Affiliate link. We may earn a commission at no extra cost to you.'
                        : 'Price shown by a third-party retailer and may change.'}
                    </span>
                  </p>
                )}

                <div className="pp-secondary">
                  <button
                    type="button"
                    onClick={handleCompareToggle}
                    aria-pressed={inCompare}
                    className={`pp-pill${inCompare ? ' is-solid' : ''}`}
                  >
                    {inCompare ? <Check size={16} strokeWidth={2.5} /> : <Scale size={16} strokeWidth={2} />}
                    {inCompare ? 'In compare' : 'Add to compare'}
                  </button>

                  {hasAlternates && (
                    <AlternateOffersToggle
                      count={alternateOffers.length}
                      open={storesOpen}
                      onToggle={() => setStoresOpen(o => !o)}
                      panelId={storesId}
                    />
                  )}
                </div>

                {hasAlternates && (
                  <AlternateOffersPanel
                    offers={alternateOffers}
                    phone={{ id: phone.id, display_name: phone.display_name }}
                    open={storesOpen}
                    panelId={storesId}
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        {quickSpecs.length > 0 && (
          <div className="pp-quick">
            {quickSpecs.map((spec, i) => <QuickSpecCard key={i} {...spec} />)}
          </div>
        )}

        <nav className="pp-nav" aria-label="Page sections" style={{ zIndex: z.sticky }}>
          {anchors.map(a => (
            <a
              key={a.id}
              href={`#${a.id}`}
              aria-current={active === a.id ? 'true' : undefined}
              className={`pp-tab${active === a.id ? ' is-on' : ''}`}
            >
              {a.label}
            </a>
          ))}
        </nav>

        <section id="review" className="pp-sec is-first">
          <ReviewSection phone={phone} analysis={phone.analysis ?? null} fallbackSections={overviewSections} />
        </section>

        <PhoneFit phone={phone} />

        <AdSlot id="phone-2" />

        {hasSpecs && (
          <section id="specs" className="pp-sec">
            <h2 className="pp-h2">{phone.display_name} full specifications</h2>
            <div className="pp-specs">
              {groups.map(([name, specs]) => <SpecGroup key={name} title={name} specs={specs} />)}
            </div>
          </section>
        )}

        {hasCompareSection && (
          <section id="compare" className="pp-sec">
            <div className="pp-h2-row">
              <h2 className="pp-h2">Compare the {phone.name} with</h2>
              <p className="pp-note">Side-by-side specs and scores against phones in the same price range.</p>
            </div>
            <div className="pp-cw-list">
              {compareCards.map(pair => <CompareWithCard key={pair.path} pair={pair} selfId={phone.id} />)}
            </div>
          </section>
        )}

        <PriceHistoryChart points={history} loading={historyLoading} />

        <AdSlot id="phone-1" />

        {similarList.length > 0 && (
          <section className="pp-sec">
            <div className="pp-h2-row">
              <h2 className="pp-h2">Similar phones</h2>
              <p className="pp-note">Price, size and performance</p>
            </div>
            <div className="pp-sim-wrap">
              <div ref={scrollRef} className="pp-sim-row scrollbar-none">
                {similarList.map(p => <SimilarCard key={p.id} phone={p} />)}
              </div>
              <div className="pp-sim-fade" aria-hidden="true" />
            </div>
          </section>
        )}

        {nextSteps.length > 0 && (
          <section aria-label="Next steps" className="pp-sec">
            <h2 className="pp-h2 is-sm">Where to next</h2>
            <div className="pp-steps">
              {cleanNextSteps(nextSteps).map(step => (
                <Link
                  key={step.slot + step.href}
                  href={step.href}
                  onClick={() => trackNextStep(step.slot, step.href, 'phone', phone.id)}
                  className="pp-pill"
                >
                  {step.label}
                  <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
                </Link>
              ))}
            </div>
          </section>
        )}
        {extra}
      </div>

      <Footer />

      <CompareBar
        phones={comparePhones}
        onRemove={id => setComparePhones(prev => prev.filter(p => p.id !== id))}
        onClear={() => setComparePhones([])}
      />

      <style>{PP_CSS}</style>
    </div>
  )
}

const PP_CSS = `
  html { scroll-behavior: smooth; }
  @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }

  .pp-page { min-height: 100vh; background: var(--bg); color: var(--text-1); overflow-x: clip; max-width: 100%; }
  .pp-shell { max-width: var(--max-w); margin: 0 auto; padding: 20px var(--page-px) 96px; min-width: 0; }
  .pp-crumb { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; font-size: 14px; font-weight: 500; }
  .pp-crumb a { text-decoration: underline; text-decoration-thickness: 1.5px; text-underline-offset: 4px; }
  .pp-crumb a:hover { text-decoration-thickness: 3px; }
  .pp-crumb-now { color: var(--text-2); }

  /* Buttons */
  .pp-pill { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 48px; padding: 0 24px; border: 2px solid var(--text-1); border-radius: var(--r-full); background: transparent; color: var(--text-1); font-size: 15px; font-weight: 600; cursor: pointer; transition: background 160ms cubic-bezier(.22,1,.36,1), color 160ms cubic-bezier(.22,1,.36,1); }
  .pp-pill:hover { background: var(--text-1); color: #fff; }
  .pp-pill:active { transform: scale(.98); }
  .pp-pill.is-solid { background: var(--text-1); color: #fff; }
  .pp-pill.is-solid:hover { background: #2C2C2C; border-color: #2C2C2C; }
  .pp-pill.is-sm { min-height: 40px; padding: 0 16px; font-size: 14px; }
  .pp-pill:focus-visible, .pp-buy-btn:focus-visible, .pp-tab:focus-visible, .pp-seg:focus-visible, .pp-cw:focus-visible, .pp-sim:focus-visible, .pp-crumb a:focus-visible { outline: 3px solid var(--text-1); outline-offset: 3px; }

  /* Hero */
  .pp-hero { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 56px; margin-top: 20px; align-items: start; }
  .pp-hero > * { min-width: 0; }
  .pp-info { display: flex; flex-direction: column; min-width: 0; }
  .pp-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 18px; }
  .pp-share { flex-shrink: 0; margin-left: auto; }
  .pp-eyebrow { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 14px; margin: 0; font-size: 13px; font-weight: 700; letter-spacing: .4px; text-transform: uppercase; color: var(--text-2); }
  .pp-brand { display: inline-flex; align-items: center; gap: 10px; }
  .pp-tier { display: inline-flex; align-items: center; gap: 7px; }
  .pp-tier i { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
  .pp-h1 { margin: 0 0 24px; text-wrap: balance; overflow-wrap: anywhere; font-family: var(--font-serif); font-weight: 800; font-size: clamp(34px, 4.2vw, 64px); line-height: 0.96; letter-spacing: -0.045em; }

  .pp-buy { display: flex; flex-direction: column; gap: 22px; min-width: 0; margin-top: auto; padding-top: 24px; border-top: 3px solid var(--text-1); }
  .pp-buy-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; }
  .pp-price { font-family: var(--font-serif); font-weight: 700; font-size: clamp(40px, 4.6vw, 60px); line-height: 1; letter-spacing: -0.035em; font-variant-numeric: tabular-nums; }
  .pp-sub { display: flex; flex-wrap: wrap; gap: 2px 12px; margin-top: 10px; font-size: 14px; color: var(--text-2); }
  .pp-score { flex-shrink: 0; text-align: right; }
  .pp-score-num { display: inline-flex; align-items: baseline; gap: 2px; font-family: var(--font-serif); font-variant-numeric: tabular-nums; }
  .pp-score-num b { font-weight: 700; font-size: 40px; line-height: 1; letter-spacing: -0.035em; }
  .pp-score-num small { font-size: 16px; color: var(--text-2); }
  .pp-score-label { margin-top: 6px; font-size: 12px; font-weight: 700; letter-spacing: .4px; text-transform: uppercase; color: var(--text-2); }
  .pp-score-bar { display: block; height: 4px; margin-top: 8px; border-radius: 2px; }
  .pp-score-tier { margin-top: 6px; font-size: 13px; font-weight: 600; }

  .pp-seg-track { display: grid; grid-template-columns: repeat(auto-fit, minmax(112px, 1fr)); gap: 8px; }
  .pp-seg { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; min-width: 0; padding: 12px 14px; text-align: left; background: transparent; color: var(--text-1); border: 2px solid rgba(18, 18, 18, .35); border-radius: 16px; cursor: pointer; transition: background 160ms cubic-bezier(.22,1,.36,1), border-color 160ms cubic-bezier(.22,1,.36,1), color 160ms cubic-bezier(.22,1,.36,1); }
  .pp-seg:hover { border-color: var(--text-1); }
  .pp-seg[aria-pressed="true"] { background: var(--text-1); border-color: var(--text-1); color: #fff; }
  .pp-seg-name { font-size: 13px; font-weight: 600; color: var(--text-2); }
  .pp-seg-price { font-family: var(--font-serif); font-weight: 700; font-size: 19px; line-height: 1.1; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
  .pp-seg-local { font-size: 12px; color: var(--text-2); }
  .pp-seg-tag { font-size: 12px; font-weight: 700; }
  .pp-seg[aria-pressed="true"] .pp-seg-name, .pp-seg[aria-pressed="true"] .pp-seg-local { color: rgba(255, 255, 255, .72); }

  .pp-actions { display: flex; flex-direction: column; gap: 12px; }
  .pp-buy-btn { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; min-height: 56px; padding: 0 24px; background: var(--text-1); color: #fff; border: 2px solid var(--text-1); border-radius: var(--r-full); font-size: 16px; font-weight: 700; white-space: nowrap; transition: background 160ms cubic-bezier(.22,1,.36,1), color 160ms cubic-bezier(.22,1,.36,1); }
  .pp-buy-btn:hover { background: #2C2C2C; border-color: #2C2C2C; }
  .pp-buy-btn:active { transform: scale(.99); }
  .pp-buy-btn.is-search { background: transparent; color: var(--text-1); }
  .pp-buy-btn.is-search:hover { background: var(--text-1); border-color: var(--text-1); color: #fff; }
  .pp-buy-price { padding-left: 12px; border-left: 1px solid rgba(255, 255, 255, .32); font-variant-numeric: tabular-nums; }
  .pp-buy-meta { display: flex; flex-direction: column; gap: 1px; margin: 0; font-size: 13px; line-height: 1.5; color: var(--text-2); text-align: center; }
  .pp-secondary { display: grid; grid-template-columns: repeat(auto-fit, minmax(0, 1fr)); gap: 8px; }
  .pp-secondary .pp-pill { min-width: 0; padding: 0 14px; font-size: 14px; white-space: nowrap; }

  /* Quick specs ledger */
  .pp-quick { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 0 24px; margin-top: 32px; border-top: 3px solid var(--text-1); border-bottom: 1px solid var(--border-hover); }
  .pp-qs { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; min-width: 0; padding: 16px 0 18px; }
  .pp-qs-icon { display: flex; margin-bottom: 4px; color: var(--text-2); }
  .pp-qs b { font-family: var(--font-serif); font-weight: 700; font-size: 24px; line-height: 1.05; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
  .pp-qs small { font-size: 12px; font-weight: 700; letter-spacing: .4px; text-transform: uppercase; color: var(--text-2); }

  /* Section nav */
  .pp-nav { position: sticky; top: var(--nav-h); display: flex; gap: 8px; margin: 28px calc(-1 * var(--page-px)) 0; padding: 12px var(--page-px); overflow-x: auto; background: var(--bg); border-bottom: 1px solid var(--border-hover); scrollbar-width: none; }
  .pp-nav::-webkit-scrollbar { display: none; }
  .pp-tab { flex: 0 0 auto; display: inline-flex; align-items: center; min-height: 40px; padding: 0 18px; border: 2px solid var(--text-1); border-radius: var(--r-full); font-size: 14px; font-weight: 600; white-space: nowrap; color: var(--text-1); transition: background 160ms cubic-bezier(.22,1,.36,1), color 160ms cubic-bezier(.22,1,.36,1); }
  .pp-tab:hover, .pp-tab.is-on { background: var(--text-1); color: #fff; }

  /* Sections */
  .pp-sec { margin-top: 80px; min-width: 0; scroll-margin-top: calc(var(--nav-h) + 72px); }
  .pp-sec.is-first { margin-top: 40px; }
  .pp-h2 { margin: 0 0 28px; text-wrap: balance; font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: clamp(28px, 3.4vw, 44px); line-height: 1; letter-spacing: -0.035em; }
  .pp-h2.is-sm { font-size: clamp(24px, 2.4vw, 30px); margin-bottom: 20px; }
  .pp-h2-row { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: 8px 24px; margin-bottom: 28px; }
  .pp-h2-row .pp-h2 { margin: 0; }
  .pp-note { margin: 0; font-size: 15px; color: var(--text-2); }
  .pp-label { margin: 0 0 6px; font-size: 13px; font-weight: 700; letter-spacing: .4px; text-transform: uppercase; color: var(--text-2); }
  .pp-tag { display: inline-flex; align-items: center; padding: 2px 10px; border: 1.5px solid var(--text-1); border-radius: var(--r-full); font-size: 11px; font-weight: 700; letter-spacing: .4px; text-transform: uppercase; font-family: var(--font-sans); }
  .pp-tier-tag { padding: 4px 14px; border: 1.5px solid var(--text-1); border-radius: var(--r-full); font-size: 13px; font-weight: 700; }

  /* Review */
  .pp-review-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 32px 64px; align-items: start; padding-top: 28px; border-top: 3px solid var(--text-1); }
  .pp-lede { margin: 0; max-width: 68ch; font-size: 17px; line-height: 1.7; text-wrap: pretty; }
  .pp-review-grid > .pp-lede { max-width: none; font-size: clamp(17px, 1.5vw, 20px); }
  .pp-qa { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr)); column-gap: 64px; border-top: 3px solid var(--text-1); }
  .pp-qa > div { padding: 20px 0; border-bottom: 1px solid var(--border-hover); }
  .pp-qa h3 { margin: 0 0 8px; font-size: 17px; font-weight: 700; line-height: 1.35; }
  .pp-qa p { margin: 0; font-size: 16px; line-height: 1.65; color: var(--text-2); text-wrap: pretty; }
  .pp-quality-note { margin: 0 0 8px; font-size: 15px; line-height: 1.5; color: var(--text-2); }
  .pp-q { display: grid; grid-template-columns: 20px 96px minmax(0, 1fr) 40px; align-items: center; gap: 12px; padding: 11px 0; border-bottom: 1px solid var(--border-hover); }
  .pp-q-ico { display: flex; }
  .pp-q-label { font-size: 14px; font-weight: 500; color: var(--text-2); }
  .pp-q-track { height: 8px; border-radius: 4px; background: var(--border); overflow: hidden; }
  .pp-q-fill { height: 100%; border-radius: 4px; }
  .pp-q-num { font-family: var(--font-serif); font-weight: 700; font-size: 17px; text-align: right; font-variant-numeric: tabular-nums; }
  .pp-two { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 380px), 1fr)); gap: 40px 64px; margin-top: 48px; }
  .pp-list { min-width: 0; }
  .pp-list-title { display: flex; align-items: center; gap: 10px; margin: 0; padding-bottom: 10px; border-bottom: 2px solid var(--text-1); font-size: 13px; font-weight: 700; letter-spacing: .4px; text-transform: uppercase; color: var(--text-2); }
  .pp-list-title i, .pp-li i { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
  .pp-li { display: flex; gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--border-hover); font-size: 16px; line-height: 1.55; text-wrap: pretty; }
  .pp-li i { margin-top: 7px; }

  /* Overview fallback */
  .pp-ov-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 56px; border-top: 3px solid var(--text-1); }
  .pp-ov { min-width: 0; padding: 24px 0 28px; border-bottom: 1px solid var(--border-hover); }
  .pp-ov-label { font-size: 13px; font-weight: 700; letter-spacing: .4px; text-transform: uppercase; color: var(--text-2); }
  .pp-ov-head { margin: 4px 0 14px; font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: 26px; line-height: 1.05; letter-spacing: -0.03em; }
  .pp-kv { display: grid; grid-template-columns: minmax(96px, 38%) minmax(0, 1fr); gap: 16px; padding: 10px 0; border-top: 1px solid var(--border); font-size: 14px; }
  .pp-kv span { color: var(--text-2); }
  .pp-kv b { font-weight: 600; font-size: 15px; overflow-wrap: anywhere; }

  /* Full specs */
  .pp-specs { column-count: 2; column-gap: 64px; }
  .pp-sg { break-inside: avoid; margin: 0 0 40px; }
  .pp-sg-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding-bottom: 10px; border-bottom: 2px solid var(--text-1); }
  .pp-sg-head h3 { margin: 0; font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: 22px; letter-spacing: -0.03em; }
  .pp-sg-head span { font-size: 13px; color: var(--text-2); }
  .pp-sr { display: grid; grid-template-columns: minmax(96px, 38%) minmax(0, 1fr); gap: 16px; padding: 12px 0; border-bottom: 1px solid var(--border-hover); }
  .pp-sr-k { font-size: 14px; font-weight: 500; line-height: 1.45; color: var(--text-2); }
  .pp-sr-v { font-size: 15px; line-height: 1.45; overflow-wrap: anywhere; }
  .pp-sr-v > div + div { margin-top: 3px; }

  /* Compare with */
  .pp-cw-list { border-top: 3px solid var(--text-1); }
  .pp-cw { display: grid; grid-template-columns: 56px minmax(0, 1fr) auto; align-items: center; gap: 16px; padding: 16px 0; border-bottom: 1px solid var(--border-hover); color: var(--text-1); }
  .pp-cw-img { width: 56px; height: 56px; display: flex; align-items: center; justify-content: center; border-radius: 16px; background: var(--surface); color: var(--text-3); overflow: hidden; transition: background 160ms cubic-bezier(.22,1,.36,1); }
  .pp-cw-img img { width: 78%; height: 78%; object-fit: contain; }
  .pp-cw:hover .pp-cw-img { background: var(--surface-2); }
  .pp-cw-text { min-width: 0; display: flex; flex-direction: column; gap: 4px; }
  .pp-cw-name { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 10px; font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: 20px; line-height: 1.1; letter-spacing: -0.025em; }
  .pp-cw:hover .pp-cw-name { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
  .pp-cw-meta { font-size: 14px; color: var(--text-2); font-variant-numeric: tabular-nums; }
  .pp-cw-go { padding: 4px 14px; border: 1.5px solid var(--text-1); border-radius: var(--r-full); font-size: 13px; font-weight: 600; transition: background 160ms cubic-bezier(.22,1,.36,1), color 160ms cubic-bezier(.22,1,.36,1); }
  .pp-cw:hover .pp-cw-go { background: var(--text-1); color: #fff; }

  /* Price history */
  .pp-chart { width: 100%; height: 280px; padding-top: 24px; border-top: 3px solid var(--text-1); box-sizing: content-box; }
  .pp-delta { font-weight: 600; }

  /* Similar */
  .pp-sim-wrap { position: relative; }
  .pp-sim-row { display: flex; gap: 20px; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 4px; border-top: 3px solid var(--text-1); padding-top: 24px; }
  .pp-sim { flex: 0 0 184px; scroll-snap-align: start; display: flex; flex-direction: column; gap: 4px; min-width: 0; color: var(--text-1); }
  .pp-sim-img { height: 132px; display: flex; align-items: center; justify-content: center; padding: 10px; margin-bottom: 8px; border-radius: 16px; background: var(--surface); color: var(--text-3); overflow: hidden; transition: background 160ms cubic-bezier(.22,1,.36,1); }
  .pp-sim-img img { width: auto; max-width: 100%; height: 100%; object-fit: contain; }
  .pp-sim:hover .pp-sim-img { background: var(--surface-2); }
  .pp-sim-brand { font-size: 12px; font-weight: 600; color: var(--text-2); }
  .pp-sim-name { font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: 18px; line-height: 1.1; letter-spacing: -0.03em; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .pp-sim:hover .pp-sim-name { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
  .pp-sim-price { margin-top: 4px; font-family: var(--font-serif); font-weight: 700; font-size: 20px; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
  .pp-sim-sub { font-size: 13px; color: var(--text-2); }
  .pp-sim-fade { position: absolute; right: 0; top: 3px; bottom: 0; width: 56px; background: linear-gradient(-90deg, var(--bg) 0%, transparent 100%); pointer-events: none; }

  .pp-steps { display: flex; flex-wrap: wrap; gap: 12px; }

  @media (max-width: 1023px) {
    .pp-hero { display: flex; flex-direction: column; gap: 0; margin-top: 20px; }
    .pp-hero > :first-child { max-width: 520px; width: 100%; margin: 0 auto 28px; }
    .pp-info { display: contents; }
    .pp-h1 { order: -3; margin-bottom: 12px; }
    .pp-top { order: -2; margin-bottom: 16px; }
    .pp-buy { margin-top: 0; }
    .pp-quick { grid-template-columns: repeat(3, minmax(0, 1fr)); border-bottom: 0; margin-top: 28px; }
    .pp-qs { border-bottom: 1px solid var(--border-hover); }
    .pp-review-grid { grid-template-columns: minmax(0, 1fr); gap: 32px; }
    .pp-ov-grid { grid-template-columns: minmax(0, 1fr); }
    .pp-specs { column-count: 1; }
    .pp-two { grid-template-columns: minmax(0, 1fr); gap: 40px; }
  }
  @media (max-width: 640px) {
    .pp-shell { padding-bottom: 72px; }
    .pp-hide-sm { display: none; }
    .pp-top { flex-wrap: nowrap; align-items: center; gap: 12px; }
    .pp-eyebrow { flex: 1 1 auto; min-width: 0; }
    .pp-share { width: 40px; min-height: 40px; padding: 0; border-radius: 50%; }
    .pp-share-label { display: none; }
    .pp-share svg { width: 18px; height: 18px; flex-shrink: 0; }
    .pp-sec { margin-top: 64px; }
    .pp-sec.is-first { margin-top: 28px; }
    .pp-quick { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .pp-qs { padding: 16px 0 18px; }
    .pp-qs b { font-size: 22px; }
    .pp-score-num b { font-size: 34px; }
    .pp-secondary { grid-template-columns: minmax(0, 1fr); }
    .pp-q { grid-template-columns: 20px 84px minmax(0, 1fr) 36px; gap: 10px; }
    .pp-cw { grid-template-columns: 48px minmax(0, 1fr); gap: 12px; }
    .pp-cw-img { width: 48px; height: 48px; border-radius: 14px; }
    .pp-cw-go { display: none; }
    .pp-cw-name { font-size: 18px; }
    .pp-sr, .pp-kv { grid-template-columns: minmax(88px, 36%) minmax(0, 1fr); gap: 12px; }
    .pp-chart { height: 220px; }
    .pp-sim { flex-basis: 156px; }
    .pp-sim-img { height: 112px; }
    .pp-steps .pp-pill { flex: 1 1 auto; }
  }
  @media (prefers-reduced-motion: reduce) {
    .pp-pill, .pp-buy-btn, .pp-tab, .pp-seg, .pp-cw-img, .pp-cw-go, .pp-sim-img { transition: none; }
  }
`

export default function PhoneDetailClient(props: PhoneDetailClientProps) {
  return (
    <Suspense fallback={null}>
      <PhoneDetailInner {...props} />
    </Suspense>
  )
}