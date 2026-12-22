import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import { create } from 'zustand'
import type { NavigateFn } from './App'
import { invoke } from './lib/ipc'
import { agentChatStream, ApiError } from './lib/api'
import { nativeLanguageName } from './recording/meetingSession'

// =============================================================================
// Chat — Minutama Agent over ALL calls. Ask "what did I promise this week?" or
// "what did we agree with Anna about the price?"; the answer cites the calls it
// came from ([n] → click opens the call). "Daily brief" lists today, this week
// and open promises. The calls are picked on this PC (agent:chatContext); only
// that compact context goes to our server, which runs the model the user picked
// (ChatGPT or Claude). Spec: docs/agent-chat.md.
// =============================================================================

type ModelChoice = 'gpt' | 'claude'

interface SourceCall {
  n: number
  id: string
  title: string
  startedAt: string
}

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  kind?: 'brief'
  sources?: SourceCall[]
  model?: string | null
  error?: { message: string; planLimit: boolean } | null
  pending?: boolean
}

interface ContextResult {
  calls: (SourceCall & Record<string, unknown>)[]
  totalCalls: number
  events: unknown[]
}

const STORAGE_KEY = 'minutama.agentChat.v1'
const MODEL_KEY = 'minutama.agentChat.model'

function loadSaved(): ChatMessage[] {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as ChatMessage[]
    return Array.isArray(raw) ? raw.filter((m) => !m.pending) : []
  } catch {
    return []
  }
}

// Kept in memory across page switches and saved on this PC only.
const useChat = create<{ messages: ChatMessage[]; busy: boolean }>(() => ({ messages: loadSaved(), busy: false }))
useChat.subscribe(({ messages }) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.filter((m) => !m.pending).slice(-40)))
  } catch {
    /* storage full: chat still works */
  }
})

const patch = (id: string, p: Partial<ChatMessage>) =>
  useChat.setState(({ messages }) => ({ messages: messages.map((m) => (m.id === id ? { ...m, ...p } : m)) }))

let abort: AbortController | null = null

async function send(mode: 'ask' | 'brief', question: string, model: ModelChoice): Promise<void> {
  if (useChat.getState().busy) return
  const history = useChat
    .getState()
    .messages.filter((m) => !m.error && m.text)
    .slice(-6)
    .map((m) => ({ role: m.role, text: m.text }))
  const userMsg: ChatMessage = {
    id: crypto.randomUUID(),
    role: 'user',
    text: mode === 'brief' ? 'Daily brief' : question,
    kind: mode === 'brief' ? 'brief' : undefined
  }
  const answerId = crypto.randomUUID()
  useChat.setState(({ messages }) => ({
    busy: true,
    messages: [...messages, userMsg, { id: answerId, role: 'assistant', text: '', pending: true, kind: userMsg.kind }]
  }))
  abort = new AbortController()
  const t0 = performance.now()
  console.log('[chat] ask', mode, model)
  try {
    // Follow-ups like "and with Anna?" search better with the previous question in.
    const lastUser = [...history].reverse().find((m) => m.role === 'user')?.text ?? ''
    const ctx = await invoke<ContextResult>('agent:chatContext', {
      mode,
      question: question.length < 40 && lastUser ? `${question} ${lastUser}` : question
    })
    const sources: SourceCall[] = ctx.calls.map((c) => ({ n: c.n, id: c.id, title: c.title, startedAt: c.startedAt }))
    patch(answerId, { sources })
    const nativeLanguage = nativeLanguageName(String((await invoke('settings:get', 'nativeLanguage').catch(() => '')) ?? ''))
    const { text, model: used } = await agentChatStream(
      {
        mode,
        question: mode === 'ask' ? question : undefined,
        messages: mode === 'ask' ? history : [],
        model,
        calls: ctx.calls,
        totalCalls: ctx.totalCalls,
        events: ctx.events,
        now: new Date().toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
        tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
        nativeLanguage
      },
      (soFar) => patch(answerId, { text: soFar }),
      abort.signal
    )
    patch(answerId, { text: text || 'No answer came back. Try again.', pending: false, model: used })
    console.log('[chat] answered in', Math.round(performance.now() - t0), 'ms')
  } catch (err) {
    if ((err as Error).name === 'AbortError') {
      patch(answerId, { pending: false, text: useChat.getState().messages.find((m) => m.id === answerId)?.text || 'Stopped.' })
    } else {
      console.warn('[chat] failed', (err as Error).message)
      patch(answerId, {
        pending: false,
        error: { message: (err as Error).message || 'AI could not answer right now.', planLimit: err instanceof ApiError && err.isPlanLimit }
      })
    }
  } finally {
    abort = null
    useChat.setState({ busy: false })
  }
}

