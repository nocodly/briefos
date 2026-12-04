import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/site'
import { LANGUAGES } from '@/lib/seo'

// Pages for search engines. /freelancers and /es/freelancers are left out:
// they point to / and /es (same offer). Language versions are linked.
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  const abs = (p: string) => SITE.url + (p === '/' ? '' : p)
  const languages = Object.fromEntries(Object.entries(LANGUAGES).map(([k, v]) => [k, abs(v)]))
  const home = (path: string) => ({ url: abs(path), lastModified: now, changeFrequency: 'weekly' as const, priority: 1, alternates: { languages } })
  return [
    home('/'),
    home('/es'),
    home('/pt/freelancers'),
    { url: abs('/download'), lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    ...['/privacy', '/terms', '/impressum', '/account'].map((p) => ({ url: abs(p), lastModified: now, changeFrequency: 'yearly' as const, priority: 0.2 }))
  ]
}
