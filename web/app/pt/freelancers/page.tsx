import type { Metadata } from 'next'
import { FreelancersLanding } from '@/components/FreelancersLanding'
import { COPY } from '@/lib/freelancers-i18n'
import { JsonLd, LANGUAGES, SEO, jsonLd } from '@/lib/seo'

// Portuguese version of the home page (the only Portuguese page).
const t = SEO.pt

export const metadata: Metadata = {
  title: t.title,
  description: t.description,
  alternates: { canonical: '/pt/freelancers', languages: LANGUAGES },
  openGraph: { title: `${t.title} · Minutama`, description: t.description, locale: t.og, url: '/pt/freelancers' },
  twitter: { title: `${t.title} · Minutama`, description: t.description }
}

export default function Page() {
  return (
    <>
      <JsonLd data={jsonLd('pt', COPY.pt.faq.items)} />
      <FreelancersLanding locale="pt" />
    </>
  )
}
