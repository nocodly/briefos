import type { Metadata } from 'next'
import { Landing } from '@/components/landing/Landing'
import { JsonLd, LANGUAGES, SEO, homeFaq, jsonLd } from '@/lib/seo'

// The home page is the freelancer landing: live captions in your language,
// Ask AI during the call, brief + estimate + follow-up email after it.
const t = SEO.en

export const metadata: Metadata = {
  title: { absolute: `${t.title} · Minutama` },
  description: t.description,
  alternates: { canonical: '/', languages: LANGUAGES },
  openGraph: { title: `${t.title} · Minutama`, description: t.description, locale: t.og, url: '/' },
  twitter: { title: `${t.title} · Minutama`, description: t.description }
}

export default function Page() {
  return (
    <>
      <JsonLd data={jsonLd('en', homeFaq('en'))} />
      <Landing />
    </>
  )
}
