import type { Metadata } from 'next'
import { FreelancersLanding } from '@/components/FreelancersLanding'
import { COPY } from '@/lib/freelancers-i18n'

// Older Spanish landing (kept for links from ads). Search engines are pointed
// to the Spanish home page /es, which has the same offer.
const t = COPY.es.meta

export const metadata: Metadata = {
  title: t.title,
  description: t.description,
  alternates: { canonical: '/es' },
  openGraph: { title: `${t.title} · Minutama`, description: t.description, locale: 'es_ES' }
}

export default function Page() {
  return <FreelancersLanding locale="es" />
}
