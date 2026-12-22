import { ApiError, adminClient, authenticate, corsHeaders, requireEnv, serve } from '../_shared/http.ts'
import { LIMITS } from '../_shared/plans.ts'

// =============================================================================
// POST /agent-chat   (application/json) → text/plain stream of the answer
// {
//   mode:      'ask' | 'brief',
//   question?: string,                                     // required for 'ask'
//   messages?: { role: 'user'|'assistant', text: string }[], // earlier turns, oldest first
//   model:     'gpt' | 'claude',                           // the chat's model picker
//   calls:     AgentCall[],   // picked on the user's PC (src/storage/AgentContext.ts)
//   totalCalls?: number,
//   events?:   { title, start, end, location }[],          // calendar, brief only
//   now:       string,        // the user's local date/time, e.g. "Mon 21 Dec 2026, 09:14"
//   tz?:       string,        // the user's IANA time zone; call dates and events are shown in it
//   nativeLanguage?: string
// }
//
// Minutama Agent chat: questions across all the user's calls, and the daily
// brief. The app keeps calls locally and sends only the few calls a question
// is about; nothing is stored here. The answer cites calls as [n] = calls[n-1].n
// so the app can link each claim to its call. Spec: docs/agent-chat.md.
// =============================================================================

interface AgentCall {
  n?: number
  title?: string
  startedAt?: string
  durationMin?: number
  notes?: string
  decisions?: unknown[]
  actionItems?: { task?: string; person?: string; due?: string | null; done?: boolean }[]
  quotes?: unknown[]
}

const MAX_CONTEXT_CHARS = 40_000

/** The user's IANA time zone from the app ("Europe/Berlin"); UTC if missing or unknown. */
function safeZone(tz: unknown): string {
  const z = String(tz ?? '').slice(0, 64)
  try {
    new Intl.DateTimeFormat('en-GB', { timeZone: z })
    return z || 'UTC'
  } catch {
    return 'UTC'
  }
}

/** "Mon 14 Dec 2026, 16:00" in the user's time zone, so relative dates and times read right. */
function localTime(value: unknown, zone: string, withTime = true): string {
  const d = new Date(typeof value === 'number' ? value : String(value ?? ''))
  if (Number.isNaN(d.getTime())) return String(value ?? '?').slice(0, 40)
  return d.toLocaleString('en-GB', {
    timeZone: zone,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit', hour12: false } : {})
  })
}

const str = (v: unknown, max: number) => String(v ?? '').slice(0, max)

// Weekday words in the languages our users speak (EN, UK, RU, ES, PT, DE), Sunday = 0.
const WEEKDAYS: [RegExp, number][] = (
  [
    ['sun|sunday|domingo|sonntag', 'неділ|воскресен', 0],
    ['mon|monday|lunes|segunda|montag', 'понеділ|понедельн', 1],
    ['tue|tues|tuesday|martes|terça|terca|dienstag', 'вівтор|вторн', 2],
    ['wed|wednesday|miércoles|miercoles|quarta|mittwoch', 'серед|сред', 3],
    ['thu|thurs|thursday|jueves|quinta|donnerstag', 'четвер', 4],
    ['fri|friday|viernes|sexta|freitag', 'п.ятниц|пятниц', 5],
    ['sat|saturday|sábado|sabado|samstag', 'субот|суббот', 6]
  ] as [string, string, number][]
).map(([whole, stem, n]) => [new RegExp(`(?<!\\p{L})(?:(?:${whole})(?!\\p{L})|(?:${stem}))`, 'iu'), n] as [RegExp, number])

/** Calendar day (Y-M-D, UTC-based) of a moment in the user's zone. */
function dayIn(value: number | string, zone: string): Date | null {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return null
  const [y, m, dd] = d.toLocaleDateString('en-CA', { timeZone: zone }).split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, dd))
}

