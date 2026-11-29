'use client'

import { Suspense, useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'
import { ROUTES } from '@/lib/config'
import { api } from '@/lib/api'
import Navbar from '@/app/components/Navbar'
import Footer from '@/app/components/Footer'
import StatusPage, { ST_CSS } from '@/app/components/company/StatusPage'
import type { Phone } from '@/lib/types'

function NotFoundContent() {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [trending, setTrending] = useState<Phone[]>([])

  useEffect(() => {
    api.phones.trending(8)
      .then(d => setTrending(d.phones))
      .catch(() => {})
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    router.push(ROUTES.search(query.trim()))
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />

      <main>
        <StatusPage
          code="404"
          title="This page doesn't exist."
          message="Maybe you mistyped the URL, or the page has moved. Search for a phone, or start from one of the rankings."
        >
          <form className="st-search" onSubmit={handleSearch} role="search">
            <Search size={19} strokeWidth={2.25} aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search for a phone"
              aria-label="Search for a phone"
            />
            <button type="submit" className="st-btn">Search</button>
          </form>

          <div className="st-actions">
            <Link href={ROUTES.home} className="st-btn">Go home</Link>
            <Link href={ROUTES.pick} className="st-chip">Pick a phone</Link>
            <Link href={ROUTES.best} className="st-chip">Browse best phones</Link>
            <Link href={ROUTES.brands} className="st-chip">Browse brands</Link>
          </div>
        </StatusPage>

        {trending.length > 0 && (
          <section className="st-aux" aria-labelledby="nf-trending">
            <h2 id="nf-trending">Trending right now</h2>
            <div className="st-aux-list">
              {trending.map(phone => (
                <Link key={phone.id} href={phone.path} className="st-chip st-chip--sm">{phone.display_name}</Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
      <style>{ST_CSS}</style>
    </div>
  )
}

export default function NotFound() {
  return (
    <Suspense fallback={null}>
      <NotFoundContent />
    </Suspense>
  )
}
