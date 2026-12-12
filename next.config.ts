import type { NextConfig } from 'next'

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.specmob.com').replace(/\/+$/, '')
const NOINDEX = { key: 'X-Robots-Tag', value: 'noindex' }

const nextConfig: NextConfig = {
  eslint: { ignoreDuringBuilds: true },
  // Build-time API calls (one per phone card) hit the free API's rate limit at the default of 8.
  experimental: { staticGenerationMaxConcurrency: 3 },
  // The card routes read their fonts from disk if they ever render at runtime (see lib/og/shared.tsx).
  outputFileTracingIncludes: {
    '/brand/[brand]/[model]/opengraph-image': ['./lib/og/fonts/*.ttf'],
    '/compare/[phones]/opengraph-image': ['./lib/og/fonts/*.ttf'],
    '/best/[category]/opengraph-image': ['./lib/og/fonts/*.ttf', './app/best/[category]/*.ttf'],
  },
  async headers() {
    return [
      // Cards are for link previews only: fetchable, but kept out of Google's index.
      { source: '/:path*/opengraph-image', headers: [NOINDEX] },
      { source: '/:path*/opengraph-image.png', headers: [NOINDEX] },
      { source: '/og-image.png', headers: [NOINDEX] },
      { source: '/og-image1.png', headers: [NOINDEX] },
      { source: '/og-home.png', headers: [NOINDEX] },
      { source: '/og-compare.png', headers: [NOINDEX] },
    ]
  },
  async redirects() {
    return [
      { source: '/support', destination: '/fund', permanent: true },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'specmob.vercel.app' }],
        destination: `${SITE_URL}/:path*`,
        permanent: true,
      },
    ]
  },
}

export default nextConfig
