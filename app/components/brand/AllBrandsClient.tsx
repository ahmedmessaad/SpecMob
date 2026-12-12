'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Search, ArrowRight, Smartphone, X } from 'lucide-react'
import BrandMark from '@/app/components/home/BrandMark'
import { formatUsd } from '@/lib/price'
import { z } from '@/lib/tokens'
import type { PhoneMini } from '@/lib/types'

export interface BrandSummary {
  brand: string
  slug: string
  count: number
  path: string
}

export interface FeaturedBrand extends BrandSummary {
  phones: PhoneMini[]
}

function letterOf(name: string): string {
  const ch = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().charAt(0).toUpperCase()
  return /[A-Z]/.test(ch) ? ch : '#'
}

function PhoneTile({ phone }: { phone: PhoneMini }) {
  const [imgErr, setImgErr] = useState(false)

  return (
    <Link href={phone.path} className="ab-phone">
      <span className="ab-phone-img">
        {phone.main_image_url && !imgErr ? (
          <img
            src={phone.main_image_url}
            alt=""
            loading="lazy"
            decoding="async"
            onError={() => setImgErr(true)}
          />
        ) : (
          <Smartphone size={20} strokeWidth={1} />
        )}
      </span>
      <span className="ab-phone-text">
        <b>{phone.name}</b>
        <small>{formatUsd(phone.price_usd)}</small>
      </span>
    </Link>
  )
}

function FeaturedRow({ entry }: { entry: FeaturedBrand }) {
  return (
    <li className="ab-feat brand-host">
      <div className="ab-feat-id">
        <span className="ab-feat-logo"><BrandMark slug={entry.slug} name={entry.brand} size={28} /></span>
        <Link href={entry.path} className="ab-feat-name">{entry.brand}</Link>
        <span className="ab-feat-count">
          {entry.count} {entry.count === 1 ? 'phone' : 'phones'}
        </span>
        <Link href={entry.path} className="ab-feat-more">
          View all <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
        </Link>
      </div>

      {entry.phones.length > 0 ? (
        <div className="ab-phones">
          {entry.phones.map(p => <PhoneTile key={p.id} phone={p} />)}
        </div>
      ) : (
        <p className="ab-none">No phones to preview yet.</p>
      )}
    </li>
  )
}

