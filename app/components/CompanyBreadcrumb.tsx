import Link from 'next/link'
import JsonLd from '@/app/components/JsonLd'
import { ROUTES } from '@/lib/config'
import { buildBreadcrumbList } from '@/lib/structuredData'
import { COMPANY_PAGES, type CompanyPageKey } from '@/lib/companyPages'

interface Props {
  current: CompanyPageKey
  /** Set to false when the page already emits its own BreadcrumbList. */
  breadcrumbSchema?: boolean
}

export default function CompanyBreadcrumb({ current, breadcrumbSchema = true }: Props) {
  const page = COMPANY_PAGES[current]

  return (
    <>
      {breadcrumbSchema && (
        <JsonLd data={buildBreadcrumbList([{ name: 'Home', path: ROUTES.home }, { name: page.label, path: page.href }])} />
      )}
      <nav aria-label="Breadcrumb" className="co-crumb">
        <Link href={ROUTES.home}>Home</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{page.label}</span>
      </nav>
    </>
  )
}
