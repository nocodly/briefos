// =============================================================================
// Agent chat retrieval — picks the calls a question is about, on this computer.
//
// Nothing here talks to a server. Given a question it:
//   1. turns the words into an FTS5 prefix query (so "Анною" still finds "Анна")
//      and scores calls by transcript hits;
//   2. scores calls by the same words in their title, AI notes and tasks;
//   3. boosts calls inside a time window named in the question
//      ("today", "this week", "минулого тижня" …) and recent calls a little;
//   4. returns the top calls with trimmed notes + matching transcript lines,
//      inside a fixed character budget, so a question costs about the same
//      whether the user has 5 calls or 500.
// The server only sees this compact context, never the whole database.
// See docs/agent-chat.md for the spec.
// =============================================================================

export interface AgentCallRow {
  id: string
  title: string
  started_at: string
  duration_s: number | null
  enhanced_notes: string | null
  user_notes: string | null
  tldr: string | null
  decisions: string | null
  action_items: string | null
}

export interface AgentCall {
  /** 1-based number the AI cites as [n]. */
  n: number
  id: string
  title: string
  startedAt: string
  durationMin: number
  notes: string
  decisions: string[]
  actionItems: { task: string; person: string; due: string | null; done: boolean }[]
  /** Transcript lines that matched the question. */
  quotes: string[]
}

export interface AgentContext {
  calls: AgentCall[]
  /** Calls the user has in total (so the AI can say "I looked at 6 of 48"). */
  totalCalls: number
  /** Time window found in the question, if any (ISO, local midnight based). */
  window: { from: string; to: string; label: string } | null
}

const STOP = new Set(
  (
    'the and for with what when where who whom why how did does do was were are is has have had ' +
    'that this these those from about into our your my his her their they them you me i we ' +
    'please tell show give list any all can could would should will just also there here than then ' +
    'call calls meeting meetings ' +
    'що як коли де хто чому який яка яке які про для від при над під через щодо мені мене мій моя моє мої ' +
    'ми ви він вона вони його її їх наш наша наше наші ваш ваша це цей ця ці той та ті там тут вже ще ' +
    'було були був була буде будуть є так ні або але і й та чи дзвінок дзвінку дзвінки дзвінків зустріч зустрічі ' +
    'что как когда где кто почему какой какая какое какие про для при над под через мне меня мой моя мое мои ' +
    'мы вы он она они его ее их наш ваш это этот эта эти тот там тут уже еще было были был была будет есть ' +
    'нет или но звонок звонке звонки встреча встрече'
  ).split(/\s+/)
)

/** Words worth searching for, lower-cased, without stop words. */
export function keywords(question: string): string[] {
  const words = question.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []
  const out: string[] = []
  for (const w of words) {
    if (w.length < 3 || STOP.has(w) || /^\d+$/.test(w)) continue
    if (!out.includes(w)) out.push(w)
  }
  return out.slice(0, 12)
}

/** Stem-ish prefix: drop the inflected ending of longer words. */
export function prefixOf(word: string): string {
  // Ukrainian / Russian change the ending (Анна → Анною, ціна → ціну), so cut it.
  if (word.length <= 3) return word
  if (word.length <= 6) return word.slice(0, word.length - (word.length >= 5 ? 2 : 1))
  return word.slice(0, word.length - 3)
}

/** FTS5 query: any prefix, each one quoted so punctuation can't break the syntax. */
export function ftsQuery(words: string[]): string | null {
  const parts = words.map((w) => `"${prefixOf(w).replace(/"/g, '')}"*`)
  return parts.length ? parts.join(' OR ') : null
}

