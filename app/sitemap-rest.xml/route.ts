import { gone } from '@/lib/sitemap-xml'

// Retired: it listed every phone, brand and compare URL at once. Replaced by /sitemap.xml
// (an index with batched, quality-gated children). Remove this sitemap in Search Console.
export const GET = () => gone()
