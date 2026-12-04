import type { Metadata } from 'next'
import { FreelancersLanding } from '@/components/FreelancersLanding'
import { COPY } from '@/lib/freelancers-i18n'

// Older landing (kept for links from ads). Same offer as the home page, so
// search engines are pointed to / to avoid two competing pages.
const t = COPY.en.meta

export const metadata: Metadata = {
  title: t.title,
  description: t.description,
  alternates: { canonical: '/' },
  openGraph: { title: `${t.title} · Minutama`, description: t.description }
}

export default function Page() {
  return <FreelancersLanding locale="en" />
}