function startOfDay(d: Date): Date {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

function addDays(d: Date, n: number): Date {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}

/** Monday 00:00 of the week that contains d. */
function startOfWeek(d: Date): Date {
  const x = startOfDay(d)
  return addDays(x, -((x.getDay() + 6) % 7))
}

/** A time window named in the question (EN / UK / RU), or null. */
export function timeWindow(question: string, now = new Date()): AgentContext['window'] {
  const q = question.toLowerCase()
  const mk = (from: Date, to: Date, label: string) => ({ from: from.toISOString(), to: to.toISOString(), label })
  const today = startOfDay(now)
  if (/\b(yesterday)\b|вчора|вчера/.test(q)) return mk(addDays(today, -1), today, 'yesterday')
  if (/\btoday\b|сьогодні|сегодня/.test(q)) return mk(today, addDays(today, 1), 'today')
  if (/\blast week\b|минулого тижня|минулому тижні|прошлой неделе|прошлую неделю/.test(q)) {
    const w = startOfWeek(now)
    return mk(addDays(w, -7), w, 'last week')
  }
  if (/\bthis week\b|цього тижня|цьому тижні|на тижні|этой неделе|эту неделю/.test(q)) {
    return mk(startOfWeek(now), addDays(startOfWeek(now), 7), 'this week')
  }
  if (/\blast month\b|минулого місяця|минулому місяці|прошлом месяце/.test(q)) {
    const m = new Date(now.getFullYear(), now.getMonth(), 1)
    return mk(new Date(now.getFullYear(), now.getMonth() - 1, 1), m, 'last month')
  }
  if (/\bthis month\b|цього місяця|цьому місяці|этом месяце/.test(q)) {
    return mk(new Date(now.getFullYear(), now.getMonth(), 1), new Date(now.getFullYear(), now.getMonth() + 1, 1), 'this month')
  }
  return null
}

const parse = <T>(raw: string | null, fallback: T): T => {
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export interface RankInput {
  question: string
  rows: AgentCallRow[]
  /** meeting_id → { hits, quotes } from the transcript FTS query. */
  fts: Map<string, { hits: number; quotes: string[] }>
  /** meeting_id::task → done */
  done: Map<string, boolean>
  now?: Date
  maxCalls?: number
  /** Total characters of notes + quotes across all calls. */
  budget?: number
  /** Keep every row (daily brief): no scoring cut-off. */
  keepAll?: boolean
}

/** Score the calls and build the compact context. Pure: easy to test. */
export function rankCalls(input: RankInput): AgentContext {
  const now = input.now ?? new Date()
  const maxCalls = input.maxCalls ?? 8
  const budget = input.budget ?? 24_000
  const words = keywords(input.question)
  const prefixes = words.map(prefixOf)
  const window = timeWindow(input.question, now)
  const wFrom = window ? Date.parse(window.from) : 0
  const wTo = window ? Date.parse(window.to) : 0
  // "What did I promise?", "що я обіцяв", "open tasks": calls with open tasks count.
  const aboutTasks = /promis|task|to-?do|commit|deadline|обіця|задач|дедлайн|зроби|обещ|сделать/i.test(input.question)
  const hasOpen = (r: AgentCallRow) =>
    parse<{ task?: string }[]>(r.action_items, []).some((a) => a?.task && !input.done.get(`${r.id}::${a.task}`))

  const scored = input.rows.map((r) => {
    const hay = `${r.title}\n${r.tldr ?? ''}\n${r.enhanced_notes ?? ''}\n${r.user_notes ?? ''}\n${r.action_items ?? ''}`.toLowerCase()
    let text = 0
    for (const p of prefixes) {
      if (!p) continue
      let i = hay.indexOf(p)
      let n = 0
      while (i >= 0 && n < 5) {
        n++
        i = hay.indexOf(p, i + p.length)
      }
      text += n
    }
    const titleHit = prefixes.some((p) => r.title.toLowerCase().includes(p)) ? 3 : 0
    const f = input.fts.get(r.id)
    const ftsScore = f ? 2 + Math.min(f.hits, 8) * 0.5 : 0
    const t = Date.parse(r.started_at)
    const inWindow = window && t >= wFrom && t < wTo ? 10 : 0
    const ageDays = Math.max(0, (now.getTime() - t) / 86_400_000)
    const recency = Math.max(0, 1.5 - ageDays / 10)
    const openTasks = aboutTasks && hasOpen(r) ? 4 : 0
    const relevance = text * 1.5 + titleHit + ftsScore + inWindow + openTasks
    return { r, relevance, score: relevance + recency }
  })

  let picked = scored.filter((s) => input.keepAll || s.relevance > 0).sort((a, b) => b.score - a.score).slice(0, maxCalls)
  // A window ("this week") scores the calls inside it, so they are picked above.
  // Nothing matched at all ("summarize my last call"): the most recent calls.
  if (picked.length === 0) {
    picked = [...scored].sort((a, b) => Date.parse(b.r.started_at) - Date.parse(a.r.started_at)).slice(0, 5)
  }
  // Newest first reads naturally in the prompt and in the source chips.
  picked.sort((a, b) => Date.parse(b.r.started_at) - Date.parse(a.r.started_at))

  const perCall = Math.max(1200, Math.floor(budget / Math.max(1, picked.length)))
  const calls: AgentCall[] = picked.map(({ r }, i) => {
    const notes = (r.enhanced_notes || r.user_notes || r.tldr || '').trim()
    const quotes = (input.fts.get(r.id)?.quotes ?? []).slice(0, 4)
    const quoteChars = quotes.reduce((n, q) => n + q.length, 0)
    const items = parse<{ task?: string; person?: string; deadline?: string | null; dueDate?: string | null }[]>(r.action_items, [])
    return {
      n: i + 1,
      id: r.id,
      title: r.title,
      startedAt: r.started_at,
      durationMin: Math.round((r.duration_s ?? 0) / 60),
      notes: notes.length > perCall - quoteChars ? `${notes.slice(0, Math.max(400, perCall - quoteChars))}…` : notes,
      decisions: parse<unknown[]>(r.decisions, [])
        .map((d) => (typeof d === 'string' ? d : (d as { decision?: string })?.decision ?? ''))
        .filter(Boolean)
        .slice(0, 10),
      actionItems: items
        .filter((a) => a?.task)
        .slice(0, 15)
        .map((a) => ({
          task: String(a.task),
          person: a.person ?? '',
          due: a.dueDate ?? a.deadline ?? null,
          done: input.done.get(`${r.id}::${a.task}`) ?? false
        })),
      quotes
    }
  })
  return { calls, totalCalls: input.rows.length, window }
}