const SUGGESTIONS = [
  'What did I promise this week?',
  'What did we agree about the price?',
  'Which client questions are still open?',
  'Summarize my last call'
]

export default function ChatPage({ navigate }: { navigate: NavigateFn }) {
  const messages = useChat((s) => s.messages)
  const busy = useChat((s) => s.busy)
  const [draft, setDraft] = useState('')
  const [model, setModel] = useState<ModelChoice>(() => (localStorage.getItem(MODEL_KEY) === 'claude' ? 'claude' : 'gpt'))
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => localStorage.setItem(MODEL_KEY, model), [model])
  useEffect(() => inputRef.current?.focus(), [])
  // Follow the answer as it streams in.
  const last = messages[messages.length - 1]
  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages.length, last?.text, last?.pending])

  const submit = () => {
    const q = draft.trim()
    if (!q || busy) return
    setDraft('')
    void send('ask', q, model)
  }

  const openCall = (id: string) => navigate('meeting', id)

  return (
    <div className="flex h-full flex-col font-body text-text">
      <div className="mx-auto w-full max-w-[760px] px-8 pt-8">
        <div className="flex items-end justify-between gap-4 border-b border-border-soft pb-4">
          <div className="min-w-0">
            <h1 className="truncate font-display text-[20px] font-semibold tracking-[-0.015em]">Chat</h1>
            <p className="mt-1 text-[12.5px] text-text-3">Ask anything about your calls. Answers link to the call they came from.</p>
          </div>
          <div className="flex flex-shrink-0 items-center gap-1.5">
            {messages.length > 0 && (
              <button
                onClick={() => {
                  abort?.abort()
                  useChat.setState({ messages: [] })
                }}
                className="btn-ghost"
                title="Clear this chat"
              >
                <i className="ti ti-plus text-[14px]" /> New chat
              </button>
            )}
            <button onClick={() => void send('brief', '', model)} disabled={busy} className="btn-secondary disabled:opacity-50">
              <i className="ti ti-sun text-[14px] text-accent" /> Daily brief
            </button>
          </div>
        </div>
      </div>

      <div ref={listRef} className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[760px] space-y-5 px-8 py-6">
          {messages.length === 0 ? (
            <EmptyState onPick={(q) => void send('ask', q, model)} onBrief={() => void send('brief', '', model)} />
          ) : (
            messages.map((m) =>
              m.role === 'user' ? (
                <div key={m.id} className="flex justify-end animate-fade-up">
                  <div className="max-w-[80%] whitespace-pre-wrap rounded-card border border-border-soft bg-white/[.05] px-3.5 py-2 text-[13.5px] leading-relaxed">
                    {m.kind === 'brief' && <i className="ti ti-sun mr-1.5 text-[13px] text-accent" />}
                    {m.text}
                  </div>
                </div>
              ) : (
                <Answer key={m.id} m={m} onOpen={openCall} onUpgrade={() => navigate('settings')} />
              )
            )
          )}
        </div>
      </div>

      <div className="mx-auto w-full max-w-[760px] px-8 pb-6">
        <div className="glass rounded-panel p-2 focus-within:border-accent/40">
          <textarea
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                submit()
              }
            }}
            rows={Math.min(6, Math.max(1, draft.split('\n').length))}
            placeholder="Ask about your calls — e.g. what did we agree with Anna about the price?"
            className="block w-full resize-none bg-transparent px-2 py-1.5 text-[13.5px] leading-relaxed text-text placeholder:text-text-4 focus:outline-none"
          />
          <div className="mt-1 flex items-center gap-2">
            <ModelPicker value={model} onChange={setModel} />
            <span className="hidden truncate text-[11.5px] text-text-4 sm:inline">
              <i className="ti ti-lock text-[11px]" /> Calls are searched on this PC; only the matching ones are sent.
            </span>
            {busy ? (
              <button onClick={() => abort?.abort()} className="btn-secondary ml-auto h-8 px-2.5" title="Stop">
                <i className="ti ti-player-stop-filled text-[13px]" />
              </button>
            ) : (
              <button
                onClick={submit}
                disabled={!draft.trim()}
                className="btn-accent ml-auto flex h-8 w-8 items-center justify-center rounded-md disabled:opacity-40"
                title="Send (Enter)"
              >
                <i className="ti ti-arrow-up text-[16px]" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function ModelPicker({ value, onChange }: { value: ModelChoice; onChange: (v: ModelChoice) => void }) {
  const opts: [ModelChoice, string, string][] = [
    ['gpt', 'ChatGPT', 'OpenAI GPT — runs on Minutama servers'],
    ['claude', 'Claude', 'Anthropic Claude — runs on Minutama servers']
  ]
  return (
    <div className="inline-flex flex-shrink-0 gap-0.5 rounded-md border border-border-soft bg-white/[.02] p-0.5" role="radiogroup" aria-label="Model">
      {opts.map(([id, label, hint]) => (
        <button
          key={id}
          role="radio"
          aria-checked={value === id}
          title={hint}
          onClick={() => onChange(id)}
          className={`flex h-6 items-center gap-1.5 rounded px-2.5 text-[12px] font-medium ${
            value === id ? 'bg-white/[.08] text-text' : 'text-text-3 hover:text-text-2'
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${id === 'gpt' ? 'bg-green' : 'bg-accent'} ${value === id ? '' : 'opacity-40'}`} />
          {label}
        </button>
      ))}
    </div>
  )
}

function EmptyState({ onPick, onBrief }: { onPick: (q: string) => void; onBrief: () => void }) {
  return (
    <div className="pt-6 text-center animate-fade-up">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-card border border-border-soft bg-white/[.04]">
        <i className="ti ti-message-chatbot text-[22px] text-accent" />
      </div>
      <div className="text-[15px] font-semibold">Ask about all your calls</div>
      <p className="mx-auto mt-1 max-w-[420px] text-[12.5px] text-text-3">
        Promises, prices, deadlines, who said what. Every answer shows which calls it used.
      </p>
      <div className="mx-auto mt-5 grid max-w-[520px] grid-cols-2 gap-2 text-left">
        {SUGGESTIONS.map((q) => (
          <button
            key={q}
            onClick={() => onPick(q)}
            className="rounded-card border border-border-soft bg-white/[.02] px-3 py-2.5 text-[12.5px] text-text-2 hover:border-white/[.14] hover:bg-white/[.04] hover:text-text"
          >
            {q}
          </button>
        ))}
      </div>
      <button onClick={onBrief} className="glass-dark mx-auto mt-4 flex w-full max-w-[520px] items-center gap-3 rounded-card px-3.5 py-3 text-left hover:border-accent/40">
        <i className="ti ti-sun text-[18px] text-accent" />
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-medium text-text">Daily brief</span>
          <span className="block text-[11.5px] text-text-3">What's planned today and this week, and the promises still open</span>
        </span>
        <i className="ti ti-chevron-right text-[14px] text-text-3" />
      </button>
    </div>
  )
}

function Answer({ m, onOpen, onUpgrade }: { m: ChatMessage; onOpen: (id: string) => void; onUpgrade: () => void }) {
  const sources = m.sources ?? []
  const byN = new Map(sources.map((s) => [s.n, s]))
  const cited = new Set([...m.text.matchAll(/\[(\d{1,2})\]/g)].map((x) => Number(x[1])))
  const shown = cited.size ? sources.filter((s) => cited.has(s.n)) : []

  return (
    <div className="animate-fade-up">
      <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[.08em] text-text-4">
        <i className="ti ti-sparkles text-[12px] text-accent" /> Minutama Agent
        {m.model && <span className="font-mono normal-case tracking-normal text-text-4">· {m.model}</span>}
      </div>
      {m.error ? (
        <div className="flex items-start gap-2 rounded-card border border-red/20 bg-red-soft px-3.5 py-2.5 text-[13px] text-red">
          <i className="ti ti-alert-circle mt-0.5 text-[15px]" />
          <span className="flex-1">{m.error.message}</span>
          {m.error.planLimit && (
            <button onClick={onUpgrade} className="btn-accent flex-shrink-0 rounded-md px-2.5 py-1 text-[12px] font-medium">
              See plans
            </button>
          )}
        </div>
      ) : m.pending && !m.text ? (
        <div className="flex items-center gap-2 text-[12.5px] text-text-3">
          <i className="ti ti-loader-2 animate-spin-slow text-[14px]" />
          {sources.length ? `Reading ${sources.length} call${sources.length === 1 ? '' : 's'}…` : 'Searching your calls…'}
        </div>
      ) : (
        <div className="text-[13.5px] leading-relaxed text-text-2">
          <RichText text={m.text} byN={byN} onOpen={onOpen} />
          {m.pending && <span className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 animate-pulse-dot bg-accent/70" />}
        </div>
      )}
      {!m.pending && shown.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="mr-0.5 text-[11px] text-text-4">Sources</span>
          {shown.map((s) => (
            <button
              key={s.id}
              onClick={() => onOpen(s.id)}
              className="flex max-w-[260px] items-center gap-1.5 rounded-md border border-border-soft bg-white/[.03] px-2 py-1 text-[11.5px] text-text-2 hover:border-accent/40 hover:text-text"
              title="Open this call"
            >
              <span className="font-mono text-[10.5px] text-accent-ink">{s.n}</span>
              <span className="truncate">{s.title}</span>
              <span className="flex-shrink-0 text-text-4">{shortDate(s.startedAt)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function shortDate(iso: string): string {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })
}

// ── Minimal safe rendering: ### headings, "-" bullets, **bold**, [n] cites ──

function inline(text: string, byN: Map<number, SourceCall>, onOpen: (id: string) => void): ReactNode[] {
  const out: ReactNode[] = []
  const re = /(\*\*[^*]+\*\*|\[\d{1,2}\])/g
  let last = 0
  let k = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const tok = m[0]
    if (tok.startsWith('**')) {
      out.push(
        <strong key={k++} className="font-semibold text-text">
          {tok.slice(2, -2)}
        </strong>
      )
    } else {
      const src = byN.get(Number(tok.slice(1, -1)))
      out.push(
        src ? (
          <button
            key={k++}
            onClick={() => onOpen(src.id)}
            title={`${src.title} · ${shortDate(src.startedAt)}`}
            className="mx-px inline-flex h-4 min-w-4 -translate-y-px items-center justify-center rounded border border-accent/30 bg-accent-soft px-1 align-middle font-mono text-[10px] text-accent-ink hover:border-accent"
          >
            {src.n}
          </button>
        ) : (
          <Fragment key={k++} />
        )
      )
    }
    last = m.index + tok.length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

function RichText({ text, byN, onOpen }: { text: string; byN: Map<number, SourceCall>; onOpen: (id: string) => void }) {
  const blocks: ReactNode[] = []
  let list: ReactNode[] = []
  const flush = () => {
    if (list.length) blocks.push(<ul key={`u${blocks.length}`} className="mb-2 space-y-1 pl-1">{list}</ul>)
    list = []
  }
  text.split('\n').forEach((raw, i) => {
    const line = raw.trimEnd()
    const bullet = /^\s*(?:[-*•]|\d+[.)])\s+(.*)$/.exec(line)
    const heading = /^#{1,4}\s+(.*)$/.exec(line)
    if (bullet) {
      list.push(
        <li key={i} className="flex gap-2">
          <span className="mt-[9px] h-1 w-1 flex-shrink-0 rounded-full bg-text-4" />
          <span>{inline(bullet[1], byN, onOpen)}</span>
        </li>
      )
      return
    }
    flush()
    if (heading) {
      blocks.push(
        <div key={i} className="mb-1.5 mt-3 text-[12px] font-semibold uppercase tracking-[.06em] text-text first:mt-0">
          {inline(heading[1].replace(/\*\*/g, ''), byN, onOpen)}
        </div>
      )
    } else if (line.trim()) {
      blocks.push(
        <p key={i} className="mb-2">
          {inline(line, byN, onOpen)}
        </p>
      )
    }
  })
  flush()
  return <>{blocks}</>
}
