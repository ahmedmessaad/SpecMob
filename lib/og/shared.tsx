// lib/og/shared.tsx
// Shared pieces for the dynamic Open Graph cards (phone page + compare page).
// Everything here is Satori-safe: flex-only layout, inline styles, no CSS vars.
// Look = the live site: warm paper background, bold Bricolage headings,
// Instrument Sans labels, black + outlined pills, white rounded image cards.
// The ONLY Instrument Serif Italic text is the "Specmob." wordmark.
import { SITE_URL } from '@/lib/config'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export const OG_SIZE = { width: 1200, height: 630 } as const

export const COLORS = {
  bg: '#F5F5F2',
  surface: '#FFFFFF',
  ink: '#121212',
  inkSoft: '#4F4F55',
  inkMuted: '#6F6F76',
  line: '#E3E3DD',
  red: '#E13847',
}

export const TIER_COLORS: Record<string, string> = {
  ultra_flagship: '#A97A2F',
  flagship: '#3457C7',
  upper_mid_range: '#1F7A56',
  mid_range: '#6D6A61',
  budget: '#948F82',
}

export const TIER_LABELS: Record<string, string> = {
  ultra_flagship: 'Ultra flagship',
  flagship: 'Flagship',
  upper_mid_range: 'Upper mid-range',
  mid_range: 'Mid-range',
  budget: 'Budget',
}

export const DISPLAY = 'Bricolage Grotesque' // headings + figures (bold)
export const TEXT = 'Instrument Sans' // small labels (bold)
export const WORDMARK_FONT = 'Instrument Serif' // wordmark only

/** Average glyph width (em) of Bricolage Bold, for fitting single lines. */
export const DISPLAY_CHAR = 0.5

export function toPositive(v: number | string | null | undefined): number | null {
  const n = v == null ? NaN : Number(v)
  return Number.isFinite(n) && n > 0 ? n : null
}

/* ------------------------------------------------------------------ *
 * Fonts (files live in lib/og/fonts)
 * ------------------------------------------------------------------ */

export async function loadOgFonts() {
  // Read from disk. These cards are rendered at build time, when the repo is checked out,
  // and fetching the font by URL fails in that render.
  const [bricolage, instrumentSans, instrumentSerif] = await Promise.all([
    readOgFont('BricolageGrotesque-Bold.ttf'),
    readOgFont('InstrumentSans-Bold.ttf'),
    readOgFont('InstrumentSerif-Italic.ttf'),
  ])

  return [
    { name: DISPLAY, data: bricolage, style: 'normal' as const, weight: 700 as const },
    { name: TEXT, data: instrumentSans, style: 'normal' as const, weight: 700 as const },
    { name: WORDMARK_FONT, data: instrumentSerif, style: 'italic' as const, weight: 400 as const },
  ]
}

async function readOgFont(name: string): Promise<ArrayBuffer> {
  const buf = await readFile(join(process.cwd(), 'lib/og/fonts', name))
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer
}

/* ------------------------------------------------------------------ *
 * Specmob wordmark (italic Instrument Serif, red full stop)
 * ------------------------------------------------------------------ */

export function Wordmark({ size = 52 }: { size?: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline' }}>
      <div
        style={{
          display: 'flex',
          fontFamily: WORDMARK_FONT,
          fontStyle: 'italic',
          fontSize: size,
          color: COLORS.ink,
        }}
      >
        Specmob
      </div>
      <div
        style={{
          display: 'flex',
          fontFamily: WORDMARK_FONT,
          fontStyle: 'italic',
          fontSize: size,
          color: COLORS.red,
          marginLeft: 2,
        }}
      >
        .
      </div>
    </div>
  )
}

/** Top bar like the site nav: wordmark on paper with a black rule under it. */
export function TopBar({ height = 88 }: { height?: number }) {
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: OG_SIZE.width,
        height,
        display: 'flex',
        alignItems: 'center',
        paddingLeft: 56,
        borderBottom: `3px solid ${COLORS.ink}`,
      }}
    >
      <Wordmark size={54} />
    </div>
  )
}

/** Black filled pill (the site's "Buy now" / "Pick a phone" look). */
export function BlackPill({
  children,
  size = 30,
  padX = 26,
  padY = 10,
}: {
  children: React.ReactNode
  size?: number
  padX?: number
  padY?: number
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: `${padY}px ${padX}px`,
        borderRadius: 999,
        background: COLORS.ink,
        color: '#FFFFFF',
        fontFamily: DISPLAY,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1,
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </div>
  )
}

/** Outlined pill (the site's "View specs" look). */
export function OutlinePill({
  children,
  size = 30,
  padX = 26,
  padY = 10,
}: {
  children: React.ReactNode
  size?: number
  padX?: number
  padY?: number
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: `${padY}px ${padX}px`,
        borderRadius: 999,
        border: `3px solid ${COLORS.ink}`,
        color: COLORS.ink,
        fontFamily: DISPLAY,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1,
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </div>
  )
}

export function stripBrand(name: string, brand: string): string {
  const n = (name || '').trim()
  const b = (brand || '').trim()
  if (b && n.toLowerCase().startsWith(b.toLowerCase() + ' ')) return n.slice(b.length).trim()
  return n
}

