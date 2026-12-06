import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Footer, Nav, WindowsIcon } from '@/components/Chrome'
import { LOCALES } from '@/lib/locales'
import { BASE, HOME, TERMS, UI, absolute, termBySlug, termLanguages, termPath, type GLang, type GlossaryTerm } from '@/lib/glossary'
import { JsonLd } from '@/lib/seo'
import { SITE } from '@/lib/site'

// Client English glossary pages (index + one page per term), in en / es / pt.

const OG_LOCALE = (l: GLang) => LOCALES[l].og

export function termMetadata(lang: GLang, slug: string): Metadata {
  const t = termBySlug(slug)
  if (!t) return {}
  const x = t.text[lang]
  return {
    title: x.title,
    description: x.description,
    alternates: { canonical: termPath(lang, slug), languages: termLanguages(slug) },
    openGraph: { title: x.title, description: x.description, locale: OG_LOCALE(lang), url: termPath(lang, slug), type: 'article' },
    twitter: { title: x.title, description: x.description }
  }
}

export function indexMetadata(lang: GLang): Metadata {
  const u = UI[lang]
  const title = u.glossaryTitle
  return {
    title,
    description: u.glossaryDesc,
    alternates: { canonical: termPath(lang), languages: termLanguages() },
    openGraph: { title, description: u.glossaryDesc, locale: OG_LOCALE(lang), url: termPath(lang) }
  }
}

function Cta({ lang }: { lang: GLang }) {
  const u = UI[lang]
  return (
    <aside className="mt-12 rounded-xl2 bg-ink p-7 text-paper sm:p-9">
      <p className="font-display text-[24px] font-bold leading-tight sm:text-[28px]">{u.ctaTitle}</p>
      <p className="mt-3 max-w-xl text-[15.5px] leading-relaxed text-paper/75">{u.ctaText}</p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <a href={SITE.downloadUrl} className="btn-accent px-6 py-3.5 text-[15px]">
          <WindowsIcon className="h-4 w-4" /> {u.ctaButton}
        </a>
        <span className="rounded-full bg-[#34D27B]/15 px-3 py-1 text-[13px] font-semibold text-[#5BE39A]">🎁 {u.trial}</span>
      </div>
    </aside>
  )
}

function jsonLdTerm(lang: GLang, t: GlossaryTerm) {
  const x = t.text[lang]
  const url = absolute(termPath(lang, t.slug))
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'DefinedTerm',
        '@id': `${url}#term`,
        name: t.term,
        description: x.short,
        inLanguage: lang,
        url,
        inDefinedTermSet: { '@type': 'DefinedTermSet', '@id': `${absolute(termPath(lang))}#set`, name: UI[lang].glossary, url: absolute(termPath(lang)) }
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        inLanguage: lang,
        mainEntity: [{ q: x.title.split('?')[0] + '?', a: x.short }, ...x.faq].map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: UI[lang].home, item: absolute(HOME[lang]) },
          { '@type': 'ListItem', position: 2, name: UI[lang].glossary, item: absolute(termPath(lang)) },
          { '@type': 'ListItem', position: 3, name: t.term, item: url }
        ]
      }
    ]
  }
}

