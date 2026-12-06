// Client English glossary: one entry per word or phrase clients use on calls.
// Each entry is written natively in three languages. Pages:
//   /glossary/<slug>   /es/glossary/<slug>   /pt/glossary/<slug>  (see lib/locales.ts)
// The SEO agent adds entries (one file per term in ./terms, listed in ./index.ts).

export type GLang = import('@/lib/locales').Locale

export interface TermText {
  /** Search title without the brand, ≤ 52 characters. e.g. "What does net 30 mean? Meaning and examples" */
  title: string
  /** Meta description, 140–160 characters. */
  description: string
  /** One-sentence answer shown first (also the FAQ answer for "What does X mean?"). */
  short: string
  /** Plain explanation, 2–4 short paragraphs. */
  meaning: string[]
  /** What the client usually wants when they say it on a call. */
  clientWants: string
  /** A short call: lines of the client and of you. Client lines stay in English in every language. */
  example: { who: 'client' | 'you'; text: string; note?: string }[]
  /** Good things to answer, in English (what you would say), each with a note in the page language. */
  answers: { say: string; note: string }[]
  /** Mistakes to avoid. */
  avoid: string[]
  /** Extra questions people ask (FAQ). */
  faq: { q: string; a: string }[]
}

export interface GlossaryTerm {
  slug: string
  /** The word as clients say it, e.g. "net 30". */
  term: string
  /** Topic, for grouping on the index page. */
  topic: 'money' | 'time' | 'scope' | 'meetings' | 'tech' | 'marketing'
  related: string[]
  /** Date the content was last checked (YYYY-MM-DD). */
  updated: string
  text: Record<GLang, TermText>
}
