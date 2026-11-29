'use client'

import { useEffect, useState } from 'react'
import { getBrandInfo } from '@/lib/brandData'

type Mode = 'mono' | 'gray'

// Result per logo URL, so a logo is only analysed once per page load.
const modeCache = new Map<string, Mode>()

/**
 * Transparent logos can be flattened to pure black. Logos with a solid background (Realme's yellow
 * box, JPGs) would turn into a black block, so those get a soft grayscale instead.
 * We tell them apart by checking whether the corners of the image are transparent.
 * If the check can't run (CORS, decode error) we stay on grayscale, which is always safe.
 */
function detectMode(src: string): Promise<Mode> {
  return new Promise(resolve => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        const w = 48
        const h = 48
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d', { willReadFrequently: true })
        if (!ctx) return resolve('gray')
        ctx.drawImage(img, 0, 0, w, h)
        const corners = [[0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1]]
        const transparent = corners.every(([x, y]) => ctx.getImageData(x, y, 1, 1).data[3] < 40)
        resolve(transparent ? 'mono' : 'gray')
      } catch {
        resolve('gray')
      }
    }
    img.onerror = () => resolve('gray')
    img.src = src
  })
}

/**
 * Brand logo that sits black/gray and returns to its own colors on hover.
 * Add `brand-host` to any parent (a link, a row) to bring the color back when that parent is hovered.
 * Renders nothing if the brand has no logo or the image fails (the brand name is already shown beside it).
 */
export default function BrandMark({ slug, name, size = 16 }: { slug: string; name: string; size?: number }) {
  const logo = getBrandInfo(slug)?.logo ?? getBrandInfo(name)?.logo
  const [failed, setFailed] = useState(false)
  const [mode, setMode] = useState<Mode>(() => (logo ? modeCache.get(logo) ?? 'gray' : 'gray'))

  useEffect(() => {
    if (!logo) return
    const cached = modeCache.get(logo)
    if (cached) { setMode(cached); return }
    // JPGs never have transparency.
    if (/\.jpe?g($|\?)/i.test(logo)) { modeCache.set(logo, 'gray'); return }
    let alive = true
    detectMode(logo).then(m => {
      modeCache.set(logo, m)
      if (alive) setMode(m)
    })
    return () => { alive = false }
  }, [logo])

  if (!logo || failed) return null

  return (
    <>
      <style href="brand-mark" precedence="default">{`
        .brand-mark { display: block; width: auto; object-fit: contain; flex-shrink: 0; transition: filter 200ms cubic-bezier(.22,1,.36,1), opacity 200ms cubic-bezier(.22,1,.36,1); }
        .brand-mark.is-mono { filter: brightness(0); opacity: .9; }
        .brand-mark.is-gray { filter: grayscale(1) contrast(1.15); opacity: .75; mix-blend-mode: multiply; }
        .brand-mark:hover, .brand-host:hover .brand-mark { filter: none; opacity: 1; }
        @media (prefers-reduced-motion: reduce) { .brand-mark { transition: none; } }
      `}</style>
      <img
        className={`brand-mark is-${mode}`}
        src={logo}
        alt={`${name} logo`}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        style={{ height: size, maxWidth: size * 5 }}
        onError={() => setFailed(true)}
      />
    </>
  )
}
