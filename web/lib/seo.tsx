import { COPY } from '@/lib/freelancers-i18n'
import { SITE, PLANS } from '@/lib/site'
import { LOCALES, LOCALE_CODES, hreflang, type Locale } from '@/lib/locales'

// Search titles, descriptions, language links and structured data (JSON-LD)
// for the main pages. Titles stay under ~60 characters with " · Minutama".

export type SeoLocale = Locale

export const SEO: Record<SeoLocale, { title: string; description: string; path: string; og: string }> = {
  en: {
    title: 'Live call translation & AI notes for freelancers',
    description:
      'Understand every client call in your language: live translation for Zoom, Meet and Teams, hard terms explained, Ask AI when you freeze. Free for Windows.',
    path: '/',
    og: 'en_US'
  },
  es: {
    title: 'Traducción en vivo para llamadas con clientes',
    description:
      'Entiende cada llamada con clientes en tu idioma: traducción en vivo en Zoom, Meet y Teams, términos difíciles explicados y Ask AI. Gratis para Windows.',
    path: '/es',
    og: 'es_ES'
  },
  pt: {
    title: 'Tradução ao vivo para chamadas com clientes',
    description:
      'Entenda cada chamada com clientes no seu idioma: tradução ao vivo no Zoom, Meet e Teams, explicação de termos difíceis e Ask AI. Grátis para Windows, sem bots.',
    path: '/pt/freelancers',
    og: 'pt_BR'
  }
}

/** The same page in every language (hreflang). */
export const LANGUAGES = hreflang((l) => LOCALES[l].home)

export const SOCIAL = ['https://www.instagram.com/minutama', 'https://www.tiktok.com/@minutama_agent', 'https://www.youtube.com/@minutama_agent']

const usd = (s: string) => s.replace('$', '')

/** App, prices, company and FAQ of one language version. */
export function jsonLd(locale: SeoLocale, faq?: { q: string; a: string }[]) {
  const s = SEO[locale]
  const url = SITE.url + (s.path === '/' ? '' : s.path)
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      '@id': `${SITE.url}/#org`,
      name: SITE.name,
      url: SITE.url,
      logo: `${SITE.url}/icon.svg`,
      email: SITE.email,
      sameAs: SOCIAL
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE.url}/#site`,
      name: SITE.name,
      url: SITE.url,
      inLanguage: LOCALE_CODES,
      publisher: { '@id': `${SITE.url}/#org` }
    },
    {
      '@type': 'SoftwareApplication',
      '@id': `${SITE.url}/#app`,
      name: SITE.name,
      url,
      description: s.description,
      inLanguage: locale,
      applicationCategory: 'BusinessApplication',
      applicationSubCategory: 'Call translation and meeting notes',
      operatingSystem: 'Windows 10, Windows 11',
      downloadUrl: SITE.downloadUrl,
      image: `${SITE.url}/opengraph-image`,
      publisher: { '@id': `${SITE.url}/#org` },
      offers: [
        { '@type': 'Offer', name: 'Free', price: '0', priceCurrency: 'USD' },
        { '@type': 'Offer', name: 'Pro', price: usd(PLANS.pro.month), priceCurrency: 'USD' },
        { '@type': 'Offer', name: 'Pro Max', price: usd(PLANS.max.month), priceCurrency: 'USD' }
      ]
    }
  ]
  if (faq?.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      inLanguage: locale,
      mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
    })
  }
  return { '@context': 'https://schema.org', '@graph': graph }
}

/** FAQ items shown on the dark home page (Landing.tsx shows these four). */
export const homeFaq = (locale: 'en' | 'es') => {
  const items = COPY[locale].faq.items
  return [items[1], items[2], items[4], items[5]]
}

export function JsonLd({ data }: { data: unknown }) {
  // "<" is escaped so the JSON can't close the script tag.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}