const dayLabel = (d: Date) => d.toLocaleDateString('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })

/**
 * Turn a relative due date said in a call ("tomorrow", "Friday", "до середи") into the real
 * date, counted from the call's date, and say if it has passed. The model is bad at this
 * arithmetic, so it is done here. Unknown wording is returned as said.
 */
function resolveDue(due: string, callStart: unknown, zone: string, today: Date | null): string {
  const said = due.trim()
  const base = callStart ? dayIn(String(callStart), zone) : null
  let date: Date | null = null
  const explicit = new Date(said)
  if (/\d{4}-\d{2}-\d{2}/.test(said) && !Number.isNaN(explicit.getTime())) date = dayIn(said, zone)
  else if (base) {
    if (/(today|сьогодні|сегодня|hoy|hoje|heute)/iu.test(said)) date = base
    else if (/(day after tomorrow|післязавтра|послезавтра|pasado mañana|depois de amanhã|übermorgen)/iu.test(said)) date = new Date(base.getTime() + 2 * 86400000)
    else if (/(tomorrow|завтра|mañana|manana|amanhã|amanha|morgen)/iu.test(said)) date = new Date(base.getTime() + 86400000)
    else {
      const hit = WEEKDAYS.find(([re]) => re.test(said))
      if (hit) {
        // The next such weekday after the call (a call on Friday saying "Friday" means next week's).
        const ahead = (hit[1] - base.getUTCDay() + 7) % 7 || 7
        date = new Date(base.getTime() + ahead * 86400000)
      }
    }
  }
  if (!date) return `due: "${str(said, 40)}"`
  const status = today && date.getTime() < today.getTime() ? ' — OVERDUE' : today && date.getTime() === today.getTime() ? ' — due TODAY' : ''
  return `due: ${dayLabel(date)}${status} (said: "${str(said, 30)}")`
}

/** The question's language when the script makes it clear; null = let the model decide. */
function questionLanguage(q: string): string | null {
  const letters = q.match(/\p{L}/gu) ?? []
  if (letters.length < 3) return null
  const cyr = letters.filter((ch) => /\p{Script=Cyrillic}/u.test(ch)).length
  if (cyr / letters.length > 0.5) return /[іїєґ]/iu.test(q) ? 'Ukrainian' : 'Russian'
  const latin = letters.filter((ch) => /[a-z]/i.test(ch)).length
  // Plain a–z only, with common English words: English. Accented Latin (es, pt, de…) is left to the model.
  if (latin === letters.length && /\b(the|what|did|when|who|how|is|are|do|i|my|we|about|which|with)\b/i.test(q)) return 'English'
  return null
}

function formatCall(c: AgentCall, i: number, zone: string, today: Date | null): string {
  const n = Number.isInteger(c.n) ? c.n : i + 1
  const lines = [`[${n}] ${str(c.title, 200) || 'Call'} — call date: ${localTime(c.startedAt, zone)}${c.durationMin ? `, ${c.durationMin} min` : ''}`]
  const notes = str(c.notes, 6000).trim()
  if (notes) lines.push(`Notes:\n${notes}`)
  const decisions = (Array.isArray(c.decisions) ? c.decisions : []).map((d) => str(d, 300)).filter(Boolean).slice(0, 10)
  if (decisions.length) lines.push(`Decisions:\n${decisions.map((d) => `- ${d}`).join('\n')}`)
  const items = (Array.isArray(c.actionItems) ? c.actionItems : []).filter((a) => a && a.task).slice(0, 15)
  if (items.length) {
    lines.push(
      `Tasks:\n${items
        .map((a) => `- [${a.done ? 'done' : 'open'}] ${str(a.task, 300)}${a.person ? ` (owner: ${str(a.person, 60)})` : ''}${a.due ? ` (${a.done ? `due: "${str(a.due, 40)}"` : resolveDue(String(a.due), c.startedAt, zone, today)})` : ''}`)
        .join('\n')}`
    )
  }
  const quotes = (Array.isArray(c.quotes) ? c.quotes : []).map((q) => str(q, 320)).filter(Boolean).slice(0, 4)
  if (quotes.length) lines.push(`Transcript lines:\n${quotes.map((q) => `> ${q}`).join('\n')}`)
  return lines.join('\n')
}

function systemPrompt(mode: 'ask' | 'brief', native: string | null): string {
  const common = [
    'You are Minutama Agent, the personal assistant of a freelancer. You know their past calls',
    '("Me" = the user, "Them" = the client or other side) only from the CALLS block below.',
    '',
    'Rules:',
    '- Use ONLY the CALLS block (and CALENDAR, if given). Never invent names, prices, dates or promises.',
    '  If the calls do not answer the question, say so in one line and suggest what to search for.',
    '- After every claim that comes from a call, cite it as [n] with that call\'s number, e.g. "€800 per month [2]".',
    '  Cite only numbers that exist in CALLS. Several calls: [1][3].',
    '- Due dates in CALLS are already worked out for you ("due: Tue 15 Dec 2026 — OVERDUE"). Use them as given: write',
    '  the real date, and mark OVERDUE tasks as **overdue since <date>**. Never recompute dates yourself.',
    '- Times: use the times exactly as given (they are already the user\'s local time). Never convert or add "UTC".',
    '- Write tasks naturally from the user\'s side: "You send the contract to Anna", "Anna sends you the brand guide".',
    '  Never write "Me" or "to Me".',
    '- Short and scannable: plain sentences and "-" bullets, **bold** for key facts. No headings above level ###, no tables.',
    mode === 'brief'
      ? `- Write the whole brief, section headings included, in ${native ?? 'English'}. Keep names, amounts and quotes as they were said.`
      : '- Answer in the language the QUESTION is written in, even if the calls or earlier answers are in another language.'
  ]
  if (mode === 'brief') {
    return [
      ...common,
      '',
      'Task: write the user\'s DAILY BRIEF for today.',
      `Use these four headings, translated into ${native ?? 'English'} and nothing else in the heading line:`,
      '### Today / ### This week / ### Open promises / ### Waiting on others. Skip a heading that would be empty.',
      'What goes where (do not copy these descriptions):',
      '- Today: calendar events with their local time (no [n] for calendar events), tasks due today, and every OVERDUE task.',
      '- This week: open tasks due in the next 7 days that are not overdue.',
      '- Open promises: the user\'s own open tasks with no date or later than 7 days.',
      '- Waiting on others: what other people promised the user and have not done (not overdue).',
      'Each task appears under ONE heading only. One line per item, ending with its citation, exactly like:',
      '"- You send the contract to Anna — due Fri 25 Dec 2026 [1]".',
      'If there is nothing at all, say that in one friendly line.'
    ].join('\n')
  }
  return [...common, '', 'Answer the user\'s question about their calls. Start with the answer itself, no greeting.'].join('\n')
}

/** Text deltas from an OpenAI or Anthropic SSE stream → plain-text stream. */
function textStream(body: ReadableStream<Uint8Array>, pick: (event: unknown) => string): ReadableStream<Uint8Array> {
  const upstream = body.getReader()
  const enc = new TextEncoder()
  const dec = new TextDecoder()
  let buf = ''
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      for (;;) {
        const { value, done } = await upstream.read()
        if (done) {
          controller.close()
          return
        }
        buf += dec.decode(value, { stream: true })
        const lines = buf.split('\n')
        buf = lines.pop() ?? ''
        let out = ''
        for (const l of lines) {
          if (!l.startsWith('data: ') || l.includes('[DONE]')) continue
          try {
            out += pick(JSON.parse(l.slice(6)))
          } catch {
            /* partial line */
          }
        }
        if (out) {
          controller.enqueue(enc.encode(out))
          return
        }
      }
    },
    cancel() {
      void upstream.cancel()
    }
  })
}

