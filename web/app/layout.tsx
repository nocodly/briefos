import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from 'next/font/google'
import { SITE } from '@/lib/site'
import { Hits } from '@/components/Hits'
import { SendLink } from '@/components/SendLink'
import { AfterDownload } from '@/components/AfterDownload'
import './globals.css'

const display = Bricolage_Grotesque({
  subsets: ['latin', 'latin-ext'],
  weight: ['600', '700', '800'],
  variable: '--font-display',
  display: 'swap'
})

// Labels, numbers and timestamps: the precise, "live captions" voice of the brand.
const mono = JetBrains_Mono({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap'
})

const sans = Inter({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  variable: '--font-sans',
  display: 'swap'
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — ${SITE.tagline}`,
    template: `%s · ${SITE.name}`
  },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [
    'live call translation',
    'real-time translation for Zoom',
    'translate client calls',
    'AI notes for freelancers',
    'AI notetaker without bot',
    'Upwork client call',
    'English for freelancers',
    'traducción en vivo llamadas'
  ],
  openGraph: {
    type: 'website',
    url: SITE.url,
    siteName: SITE.name,
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description
  },
  // No site-wide canonical: each page sets its own (a shared one would point every page to /).
  formatDetection: { telephone: false }
}

export const viewport: Viewport = {
  themeColor: '#FBFAF7',
  width: 'device-width',
  initialScale: 1
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* The Spanish and Portuguese pages share this layout: set the page language before it paints. */}
        <script dangerouslySetInnerHTML={{ __html: "(function(p){document.documentElement.lang=p.indexOf('/es')===0?'es':p.indexOf('/pt')===0?'pt':'en'})(location.pathname)" }} />
      </head>
      <body>
        {children}
        <Hits />
        <SendLink />
        <AfterDownload />
      </body>
    </html>
  )
}