/* ------------------------------------------------------------------ *
 * Image helpers
 * ------------------------------------------------------------------ */

export type FetchedImage = { uri: string; width: number; height: number }

const IMAGE_FETCH_TIMEOUT_MS = 8_000

// Read from disk, not from the live site. A build that fetches its own site fails whenever the
// site is down, and a failed fallback fails the whole build.
export async function homepageOgFallback() {
  const bytes = await readFile(join(process.cwd(), 'public/og-image.png'))
  return new Response(new Uint8Array(bytes), { headers: { 'content-type': 'image/png' } })
}

function uint8ArrayToBase64(bytes: Uint8Array): string {
  let binary = ''
  const CHUNK = 0x8000
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, Math.min(i + CHUNK, bytes.length)))
  }
  return btoa(binary)
}

/** Supabase public Storage URL -> resized render URL (Edge never pulls the original). */
function resizedUrl(url: string | null | undefined, px: number): string | null {
  if (!url) return null
  try {
    const parsed = new URL(url)
    const isSupabase =
      parsed.hostname.endsWith('.supabase.co') &&
      parsed.pathname.includes('/storage/v1/object/public/')
    if (!isSupabase) return url

    parsed.pathname = parsed.pathname.replace(
      '/storage/v1/object/public/',
      '/storage/v1/render/image/public/'
    )
    parsed.searchParams.set('width', String(px))
    parsed.searchParams.set('height', String(px))
    parsed.searchParams.set('resize', 'contain')
    parsed.searchParams.set('quality', '85')
    return parsed.toString()
  } catch {
    return url
  }
}

/** Reads width/height from PNG, JPEG or WebP bytes. Null if unknown. */
function getImageDimensions(b: Uint8Array): { width: number; height: number } | null {
  try {
    if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) {
      const width = (b[16] << 24) | (b[17] << 16) | (b[18] << 8) | b[19]
      const height = (b[20] << 24) | (b[21] << 16) | (b[22] << 8) | b[23]
      return width > 0 && height > 0 ? { width, height } : null
    }

    if (b[0] === 0xff && b[1] === 0xd8) {
      let i = 2
      while (i + 9 < b.length) {
        if (b[i] !== 0xff) { i++; continue }
        const marker = b[i + 1]
        if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
          const height = (b[i + 5] << 8) | b[i + 6]
          const width = (b[i + 7] << 8) | b[i + 8]
          return width > 0 && height > 0 ? { width, height } : null
        }
        i += 2 + ((b[i + 2] << 8) | b[i + 3])
      }
      return null
    }

    if (
      b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 &&
      b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50
    ) {
      const kind = String.fromCharCode(b[12], b[13], b[14], b[15])
      if (kind === 'VP8 ') {
        return { width: (b[26] | (b[27] << 8)) & 0x3fff, height: (b[28] | (b[29] << 8)) & 0x3fff }
      }
      if (kind === 'VP8L') {
        return {
          width: 1 + (((b[22] & 0x3f) << 8) | b[21]),
          height: 1 + (((b[24] & 0x0f) << 10) | (b[23] << 2) | ((b[22] & 0xc0) >> 6)),
        }
      }
      if (kind === 'VP8X') {
        return {
          width: 1 + (b[24] | (b[25] << 8) | (b[26] << 16)),
          height: 1 + (b[27] | (b[28] << 8) | (b[29] << 16)),
        }
      }
    }
  } catch {
    // fall through
  }
  return null
}

/** Fetch a phone image (resized) as a data URI with its real dimensions. */
export async function fetchImageDataUri(
  url: string | null | undefined,
  px: number
): Promise<FetchedImage | null> {
  const target = resizedUrl(url, px)
  if (!target) return null

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), IMAGE_FETCH_TIMEOUT_MS)

  try {
    // force-cache keeps the card static at build. no-store makes Next treat it as dynamic.
    const res = await fetch(target, { signal: controller.signal, cache: 'force-cache' })
    if (!res.ok) return null

    const type = res.headers.get('content-type') || 'image/jpeg'
    if (!type.startsWith('image/')) return null

    const buffer = await res.arrayBuffer()
    if (buffer.byteLength === 0) return null

    const bytes = new Uint8Array(buffer)
    const dims = getImageDimensions(bytes)

    return {
      uri: `data:${type};base64,${uint8ArrayToBase64(bytes)}`,
      width: dims?.width ?? 1,
      height: dims?.height ?? 1,
    }
  } catch (error) {
    console.error('OG image: failed to fetch phone image:', target, error)
    return null
  } finally {
    clearTimeout(timeoutId)
  }
}

/** Scale an image to fit a box (never cropped), returns its placement. */
export function fitImage(img: FetchedImage | null, boxW: number, boxH: number) {
  if (!img) return null
  const scale = Math.min(boxW / img.width, boxH / img.height)
  const w = Math.round(img.width * scale)
  const h = Math.round(img.height * scale)
  return { w, h, left: Math.round((boxW - w) / 2), top: Math.round((boxH - h) / 2) }
}
