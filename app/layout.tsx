// app/layout.tsx
import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, Instrument_Sans, Instrument_Serif } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { GoogleAnalytics } from '@next/third-parties/google'
import Script from 'next/script'
import { ToastProvider } from '@/app/components/Toast'
import { CompareProvider } from '@/lib/compareStore'
import PageViewTracker from '@/app/components/PageViewTracker'
import DataNoticeBanner from '@/app/components/DataNoticeBanner'
import './globals.css'
import { SITE_URL } from '@/lib/config'
import { ADSENSE_CLIENT } from '@/lib/adConfig'
import { RegionProvider } from '@/lib/regionStore'
import HumanSignal from '@/app/components/HumanSignal'

// Text face. Variable, weights 400 to 700.
const sans = Instrument_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

// Display face for headings and figures. Variable on weight, optical size and width.
// Kept on the --font-serif variable so every existing heading follows without edits.
const serif = Bricolage_Grotesque({
  subsets: ['latin'],
  axes: ['opsz', 'wdth'],
  variable: '--font-serif',
  display: 'swap',
})

// Italic wordmark only ("Specmob."). Regular Instrument Serif is no longer loaded.
const wordmark = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: 'italic',
  variable: '--font-wordmark',
  display: 'swap',
})

const SITE_NAME = 'Specmob'
const SITE_DESCRIPTION =
  'Compare phone specs, prices and scores. Ranked on hardware, never on sponsors.'
const SOCIAL_DESCRIPTION = 'Compare phones side-by-side with honest specs and verdicts.'
const CONSENT_REGIONS = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT',
  'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH',
]

const CONSENT_DEFAULT = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',region:${JSON.stringify(CONSENT_REGIONS)},wait_for_update:500});`

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_ID ?? 'G-T7WV2C51YF'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME}: Find the Best Phone for Your Budget`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: '2BjsGILrpbCz7V-WHptzI_bToLupKhUujS2aTGUJgQs',
  },
  other: { 'google-adsense-account': ADSENSE_CLIENT },
  icons: {
    icon: '/logored.svg',
    apple: '/specmob-logo.png',
  },
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME}: Find the Best Phone for Your Budget`,
    description: SOCIAL_DESCRIPTION,
    images: [
      {
        url: '/og-image.png',
        width: 1536,
        height: 806,
        alt: SITE_NAME,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_NAME}: Find the Best Phone for Your Budget`,
    description: SOCIAL_DESCRIPTION,
    images: ['/og-image.png'],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#121212',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${sans.variable} ${serif.variable} ${wordmark.variable}`}>
        <Script id="consent-default" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: CONSENT_DEFAULT }} />
        <DataNoticeBanner />
        <RegionProvider>
          <ToastProvider>
            <CompareProvider>
              {children}
            </CompareProvider>
          </ToastProvider>
        </RegionProvider>
        <PageViewTracker />
        <HumanSignal />
        <Analytics />
        <SpeedInsights />
        <GoogleAnalytics gaId={GA_MEASUREMENT_ID} />
      </body>
    </html>
  )
}
