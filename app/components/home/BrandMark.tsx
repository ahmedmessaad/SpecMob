'use client'

import { useState } from 'react'
import { getBrandInfo } from '@/lib/brandData'

/**
 * Brand logo rendered as a uniform grayscale mark that returns to its own colors on hover.
 * Grayscale (not brightness(0)) keeps internal detail intact, so marks like Xiaomi's stay legible.
 * Add `brand-host` to any parent (a link, a row) to bring the color back when that parent is hovered.
 * Renders nothing if the brand has no logo or the image fails (the brand name is already shown beside it).
 */
export default function BrandMark({ slug, name, size = 16 }: { slug: string; name: string; size?: number }) {
  const logo = getBrandInfo(slug)?.logo ?? getBrandInfo(name)?.logo
  const [failed, setFailed] = useState(false)

  if (!logo || failed) return null

  return (
    <>
      <style href="brand-mark" precedence="default">{`
        .brand-mark { display: block; width: auto; object-fit: contain; flex-shrink: 0; filter: grayscale(1) contrast(1.2); opacity: .8; mix-blend-mode: multiply; transition: filter 200ms cubic-bezier(.22,1,.36,1), opacity 200ms cubic-bezier(.22,1,.36,1); }
        .brand-mark:hover, .brand-host:hover .brand-mark { filter: none; opacity: 1; }
        @media (prefers-reduced-motion: reduce) { .brand-mark { transition: none; } }
      `}</style>
      <img
        className="brand-mark"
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