export function TermPage({ lang, slug }: { lang: GLang; slug: string }) {
  const t = termBySlug(slug)
  if (!t) notFound()
  const x = t.text[lang]
  const u = UI[lang]
  const h2 = 'mt-10 mb-3 font-display text-[22px] font-bold'
  return (
    <>
      <JsonLd data={jsonLdTerm(lang, t)} />
      <Nav />
      <main className="container-x max-w-3xl py-12 sm:py-16">
        <nav aria-label="Breadcrumb" className="text-[13.5px] text-ink-3">
          <Link href={HOME[lang]} className="hover:text-ink">{u.home}</Link> <span aria-hidden>›</span>{' '}
          <Link href={termPath(lang)} className="hover:text-ink">{u.glossary}</Link>
        </nav>
        <h1 className="mt-4 font-display text-[36px] font-extrabold leading-[1.08] tracking-[-0.02em] sm:text-[44px]">{x.title.split(' Meaning')[0].split(' Significado')[0]}</h1>
        <p className="mt-5 rounded-xl2 border-l-4 border-accent bg-accent-soft px-5 py-4 text-[18px] font-medium leading-relaxed text-ink">{x.short}</p>
        <div className="mt-6 flex flex-wrap gap-2 text-[13px]">
          {(Object.keys(BASE) as GLang[]).map((l) => (
            <Link key={l} href={termPath(l, slug)} hrefLang={l} className={`rounded-full border px-3 py-1 ${l === lang ? 'border-ink bg-ink text-paper' : 'border-line text-ink-2 hover:border-ink'}`}>
              {l.toUpperCase()}
            </Link>
          ))}
        </div>

        <h2 className={h2}>{u.meaning}</h2>
        {x.meaning.map((p) => (
          <p key={p} className="mt-3 text-[16.5px] leading-relaxed text-ink-2">{p}</p>
        ))}

        <h2 className={h2}>{u.clientWants}</h2>
        <p className="text-[16.5px] leading-relaxed text-ink-2">{x.clientWants}</p>

        <h2 className={h2}>{u.example}</h2>
        <div className="space-y-3">
          {x.example.map((l, i) => (
            <div key={i} className={`max-w-[92%] rounded-2xl px-5 py-3.5 ${l.who === 'client' ? 'bg-them' : 'ml-auto bg-me'}`}>
              <p className="text-[12px] font-semibold uppercase tracking-[.1em] text-ink-3">{l.who === 'client' ? u.client : u.you}</p>
              <p className="mt-1 text-[16.5px] font-medium text-ink">{l.text}</p>
              {l.note && <p className="mt-1 text-[14.5px] text-ink-2">{l.note}</p>}
            </div>
          ))}
        </div>

        <h2 className={h2}>{u.answers}</h2>
        <ul className="space-y-3">
          {x.answers.map((a) => (
            <li key={a.say} className="rounded-xl2 border border-line bg-white px-5 py-4">
              <p className="text-[16.5px] font-semibold text-ink">“{a.say}”</p>
              <p className="mt-1 text-[14.5px] text-ink-2">{a.note}</p>
            </li>
          ))}
        </ul>

        <h2 className={h2}>{u.avoid}</h2>
        <ul className="list-disc space-y-2 pl-5 text-[16px] leading-relaxed text-ink-2">
          {x.avoid.map((a) => <li key={a}>{a}</li>)}
        </ul>

        <Cta lang={lang} />

        <h2 className={h2}>{u.faq}</h2>
        <div className="divide-y divide-line rounded-xl2 border border-line bg-white">
          {x.faq.map((f) => (
            <div key={f.q} className="px-5 py-4">
              <h3 className="text-[16.5px] font-semibold text-ink">{f.q}</h3>
              <p className="mt-1.5 text-[15.5px] leading-relaxed text-ink-2">{f.a}</p>
            </div>
          ))}
        </div>

        {t.related.length > 0 && (
          <>
            <h2 className={h2}>{u.related}</h2>
            <div className="flex flex-wrap gap-2">
              {t.related.map(termBySlug).filter(Boolean).map((r) => (
                <Link key={r!.slug} href={termPath(lang, r!.slug)} className="rounded-full border border-line bg-white px-4 py-2 text-[15px] font-medium hover:border-ink">
                  {r!.term}
                </Link>
              ))}
            </div>
          </>
        )}
        <p className="mt-10 text-[13px] text-ink-3">{u.updated}: {t.updated}</p>
      </main>
      <Footer />
    </>
  )
}

export function IndexPage({ lang }: { lang: GLang }) {
  const u = UI[lang]
  const topics = [...new Set(TERMS.map((t) => t.topic))]
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'DefinedTermSet',
          '@id': `${absolute(termPath(lang))}#set`,
          name: u.glossary,
          description: u.glossarySub,
          inLanguage: lang,
          url: absolute(termPath(lang)),
          hasDefinedTerm: TERMS.map((t) => ({ '@type': 'DefinedTerm', name: t.term, description: t.text[lang].short, url: absolute(termPath(lang, t.slug)) }))
        }}
      />
      <Nav />
      <main className="container-x max-w-3xl py-12 sm:py-16">
        <h1 className="font-display text-[38px] font-extrabold leading-[1.08] tracking-[-0.02em] sm:text-[46px]">{u.glossary}</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-ink-2">{u.glossarySub}</p>
        <div className="mt-5 flex flex-wrap gap-2 text-[13px]">
          {(Object.keys(BASE) as GLang[]).map((l) => (
            <Link key={l} href={termPath(l)} hrefLang={l} className={`rounded-full border px-3 py-1 ${l === lang ? 'border-ink bg-ink text-paper' : 'border-line text-ink-2 hover:border-ink'}`}>
              {l.toUpperCase()}
            </Link>
          ))}
        </div>
        {topics.map((topic) => (
          <section key={topic} className="mt-10">
            <h2 className="mb-3 font-display text-[22px] font-bold">{u[`topics_${topic}`]}</h2>
            <ul className="space-y-3">
              {TERMS.filter((t) => t.topic === topic).map((t) => (
                <li key={t.slug}>
                  <Link href={termPath(lang, t.slug)} className="block rounded-xl2 border border-line bg-white px-5 py-4 hover:border-ink">
                    <span className="text-[18px] font-semibold text-ink">{t.term}</span>
                    <span className="mt-1 block text-[15px] text-ink-2">{t.text[lang].short}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <Cta lang={lang} />
      </main>
      <Footer />
    </>
  )
}

export const termParams = () => TERMS.map((t) => ({ slug: t.slug }))
