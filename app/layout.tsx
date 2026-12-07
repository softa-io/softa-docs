import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import Script from 'next/script'

import 'nextra-theme-docs/style.css'
import '../style.css'
import { HtmlLangSyncScript } from './_components/HtmlLangSyncScript'
import { PagefindLocaleSyncClient } from './_components/PagefindLocaleSyncClient'
import { DEFAULT_LOCALE } from '../i18n/config'

export const metadata: Metadata = {
  title: {
    default: 'Softa',
    template: '%s - Softa'
  },
  description: 'Metadata-driven application development framework',
  metadataBase: new URL('https://softa.io'),
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/icon.svg', type: 'image/svg+xml' }
    ],
    apple: '/apple-touch-icon.png'
  },
  openGraph: {
    siteName: 'Softa',
    type: 'website',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Softa' }]
  },
  twitter: {
    card: 'summary_large_image'
  },
  other: {
    'msapplication-TileColor': '#fff',
    'theme-color': '#fff'
  }
}

export default function RootLayout({ children }: { children: ReactNode }) {
  // Root layout is required by Next.js and is the only place
  // we can import global CSS when using the App Router.
  return (
    <html lang={DEFAULT_LOCALE} dir="ltr" suppressHydrationWarning>
      <head>
        <script
          src="https://analytics.ahrefs.com/analytics.js"
          data-key="Ha6ljdyqO4zRt7qDyJ8HrQ"
          async
        />
      </head>
      <body>
        <Script
          src="https://analytics.ahrefs.com/analytics.js"
          strategy="afterInteractive"
          data-key="Ha6ljdyqO4zRt7qDyJ8HrQ"
        />
        <HtmlLangSyncScript />
        <PagefindLocaleSyncClient />
        {children}
      </body>
    </html>
  )
}
