import { ApiError, requireEnv } from './http.ts'

// The fact-sheet maker shared by /profile-facts (the app) and /card-eval (agents' tests).

const MODEL = Deno.env.get('PROFILE_MODEL') ?? 'gpt-4.1'
export const MAX_IN = 30_000
const MAX_OUT = 3_500

const SYSTEM = [
  'You turn a person\'s self-description (CV, projects, notes, stories) into a compact FACT SHEET that an',
  'assistant will use during live calls and job interviews to suggest what they can say.',
  '',
  'Rules:',
  '- English, plain text, max 3,000 characters. Short lines starting with "- ", grouped under these',
  '  headings (skip a heading if there is nothing for it): WHO I AM, PROJECTS & RESULTS, EXPERIENCE,',
  '  SKILLS & STACK, STORIES (challenge → action → result), EDUCATION, RATES & AVAILABILITY, OTHER.',
  '- Keep EVERY number, name, date, metric and result exactly as written. Put each fact under the project',
  '  or job it belongs to ("Silver Bird: ~100 new registrations/week"). Never move a fact to another project.',
  '- Never add, guess or round anything. No adjectives that are not in the text ("successful", "large").',
  '- If the text is in another language, translate the facts to English but keep names as written.',
  '- Most important facts first inside each heading: numbers, scale, results, own role.',
  '- No intro, no closing words — only the fact sheet.'
].join('\n')

export async function makeFacts(profile: string): Promise<string> {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${requireEnv('OPENAI_API_KEY')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0,
      max_tokens: 1_200,
      messages: [
        { role: 'system', content: SYSTEM },
        { role: 'user', content: profile }
      ]
    })
  })
  if (!res.ok) {
    console.error('[profile-facts] openai error', res.status, (await res.text()).slice(0, 300))
    throw new ApiError(502, 'ai_failed', 'Could not prepare your facts right now. Please try again.')
  }
  const out = (await res.json()) as { choices?: { message?: { content?: string } }[] }
  const facts = String(out.choices?.[0]?.message?.content ?? '').trim().slice(0, MAX_OUT)
  if (!facts) throw new ApiError(502, 'ai_failed', 'Could not prepare your facts right now. Please try again.')
  return facts
}
