import { SITE } from '@/lib/site'
import { LOCALES, LOCALE_CODES, hreflang } from '@/lib/locales'
import type { GLang, GlossaryTerm } from './types'
import { eta } from './terms/eta'
import { net30 } from './terms/net-30'
import { scopeCreep } from './terms/scope-creep'
import { ballpark } from './terms/ballpark'
import { bandwidth } from './terms/bandwidth'
import { circleBack } from './terms/circle-back'
import { deliverables } from './terms/deliverables'
import { retainer } from './terms/retainer'
import { eod } from './terms/eod'
import { milestone } from './terms/milestone'
import { touchBase } from './terms/touch-base'
import { kickoff } from './terms/kickoff'
import { changeRequest } from './terms/change-request'
import { outOfScope } from './terms/out-of-scope'
import { signOff } from './terms/sign-off'

export type { GLang, GlossaryTerm } from './types'

/** All published terms. Add a new term: write ./terms/<slug>.ts and list it here. */
export const TERMS: GlossaryTerm[] = [net30, eta, scopeCreep, ballpark, bandwidth, circleBack, deliverables, retainer, eod, milestone, touchBase, kickoff, changeRequest, outOfScope, signOff]

export const BASE = Object.fromEntries(LOCALE_CODES.map((l) => [l, `${LOCALES[l].prefix}/glossary`])) as Record<GLang, string>

export const termPath = (lang: GLang, slug?: string) => (slug ? `${BASE[lang]}/${slug}` : BASE[lang])
export const termBySlug = (slug: string) => TERMS.find((t) => t.slug === slug)
export const absolute = (path: string) => SITE.url + path

/** Page language links (hreflang) for a term, or for the index when no slug. */
export const termLanguages = (slug?: string) => hreflang((l) => termPath(l, slug))

export const UI: Record<GLang, Record<string, string>> = {
  en: {
    glossary: 'Client English glossary',
    glossaryTitle: 'Client English glossary for freelancers',
    glossaryDesc: 'Words clients use on calls, like net 30, ETA or scope creep, explained simply: what they mean, what the client wants and what to answer.',
    glossarySub: 'Words and phrases clients use on calls, explained simply, with what to answer.',
    meaning: 'What it means',
    clientWants: 'What the client wants',
    example: 'Example from a call',
    client: 'Client',
    you: 'You',
    answers: 'What to answer',
    avoid: 'Avoid',
    faq: 'Questions',
    related: 'Related words',
    updated: 'Updated',
    ctaTitle: 'Hear words like this live, explained in your language',
    ctaText: 'Minutama translates your client calls in real time and explains hard terms the moment the client says them. No bot joins the call.',
    ctaButton: 'Download free for Windows',
    trial: 'First 7 days: Pro for free',
    home: 'Home',
    topics_money: 'Money and payments',
    topics_time: 'Time and deadlines',
    topics_scope: 'Scope and changes',
    topics_meetings: 'Meetings',
    topics_tech: 'Tech',
    topics_marketing: 'Marketing'
  },
  es: {
    glossary: 'Glosario de inglés con clientes',
    glossaryTitle: 'Glosario de inglés para freelancers',
    glossaryDesc: 'Palabras que usan los clientes en las llamadas, como net 30, ETA o scope creep, explicadas fácil: qué significan, qué quiere el cliente y qué responder.',
    glossarySub: 'Palabras y frases que usan los clientes en las llamadas, explicadas fácil y con qué responder.',
    meaning: 'Qué significa',
    clientWants: 'Qué quiere el cliente',
    example: 'Ejemplo de una llamada',
    client: 'Cliente',
    you: 'Tú',
    answers: 'Qué responder',
    avoid: 'Evita',
    faq: 'Preguntas',
    related: 'Palabras relacionadas',
    updated: 'Actualizado',
    ctaTitle: 'Entiende estas palabras en vivo, en tu idioma',
    ctaText: 'Minutama traduce tus llamadas con clientes en tiempo real y explica los términos difíciles en el momento en que el cliente los dice. Ningún bot entra en la llamada.',
    ctaButton: 'Descargar gratis para Windows',
    trial: 'Primeros 7 días: Pro gratis',
    home: 'Inicio',
    topics_money: 'Dinero y pagos',
    topics_time: 'Tiempo y plazos',
    topics_scope: 'Alcance y cambios',
    topics_meetings: 'Reuniones',
    topics_tech: 'Tecnología',
    topics_marketing: 'Marketing'
  },
  pt: {
    glossary: 'Glossário de inglês com clientes',
    glossaryTitle: 'Glossário de inglês para freelancers',
    glossaryDesc: 'Palavras que os clientes usam nas chamadas, como net 30, ETA ou scope creep, explicadas de forma simples: o que significam e o que responder.',
    glossarySub: 'Palavras e frases que os clientes usam nas chamadas, explicadas de forma simples e com o que responder.',
    meaning: 'O que significa',
    clientWants: 'O que o cliente quer',
    example: 'Exemplo de uma chamada',
    client: 'Cliente',
    you: 'Você',
    answers: 'O que responder',
    avoid: 'Evite',
    faq: 'Perguntas',
    related: 'Palavras relacionadas',
    updated: 'Atualizado',
    ctaTitle: 'Entenda essas palavras ao vivo, no seu idioma',
    ctaText: 'O Minutama traduz suas chamadas com clientes em tempo real e explica termos difíceis no momento em que o cliente fala. Nenhum bot entra na chamada.',
    ctaButton: 'Baixar grátis para Windows',
    trial: 'Primeiros 7 dias: Pro grátis',
    home: 'Início',
    topics_money: 'Dinheiro e pagamentos',
    topics_time: 'Tempo e prazos',
    topics_scope: 'Escopo e mudanças',
    topics_meetings: 'Reuniões',
    topics_tech: 'Tecnologia',
    topics_marketing: 'Marketing'
  }
}

export const HOME = Object.fromEntries(LOCALE_CODES.map((l) => [l, LOCALES[l].home])) as Record<GLang, string>
