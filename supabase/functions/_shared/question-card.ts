import { ApiError, requireEnv } from './http.ts'

// =============================================================================
// The question card brain, shared by /suggest-reply (live calls) and /card-eval
// (agents' test runs on saved transcripts). See suggest-reply for the fields.
// =============================================================================

// gpt-4.1: finds the buried question and keeps facts with the right project far better than
// gpt-4o-mini, at about the same speed (~2.5 s). Set HINTS_MODEL to switch back.
const MODEL = Deno.env.get('HINTS_MODEL') ?? 'gpt-4.1'
export const MAX_LINES = 30
const MAX_CHARS = 6_000
const MIN_CONFIDENCE = 0.55

export interface Line {
  speaker: 'me' | 'them'
  text: string
}

export interface CardInput {
  lines: Line[]
  notes?: string
  context?: string
  native?: string | null
  answerHint: boolean
  /** Test runs only (card-eval): try another model. */
  model?: string
}

export function systemPrompt(native: string | null, answerHint: boolean): string {
  const lang = native ?? 'English'
  return [
    'You help a non-native speaker during a live call (often a client call or a job interview).',
    '"Me" is the user; "Them" is the other person, who may speak fast, long and without pauses.',
    'Look at THEIR LATEST TURN: all "Them" lines after the last real "Me" answer (ignore short',
    '"Me" fillers like "yes", "okay"). The question is often buried in the middle of a long turn,',
    'split over lines, or wrapped in small talk ("so just talk to me about…", "what\'s the volume?").',
    'Decide whether they asked "Me" something or asked for something that needs an answer.',
    'Requests ARE questions: "tell me about…", "talk me through…", "remind me where you are…",',
    '"can you…", "walk me through…" — give them a card with high confidence.',
    'In tech talk "production" / "in prod" means live use by real users (not manufacturing),',
    '"at scale" means with many users or much data, "exit" means selling a company.',
    '',
    'Rules (keep every field short — the user reads it in 2 seconds while they keep talking):',
    `- "gist": what they really ask, in ${lang}, plain words, max 14 words, starting with the question`,
    '  itself (no "He asks"). Merge the parts of a long turn into one clear question.',
    `- "wants": what they want to hear to be satisfied, in ${lang}, max 10 words (e.g. "concrete`,
    '  numbers: users, requests, data volume", "a yes/no and a date", "one real example").',
    `- "parts": if they asked about 2–3 DIFFERENT topics in one turn, list each as a short item in ${lang}`,
    '  (max 8 words each), in the order asked; otherwise []. "A or B?" is one question, not two parts.',
    '- "clarify": one short, polite question in the SAME LANGUAGE AS THEIR LINES (usually English;',
    `  never ${lang} unless they speak it) that the user can say back to confirm the meaning, e.g.`,
    '  "Just to make sure — you mean how many users it has in production?".',
    '- "question": their exact key sentence (fix only obvious transcription typos), max 200 chars.',
    native
      ? `- "translation": translate that exact sentence into ${native}. If it is already in ${native}, null.`
      : '- "translation": null.',
    '- "term" / "termExplanation": if the question contains one technical or business term a non-native',
    `  speaker may not know (e.g. "SOW", "net 30", "exit", "at scale"), name it and explain it in one short line in ${lang}.`,
    '  Otherwise both null. Use the background below to pick the right meaning.',
    answerHint
      ? `- "answer": 2–3 short points to say, in ${lang}, separated by " • ", max 12 words each. The first point` +
        ' answers the question directly (if they want numbers, a number first). Each point is a concrete fact' +
        ' with the name of the project it belongs to (e.g. "Silver Bird: ~100 нових реєстрацій щотижня").' +
        ' Use ONLY facts from the background, "About me", notes and transcript, and never move a fact to another' +
        ' project. Never invent numbers, names, places, prices, dates, customers or promises: if it is not written' +
        ' there, do not say it (no "users pay", no location, no features you guess). No filler ("can give more details").' +
        ' If the needed fact is unknown, say what kind of fact to give (e.g. "назви реальну кількість користувачів").'
      : '- Do NOT write an answer. Return "answer": null.',
    '- "concern": only if in their latest turn they SAY they doubt "Me" or are not convinced (e.g. "I\'m not',
    '  hearing that from you", "my concern is", "not quite right for", "I\'m not sure you have…"). General',
    '  requirements ("they need people who…") alone are not a concern. Say in ' + lang + ' what worries them,',
    '  addressed to the user ("you"), max 12 words. Otherwise null. "concernFix": what to say right now,',
    '  max 12 words in ' + lang + ', using a real fact from "About me" if there is one.',
    '  A concern may come without a question; then return question null and only the concern fields.',
    '- "confidence": 0–1, how sure you are this is a real question to "Me" and you got its meaning right.',
    '- If there is no open question and no concern, return {"question": null}.',
    '',
    'JSON only: {"question": string|null, "gist": string|null, "wants": string|null, "parts": string[],',
    ' "clarify": string|null, "translation": string|null, "term": string|null, "termExplanation": string|null,',
    ' "answer": string|null, "concern": string|null, "concernFix": string|null, "confidence": number}'
  ].join('\n')
}