export default function AllBrandsClient({ featured, all }: { featured: FeaturedBrand[]; all: BrandSummary[] }) {
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()

  const groups = useMemo(() => {
    const list = q ? all.filter(b => b.brand.toLowerCase().includes(q)) : all
    const map = new Map<string, BrandSummary[]>()
    for (const b of [...list].sort((a, b) => a.brand.localeCompare(b.brand))) {
      const l = letterOf(b.brand)
      map.set(l, [...(map.get(l) ?? []), b])
    }
    return [...map.entries()].sort(([a], [b]) => (a === '#' ? 1 : b === '#' ? -1 : a.localeCompare(b)))
  }, [all, q])

  const matchCount = groups.reduce((n, [, items]) => n + items.length, 0)

  return (
    <>
      {!q && featured.length > 0 && (
        <section aria-labelledby="ab-popular" className="ab-section">
          <h2 id="ab-popular" className="ab-h2">Popular brands</h2>
          <ul className="ab-feats">
            {featured.map(entry => <FeaturedRow key={entry.slug} entry={entry} />)}
          </ul>
        </section>
      )}

      <div className="ab-bar">
        <div className="ab-search">
          <Search size={18} strokeWidth={1.5} aria-hidden="true" className="ab-search-icon" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Filter brands"
            aria-label="Filter brands"
            className="ab-input"
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} aria-label="Clear filter" className="ab-clear">
              <X size={16} strokeWidth={1.5} />
            </button>
          )}
        </div>

        <nav aria-label="Jump to letter" className="ab-letters">
          {groups.map(([letter]) => (
            <a key={letter} href={`#brands-${letter === '#' ? 'other' : letter}`} className="ab-letter">
              {letter}
            </a>
          ))}
        </nav>
      </div>

      <section aria-labelledby="ab-all" className="ab-section ab-section--all">
        <h2 id="ab-all" className="ab-h2">
          All brands <span className="ab-h2-count">{matchCount}</span>
        </h2>

        {groups.length === 0 ? (
          <p className="ab-empty">No brands match &ldquo;{query}&rdquo;.</p>
        ) : (
          <div className="ab-index">
            {groups.map(([letter, items]) => (
              <div key={letter} id={`brands-${letter === '#' ? 'other' : letter}`} className="ab-group">
                <div className="ab-group-letter" aria-hidden="true">{letter}</div>
                <ul className="ab-rows">
                  {items.map(b => (
                    <li key={b.slug}>
                      <Link href={b.path} className="ab-row brand-host">
                        <span className="ab-row-name">{b.brand}</span>
                        <span className="ab-row-count">{b.count}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>

      <style>{`
        .ab-section { padding-top: 0; }
        .ab-section--all { padding-top: 56px; }
        .ab-h2 { margin: 0 0 32px; text-wrap: balance; font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: clamp(32px, 4vw, 52px); line-height: 1; letter-spacing: -0.035em; color: var(--text-1); }
        .ab-h2-count { margin-left: 8px; font-family: var(--font-sans); font-size: 15px; font-weight: 500; letter-spacing: 0; color: var(--text-3); font-variant-numeric: tabular-nums; vertical-align: top; position: relative; top: 0.5em; }

        .ab-feats { list-style: none; margin: 0; padding: 0; border-top: 3px solid var(--text-1); }
        .ab-feat { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.6fr); gap: 24px 48px; align-items: center; padding: 28px 0; border-bottom: 1px solid var(--border-hover); }
        .ab-feat-id { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; min-width: 0; }
        .ab-feat-name { font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: clamp(32px, 4.2vw, 56px); line-height: 1; letter-spacing: -0.035em; color: var(--text-1); }
        .ab-feat-name:hover { text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: 6px; }
        .ab-feat-count { font-size: 14px; color: var(--text-2); font-variant-numeric: tabular-nums; }
        .ab-feat-more { display: inline-flex; align-items: center; gap: 8px; margin-top: 8px; font-size: 15px; font-weight: 600; color: var(--text-1); border-bottom: 2px solid var(--text-1); padding-bottom: 2px; }
        .ab-feat-logo { display: flex; align-items: center; justify-content: center; width: 132px; height: 64px; padding: 0 18px; margin-bottom: 10px; background: var(--surface); border-radius: 16px; }
        .ab-feat-logo .brand-mark { max-width: 100% !important; max-height: 100%; }
        .ab-feat-logo:empty { display: none; }
        .ab-none { margin: 0; font-size: 15px; color: var(--text-2); }

        .ab-phones { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
        .ab-phone { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
        .ab-phone-img { height: 112px; border-radius: 16px; background: var(--surface); display: flex; align-items: center; justify-content: center; overflow: hidden; color: var(--text-3); transition: background 160ms cubic-bezier(.22,1,.36,1); }
        .ab-phone-img img { width: 72%; height: 82%; object-fit: contain; }
        .ab-phone:hover .ab-phone-img { background: var(--surface-2); }
        .ab-phone-text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
        .ab-phone-text b { font-size: 14px; font-weight: 600; line-height: 1.3; color: var(--text-1); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        .ab-phone:hover .ab-phone-text b { text-decoration: underline; text-underline-offset: 3px; }
        .ab-phone-text small { font-size: 13px; color: var(--text-2); font-variant-numeric: tabular-nums; }

        .ab-bar { position: sticky; top: var(--nav-h); z-index: ${z.sticky}; display: flex; align-items: center; gap: 24px; padding: 14px 0; margin-top: 56px; background: var(--bg); border-bottom: 2px solid var(--text-1); }
        .ab-search { position: relative; width: 300px; max-width: 100%; flex-shrink: 0; }
        .ab-search-icon { position: absolute; left: 16px; top: 50%; transform: translateY(-50%); color: var(--text-1); pointer-events: none; }
        .ab-input { width: 100%; height: 44px; padding: 0 44px 0 44px; background: transparent; border: 2px solid rgba(18,18,18, 0.35); border-radius: var(--r-full); font-size: 15px; color: var(--text-1); transition: border-color 160ms cubic-bezier(.22,1,.36,1); }
        .ab-input::placeholder { color: var(--text-3); }
        .ab-input:hover, .ab-input:focus { border-color: var(--text-1); outline: none; }
        .ab-input:focus-visible { outline: 3px solid var(--text-1); outline-offset: 3px; }
        .ab-clear { position: absolute; right: 8px; top: 50%; transform: translateY(-50%); width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; border-radius: 50%; color: var(--text-1); }
        .ab-clear:focus-visible, .ab-letter:focus-visible, .ab-row:focus-visible, .ab-phone:focus-visible, .ab-feat-name:focus-visible, .ab-feat-more:focus-visible { outline: 3px solid var(--text-1); outline-offset: 3px; }
        .ab-letters { display: flex; gap: 2px; overflow-x: auto; flex: 1; min-width: 0; scrollbar-width: none; }
        .ab-letters::-webkit-scrollbar { display: none; }
        .ab-letter { min-width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; border-radius: var(--r-full); font-size: 14px; font-weight: 600; color: var(--text-1); transition: background 160ms cubic-bezier(.22,1,.36,1), color 160ms cubic-bezier(.22,1,.36,1); }
        .ab-letter:hover { background: var(--text-1); color: #fff; }

        .ab-index { }
        .ab-group { display: grid; grid-template-columns: 120px minmax(0, 1fr); gap: 16px; padding: 28px 0; border-bottom: 1px solid var(--border-hover); scroll-margin-top: calc(var(--nav-h) + 80px); }
        .ab-group-letter { font-family: var(--font-serif); font-weight: 800; font-size: clamp(56px, 7vw, 96px); line-height: 0.85; letter-spacing: -0.04em; color: var(--text-1); }
        .ab-rows { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0 40px; }
        .ab-row { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--border); }
        .ab-row-name { font-family: var(--font-serif); font-weight: 600; font-size: 22px; line-height: 1.2; letter-spacing: -0.02em; color: var(--text-1); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .ab-row-count { font-size: 14px; color: var(--text-3); font-variant-numeric: tabular-nums; }
        .ab-row:hover .ab-row-name { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
        .ab-empty { margin: 0; padding: 48px 0; font-size: 18px; color: var(--text-1); }

        @media (max-width: 1280px) { .ab-rows { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @media (max-width: 1023px) {
          .ab-feat { grid-template-columns: minmax(0, 1fr); gap: 20px; }
          .ab-feat-id { flex-direction: row; flex-wrap: wrap; align-items: baseline; gap: 4px 16px; }
          .ab-feat-logo { margin-bottom: 4px; }
          .ab-feat-more { margin-top: 0; margin-left: auto; }
        }
        @media (max-width: 720px) {
          .ab-section--all { padding-top: 40px; }
          .ab-bar { flex-direction: column; align-items: stretch; gap: 8px; margin-top: 40px; padding: 12px 0 8px; }
          .ab-search { width: 100%; }
          .ab-phones { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .ab-phone-img { height: 96px; }
          .ab-group { grid-template-columns: minmax(0, 1fr); gap: 8px; scroll-margin-top: calc(var(--nav-h) + 112px); }
          .ab-rows { grid-template-columns: minmax(0, 1fr); }
        }
        @media (prefers-reduced-motion: reduce) { .ab-phone-img, .ab-input, .ab-letter { transition: none; } }
      `}</style>
    </>
  )
}