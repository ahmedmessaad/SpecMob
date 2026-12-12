import type { Metadata } from 'next'
import { ROUTES } from '@/lib/config'
import { buildMetadata } from '@/lib/seo'

export const metadata: Metadata = buildMetadata({
  title: 'Pick a Phone: We Pick the Best Phone for You',
  description:
    'Not sure which phone to buy? Set a budget, choose what matters, and we pick a ranked top 5 with the trade-offs spelled out. No sponsored picks.',
  path: ROUTES.pick,
})

export default function PickLayout({ children }: { children: React.ReactNode }) {
  return children
}