/** Reads the latest turn; returns the card fields or { question: null } (maybe with a concern). */
export async function readCard(input: CardInput): Promise<Record<string, unknown>> {
  const { native = null, answerHint } = input
  const lines = input.lines.filter((l) => l && typeof l.text === 'string' && l.text.trim()).slice(-MAX_LINES)
  if (!lines.some((l) => l.speaker === 'them')) return { question: null }
  const transcript = lines
    .map((l) => `${l.speaker === 'me' ? 'Me' : 'Them'}: ${l.text.trim()}`)
    .join('\n')
    .slice(-MAX_CHARS)
  const notes = String(input.notes ?? '').slice(0, 3_000)
  const context = String(input.context ?? '').slice(0, 10_000)

  const t0 = Date.now()
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${requireEnv('OPENAI_API_KEY')}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: input.model || MODEL,
      temperature: 0.1,
      max_tokens: 520,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt(native, answerHint) },
        {
          role: 'user',
          content:
            `BACKGROUND (job post, proposal, stack — may be empty):\n${context || '(none)'}\n\n` +
            `MY NOTES:\n${notes || '(none)'}\n\nTRANSCRIPT (latest last):\n${transcript}`
        }
      ]
    })
  })
  if (!res.ok) {
    console.error('[question-card] openai error', res.status, (await res.text()).slice(0, 300))
    throw new ApiError(502, 'ai_failed', 'Could not read the question right now.')
  }
  const completion = (await res.json()) as { choices?: { message?: { content?: string } }[] }
  let p: {
    question?: string | null
    gist?: string | null
    wants?: string | null
    parts?: unknown
    clarify?: string | null
    translation?: string | null
    term?: string | null
    termExplanation?: string | null
    answer?: string | null
    concern?: string | null
    concernFix?: string | null
    confidence?: number
  } = {}
  try {
    p = JSON.parse(completion.choices?.[0]?.message?.content ?? '{}')
  } catch {
    return { question: null }
  }
  const str = (v: unknown, n: number) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, n) : null)
  const confidence = typeof p.confidence === 'number' ? p.confidence : 0.7
  const concern = str(p.concern, 160)
  const concernFix = concern ? str(p.concernFix, 160) : null
  console.log('[question-card] ai ms', Date.now() - t0, 'confidence', confidence, concern ? 'concern' : '')
  // A wrong card is worse than a missing one.
  if (!p.question || confidence < MIN_CONFIDENCE) {
    return concern ? { question: null, concern, concernFix, aiMs: Date.now() - t0 } : { question: null }
  }

  const parts = Array.isArray(p.parts)
    ? p.parts.map((x) => str(x, 90)).filter((x): x is string => Boolean(x)).slice(0, 4)
    : []
  return {
    question: String(p.question).slice(0, 300),
    gist: str(p.gist, 160),
    wants: str(p.wants, 120),
    parts: parts.length > 1 ? parts : [],
    clarify: str(p.clarify, 200),
    translation: str(p.translation, 400),
    term: str(p.term, 60),
    termExplanation: p.term ? str(p.termExplanation, 240) : null,
    answer: answerHint ? str(p.answer, 500) : null,
    concern,
    concernFix,
    confidence,
    aiMs: Date.now() - t0
  }
}
