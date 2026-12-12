import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import type { Metadata } from 'next'
import Footer from '@/app/components/Footer'
import Navbar from '@/app/components/Navbar'
import GuideBody from '@/app/components/guide/GuideBody'
import { GUIDE_CSS } from '@/app/components/guide/guideStyles'
import { FIELD_BY_TIER } from '@/app/components/dial/field'
import { ROUTES, SITE_NAME, SITE_URL } from '@/lib/config'
import { GUIDE_ROUTES } from '@/lib/guides/routes'
import { GUIDES, getGuide, plain, readMinutes } from '@/lib/guides'
import { guideImage } from '@/lib/guides/images'
import { buildMetadata } from '@/lib/seo'
import { TEAM } from '@/lib/team'

export const revalidate = 3600
export const dynamicParams = false

export function generateStaticParams() {
  return GUIDES.map(g => ({ slug: g.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const guide = getGuide((await params).slug)
  if (!guide) return {}
  return buildMetadata({
    title: guide.metaTitle,
    description: guide.description,
    path: GUIDE_ROUTES.article(guide.slug),
    type: 'article',
    image: guideImage(guide.slug)?.src,
    imageAlt: guideImage(guide.slug)?.alt,
  })
}

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const guide = getGuide((await params).slug)
  if (!guide) notFound()

  const author = TEAM[0]
  const image = guideImage(guide.slug)
  const url = `${SITE_URL}${GUIDE_ROUTES.article(guide.slug)}`
  const toc = guide.blocks.flatMap(b => (b.t === 'h2' ? [{ id: b.id, label: b.text }] : []))
  const related = guide.related.map(getGuide).filter((g): g is NonNullable<typeof g> => g !== null)

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: guide.title,
      description: guide.description,
      ...(image ? { image: [`${SITE_URL}${image.src}`] } : {}),
      mainEntityOfPage: url,
      datePublished: guide.published,
      dateModified: guide.updated,
      author: { '@type': 'Person', name: author.name, url: `${SITE_URL}${ROUTES.about}` },
      publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Guides', item: `${SITE_URL}${GUIDE_ROUTES.index}` },
        { '@type': 'ListItem', position: 3, name: guide.title, item: url },
      ],
    },
  ]

  return (
    <div className="gd" style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {jsonLd.map((d, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d) }} />
      ))}
      <Suspense fallback={null}><Navbar /></Suspense>

      <header className="gd-hero" style={{ ['--field' as string]: FIELD_BY_TIER[guide.field] }}>
        <div className="gd-hero-in">
          <ol className="gd-crumbs">
            <li><Link href={ROUTES.home}>Home</Link></li>
            <li><Link href={GUIDE_ROUTES.index}>Guides</Link></li>
            <li aria-current="page">{plain(guide.title)}</li>
          </ol>
          <h1 className="gd-title">{guide.title}</h1>
          <p className="gd-lede">{guide.lede}</p>
          <div className="gd-meta">
            <span>By <b>{author.name}</b></span>
            <span>Published {formatDate(guide.published)}</span>
            {guide.updated !== guide.published && <span>Updated {formatDate(guide.updated)}</span>}
            <span>{readMinutes(guide)} min read</span>
          </div>
        </div>
      </header>

      <main className="gd-main" style={{ ['--field' as string]: FIELD_BY_TIER[guide.field] }}>
        <nav className="gd-toc" aria-label="On this page">
          <p>On this page</p>
          {toc.map(item => <a key={item.id} href={`#${item.id}`}>{item.label}</a>)}
        </nav>

        <article className="gd-col">
          {image && (
            <figure className="gd-fig">
              <img src={image.src} alt={image.alt} width={image.width} height={image.height} fetchPriority="high" decoding="async" />
              <figcaption>
                Photo by <a href={image.photographerUrl} target="_blank" rel="noopener noreferrer">{image.photographer}</a> on <a href={image.sourceUrl} target="_blank" rel="noopener noreferrer">Unsplash</a>
              </figcaption>
            </figure>
          )}
          <section className="gd-short" aria-label="Key points">
            <h2>In short</h2>
            <ul>
              {guide.takeaways.map(t => <li key={t}><span>{t}</span></li>)}
            </ul>
          </section>

          <div className="gd-body">
            <GuideBody blocks={guide.blocks} />
          </div>

          <section className="gd-next gd-body" aria-label="Keep going">
            <h2>Put it to use</h2>
            <ul className="gd-next-list">
              <li><Link href={ROUTES.pick}>Pick a phone <small>Budget and priorities, ranked top 5</small></Link></li>
              <li><Link href={ROUTES.best}>Best phones <small>Rankings built from specs</small></Link></li>
              <li><Link href={ROUTES.compare}>Compare phones <small>Up to three, with a verdict</small></Link></li>
            </ul>
            {related.length > 0 && (
              <>
                <p className="gd-next-label">More guides</p>
                <ul className="gd-next-list">
                  {related.map(g => <li key={g.slug}><Link href={GUIDE_ROUTES.article(g.slug)}>{g.title}</Link></li>)}
                </ul>
              </>
            )}
          </section>
        </article>
      </main>

      <Footer />
      <style>{GUIDE_CSS}</style>
    </div>
  )
}
