// One table of the website's languages. URLs, hreflang links, the sitemap and
// the glossary are built from it.
//
// Add a language (e.g. fr):
//   1. add it here (prefix '/fr', its home page path, og locale);
//   2. TypeScript then asks for the texts: SEO in lib/seo.tsx, UI in
//      lib/glossary/index.ts and `text.fr` in every glossary term;
//   3. add the pages: app/fr/page.tsx (home) and app/fr/glossary/… (copy the
//      thin wrappers from app/es/glossary and change the lang).
// Pages: /<prefix>            home
//        /<prefix>/glossary/<slug>   glossary (English has no prefix)

export const LOCALES = {
  en: { name: 'English', prefix: '', home: '/', og: 'en_US' },
  es: { name: 'Español', prefix: '/es', home: '/es', og: 'es_ES' },
  pt: { name: 'Português', prefix: '/pt', home: '/pt/freelancers', og: 'pt_BR' }
} as const

export type Locale = keyof typeof LOCALES
export const LOCALE_CODES = Object.keys(LOCALES) as Locale[]
export const DEFAULT_LOCALE: Locale = 'en'

/** hreflang map (plus x-default = English) for a page that exists in every language. */
export function hreflang(pathOf: (l: Locale) => string): Record<string, string> {
  return {
    ...Object.fromEntries(LOCALE_CODES.map((l) => [l, pathOf(l)])),
    'x-default': pathOf(DEFAULT_LOCALE)
  }
}
