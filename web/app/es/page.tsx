import type { Metadata } from 'next'
import { Landing } from '@/components/landing/Landing'
import { JsonLd, LANGUAGES, SEO, homeFaq, jsonLd } from '@/lib/seo'

// Spanish home page (same page as /, Spanish texts).
const t = SEO.es

export const metadata: Metadata = {
  title: t.title,
  description: t.description,
  alternates: { canonical: '/es', languages: LANGUAGES },
  openGraph: { title: `${t.title} · Minutama`, description: t.description, locale: t.og, url: '/es' },
  twitter: { title: `${t.title} · Minutama`, description: t.description }
}

export default function Page() {
  return (
    <>
      <JsonLd data={jsonLd('es', homeFaq('es'))} />
      <Landing locale="es" />
    </>
  )
}