serve(async (req) => {
  const auth = await authenticate(req)
  let body: {
    mode?: string
    question?: string
    messages?: { role?: string; text?: string }[]
    model?: string
    calls?: AgentCall[]
    totalCalls?: number
    events?: { title?: string; start?: number; end?: number; location?: string }[]
    now?: string
    tz?: string
    nativeLanguage?: string
  }
  try {
    body = await req.json()
  } catch {
    throw new ApiError(400, 'bad_request', 'Expected JSON body.')
  }
  const mode = body.mode === 'brief' ? 'brief' : 'ask'
  const question = str(body.question, 2000).trim()
  if (mode === 'ask' && !question) throw new ApiError(400, 'bad_request', 'question is required.')
  // Claude only once its key is on the server; until then GPT answers (the model name is shown under the answer).
  const choice = body.model === 'claude' && Deno.env.get('ANTHROPIC_API_KEY') ? 'claude' : 'gpt'
  const native = str(body.nativeLanguage, 40).trim() || null

  const calls = (Array.isArray(body.calls) ? body.calls : []).slice(0, 30)
  const zone = safeZone(body.tz)
  const today = dayIn(Date.now(), zone)
  let context = calls.map((c, i) => formatCall(c, i, zone, today)).join('\n\n')
  if (context.length > MAX_CONTEXT_CHARS) context = `${context.slice(0, MAX_CONTEXT_CHARS)}\n…(cut)`
  const events = (Array.isArray(body.events) ? body.events : [])
    .slice(0, 20)
    .map((e) => `- ${str(e.title, 200)} — ${e.start ? localTime(Number(e.start), zone) : '?'}${e.location ? ` (${str(e.location, 120)})` : ''}`)
    .join('\n')
  const history = (Array.isArray(body.messages) ? body.messages : [])
    .filter((m) => m && typeof m.text === 'string' && m.text.trim())
    .slice(-6)
    .map((m) => ({ role: m.role === 'assistant' ? ('assistant' as const) : ('user' as const), content: String(m.text).slice(0, 3000) }))

  // One counter for questions and briefs, both models (try_use_daily is atomic).
  // Test accounts (secret AGENT_TEST_USERS = comma-separated user ids) are not limited.
  const testUsers = (Deno.env.get('AGENT_TEST_USERS') ?? '').split(',').map((x) => x.trim()).filter(Boolean)
  const cap = testUsers.includes(auth.userId) ? 100_000 : auth.limits.agentQuestionsPerDay
  const { data: allowed, error } = await adminClient().rpc('try_use_daily', { p_user: auth.userId, p_kind: 'agent-chat', p_cap: cap })
  if (error) throw new Error(`try_use_daily failed: ${error.message}`)
  if (!allowed) {
    throw new ApiError(
      402,
      'agent_quota',
      auth.limits.proFeatures
        ? `You asked ${cap} questions today — the daily limit. It resets at midnight UTC.`
        : `Free includes ${cap} agent questions a day. Pro gives you ${LIMITS.pro.agentQuestionsPerDay}.`
    )
  }

  const envModel = Deno.env.get(choice === 'claude' ? `AGENT_CLAUDE_MODEL_${auth.limits.tier.toUpperCase()}` : `AGENT_GPT_MODEL_${auth.limits.tier.toUpperCase()}`)
  const model = envModel || auth.limits.agentModels[choice]

  const system = systemPrompt(mode, native)
  const user =
    `TODAY: ${str(body.now, 80) || localTime(Date.now(), zone)} (time zone ${zone}; all dates and times below are in this zone)\n` +
    `The user has ${Number(body.totalCalls) || calls.length} calls in total; these ${calls.length} were picked for this question.\n\n` +
    (mode === 'brief' ? `CALENDAR (next 24 h):\n${events || '(no calendar connected or no events)'}\n\n` : '') +
    `CALLS:\n${context || '(no calls yet)'}\n\n` +
    (mode === 'brief'
      ? `Write my daily brief in ${native ?? 'English'} (headings too).`
      : `QUESTION: ${question}\n\n(Reply in ${questionLanguage(question) ?? 'the same language as the QUESTION above'}. End every line that uses a call with its [n].)`)
  const messages = [...history, { role: 'user' as const, content: user }]

  console.log('[agent-chat]', auth.userId, mode, model, 'calls', calls.length, 'chars', user.length)

  let res: Response
  if (choice === 'claude') {
    res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': requireEnv('ANTHROPIC_API_KEY'),
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json'
      },
      body: JSON.stringify({ model, max_tokens: 900, stream: true, system, messages })
    })
  } else {
    res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${requireEnv('OPENAI_API_KEY')}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, temperature: 0.2, max_tokens: 900, stream: true, messages: [{ role: 'system', content: system }, ...messages] })
    })
  }
  if (!res.ok || !res.body) {
    console.error('[agent-chat] provider error', choice, res.status, (await res.text()).slice(0, 300))
    throw new ApiError(502, 'ai_failed', 'AI could not answer right now. Try again or switch the model.')
  }

  const pick =
    choice === 'claude'
      ? (e: unknown) => {
          const ev = e as { type?: string; delta?: { type?: string; text?: string } }
          return ev.type === 'content_block_delta' && ev.delta?.type === 'text_delta' ? ev.delta.text ?? '' : ''
        }
      : (e: unknown) => (e as { choices?: { delta?: { content?: string } }[] }).choices?.[0]?.delta?.content ?? ''

  return new Response(textStream(res.body, pick), {
    headers: { ...corsHeaders, 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Agent-Model': model, 'Access-Control-Expose-Headers': 'X-Agent-Model' }
  })
})
