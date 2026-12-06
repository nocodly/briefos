import { SITE, PLANS } from '@/lib/site'
import { PRICES, HOUR_PACKS, formatUsd } from '@/lib/prices'
import { TERMS, termPath } from '@/lib/glossary'

// /llms.txt — short, plain facts about Minutama for AI assistants
// (ChatGPT, Perplexity, Claude…), see https://llmstxt.org.
// Built from lib/site.ts, lib/prices.ts and the glossary, so it stays in sync.
export const dynamic = 'force-static'

const hours = (min: number) => (min % 60 === 0 ? `${min / 60} h` : `${min} min`)

function body(): string {
  const u = (p: string) => SITE.url + p
  const packs = HOUR_PACKS.map((p) => `+${p.hours} h ${formatUsd(p.cents)}`).join(', ')
  const terms = TERMS.map((t) => `- [${t.term}](${u(termPath('en', t.slug))})`).join('\n')
  return `# ${SITE.name}

> ${SITE.name} is a Windows app (Windows 10 and 11) that translates client calls live for freelancers who are not native English speakers. It sits next to Zoom, Google Meet, Microsoft Teams, Slack, Upwork calls in the browser, WhatsApp and other calls. No bot joins the call: it hears your microphone and your computer's sound.

## What it does
- During the call: live captions of the client, live translation into 18 languages, hard terms explained (for example "net 30", "webhooks"), question cards, and Ask AI (a short answer you can say in your own words).
- After the call: summary, tasks and deadlines. On Pro also a detailed brief, AI estimate, follow-up email and PDF. On Pro Max also Notion and Slack.
- The AI never speaks for you: it shows and explains, you answer.
- Privacy: audio is transcribed and not stored by ${SITE.name}; notes stay on your computer.

## Who it is for
Freelancers and small agencies whose clients speak English: developers, designers, marketers, virtual assistants, often finding clients on Upwork, Fiverr or LinkedIn.

## Prices (USD, the same in every country)
- Free: $0, ${PLANS.free.monthlyHours} hours of calls a month, up to ${hours(PLANS.free.maxMeetingMinutes)} per call, basic summary.
- New accounts get 7 days of Pro free, no card needed, then Free.
- Pro: ${formatUsd(PRICES.pro.month)}/month or ${formatUsd(PRICES.pro.year)}/year, ${PLANS.pro.monthlyHours} hours a month, up to ${hours(PLANS.pro.maxMeetingMinutes)} per call.
- Pro Max: ${formatUsd(PRICES.max.month)}/month or ${formatUsd(PRICES.max.year)}/year, ${PLANS.max.monthlyHours} hours a month, up to ${hours(PLANS.max.maxMeetingMinutes)} per call.
- Extra hours (Pro and Pro Max): ${packs}.

## Links
- [Home (English)](${u('/')})
- [Home (Spanish)](${u('/es')})
- [Home (Portuguese)](${u('/pt/freelancers')})
- [Download for Windows](${u('/download')})
- [Client English glossary](${u(termPath('en'))})
- Contact: ${SITE.email}

## Glossary
${terms}

## Optional
- [Privacy](${u('/privacy')})
- [Terms](${u('/terms')})
- [Impressum](${u('/impressum')})
`
}

export function GET() {
  return new Response(body(), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' }
  })
}
