import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/site'
import { LANGUAGES } from '@/lib/seo'
import { TERMS, termLanguages, termPath } from '@/lib/glossary'
import { LOCALES, LOCALE_CODES } from '@/lib/locales'

// Pages for search engines. /freelancers and /es/freelancers are left out:
// they point to / and /es (same offer). Language versions are linked.
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  const abs = (p: string) => SITE.url + (p === '/' ? '' : p)
  const languages = Object.fromEntries(Object.entries(LANGUAGES).map(([k, v]) => [k, abs(v)]))
  const home = (path: string) => ({ url: abs(path), lastModified: now, changeFrequency: 'weekly' as const, priority: 1, alternates: { languages } })
  return [
    ...LOCALE_CODES.map((l) => home(LOCALES[l].home)),
    { url: abs('/download'), lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    ...[undefined, ...TERMS.map((t) => t.slug)].flatMap((slug) => {
      const languages = Object.fromEntries(Object.entries(termLanguages(slug)).map(([k, v]) => [k, abs(v)]))
      return LOCALE_CODES.map((l) => ({ url: abs(termPath(l, slug)), lastModified: now, changeFrequency: 'monthly' as const, priority: slug ? 0.7 : 0.6, alternates: { languages } }))
    }),
    ...['/privacy', '/terms', '/impressum', '/account'].map((p) => ({ url: abs(p), lastModified: now, changeFrequency: 'yearly' as const, priority: 0.2 }))
  ]
}
