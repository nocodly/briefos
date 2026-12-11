import { useEffect, useMemo, useRef, useState } from 'react'
import type { NavigateFn } from './App'
import { Page } from './components/Page'
import { invoke } from './lib/ipc'
import { ApiError, profileFacts } from './lib/api'

// =============================================================================
// About you — everything about the user, in sections (or a whole CV pasted).
// Stays on this computer. "Update facts" sends it once to our server, which
// returns a short fact sheet (~3,000 characters); question cards and Ask AI use
// that sheet on every call for "what to say". The sheet can be edited by hand.
// =============================================================================

const SECTIONS: { id: string; title: string; icon: string; hint: string; rows: number }[] = [
  {
    id: 'who',
    title: 'Who you are',
    icon: 'user',
    hint: 'Role, years of experience, where you live, languages, what kind of work you look for.\ne.g. AI product engineer, 10 years in web development, based in Germany. Ukrainian, English B2, German B1.',
    rows: 4
  },
  {
    id: 'projects',
    title: 'Projects and results — with numbers',
    icon: 'rocket',
    hint: 'For each project: what it is, your role, what you built, and real numbers (users, requests, revenue, speed, team size).\ne.g. Silver Bird (2025–now): main engineer, e-invoicing for bookkeepers, built everything from idea to production. ~100 new registrations a week.',
    rows: 10
  },
  {
    id: 'experience',
    title: 'Work history',
    icon: 'briefcase',
    hint: 'Companies, roles, dates, what you were responsible for.',
    rows: 6
  },
  {
    id: 'skills',
    title: 'Skills and stack',
    icon: 'code',
    hint: 'Languages, frameworks, cloud, AI tools, how deep you know each.\ne.g. TypeScript, React, Next.js, Node, Supabase/Postgres, OpenAI and Claude APIs, CI/CD with GitHub Actions.',
    rows: 4
  },
  {
    id: 'stories',
    title: 'Stories you can tell',
    icon: 'message-2',
    hint: 'Short stories for "tell me about a time…": the problem, what you did, the result (with numbers).\ne.g. Launch was slow → I moved X to Y → load time from 4 s to 1 s.',
    rows: 6
  },
  {
    id: 'education',
    title: 'Education and certificates',
    icon: 'school',
    hint: 'Degrees, courses, certificates, years.',
    rows: 3
  },
  {
    id: 'terms',
    title: 'Rates, availability and preferences',
    icon: 'currency-dollar',
    hint: 'Hourly / monthly rate, notice period, time zone, remote or office, what you will not do.',
    rows: 3
  },
  {
    id: 'cv',
    title: 'Full CV or LinkedIn (paste as is)',
    icon: 'file-text',
    hint: 'Paste your whole CV or LinkedIn profile here if you like — the sections above are optional then.',
    rows: 10
  }
]

const MAX_PROFILE = 30_000
const MAX_FACTS = 3_500

/** The text sent for the fact sheet: every filled section with its title. */
function profileText(p: Record<string, string>): string {
  return SECTIONS.filter((s) => p[s.id]?.trim())
    .map((s) => `## ${s.title}\n${p[s.id].trim()}`)
    .join('\n\n')
    .slice(0, MAX_PROFILE)
}

/** Short fingerprint of the profile, to tell whether the facts are out of date. */
function fingerprint(text: string): string {
  let h = 5381
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0
  return `${text.length}:${(h >>> 0).toString(36)}`
}

function ago(ms: number): string {
  const m = Math.round((Date.now() - ms) / 60_000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  if (h < 48) return `${h} h ago`
  return `${Math.round(h / 24)} days ago`
}

export default function Profile({ navigate }: { navigate: NavigateFn }) {
  const [profile, setProfile] = useState<Record<string, string>>({})
  const [facts, setFacts] = useState('')
  const [factsAt, setFactsAt] = useState(0)
  const [factsFrom, setFactsFrom] = useState('')
  const [loaded, setLoaded] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [savedNote, setSavedNote] = useState('')
  const noteTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    invoke<Record<string, unknown>>('settings:getAll')
      .then((all) => {
        const p = (all?.profile as Record<string, string> | undefined) ?? {}
        const about = String(all?.aboutMe ?? '')
        // Earlier versions had one short "About you" box: start the profile from it.
        setProfile(Object.keys(p).length === 0 && about ? { who: about } : p)
        setFacts(about)
        setFactsAt(Number(all?.profileFactsAt ?? 0))
        setFactsFrom(String(all?.profileFactsFrom ?? ''))
      })
      .catch((err) => setError((err as Error).message))
      .finally(() => setLoaded(true))
  }, [])

  const text = useMemo(() => profileText(profile), [profile])
  const outdated = Boolean(text) && fingerprint(text) !== factsFrom

  const note = (t: string) => {
    setSavedNote(t)
    if (noteTimer.current) clearTimeout(noteTimer.current)
    noteTimer.current = setTimeout(() => setSavedNote(''), 1500)
  }

  const saveSection = async (id: string, value: string) => {
    const next = { ...profile, [id]: value.slice(0, MAX_PROFILE) }
    setProfile(next)
    await invoke('settings:set', { key: 'profile', value: next }).catch((err) => setError((err as Error).message))
    note('Saved')
  }

  const saveFacts = async (value: string) => {
    const v = value.slice(0, MAX_FACTS)
    setFacts(v)
    await invoke('settings:set', { key: 'aboutMe', value: v }).catch((err) => setError((err as Error).message))
    note('Facts saved')
  }

  const makeFacts = async () => {
    if (!text) return
    setBusy(true)
    setError('')
    try {
      const { facts: f } = await profileFacts(text)
      const at = Date.now()
      const from = fingerprint(text)
      setFacts(f)
      setFactsAt(at)
      setFactsFrom(from)
      await invoke('settings:set', { key: 'aboutMe', value: f.slice(0, MAX_FACTS) })
      await invoke('settings:set', { key: 'profileFactsAt', value: at })
      await invoke('settings:set', { key: 'profileFactsFrom', value: from })
      note('Facts updated')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not update your facts. Check the connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  const filled = SECTIONS.filter((s) => profile[s.id]?.trim()).length

  return (
    <Page
      title="About you"
      subtitle="Everything about you, in as much detail as you like. Question cards use it for “what to say” on every call."
      actions={
        <button onClick={() => navigate('settings')} className="text-[12px] text-text-3 hover:text-text">
          <i className="ti ti-arrow-left mr-1" />
          Settings
        </button>
      }
    >
      {error && <div className="rounded-lg border border-red/20 bg-red-soft px-3 py-2 text-[12px] text-red">{error}</div>}

      {/* What the cards use */}
      <div className="glass rounded-panel p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-card border border-border-soft bg-white/[.04]">
            <i className="ti ti-sparkles text-[18px] text-accent" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="font-display text-[15px] font-semibold">Facts the cards use</span>
              <span className="ml-auto text-[11px] text-text-3">{savedNote}</span>
            </div>
            <p className="mt-0.5 text-[12px] leading-relaxed text-text-3">
              A short sheet made from your profile below. Cards only suggest facts that are written here — they never invent
              numbers. You can edit it by hand.
            </p>
          </div>
        </div>
        <textarea
          value={facts}
          onChange={(e) => setFacts(e.target.value)}
          onBlur={(e) => void saveFacts(e.target.value)}
          rows={facts ? 10 : 3}
          placeholder="Fill in your profile below, then press “Update facts”."
          className="mt-3 w-full resize-y rounded-md border border-border bg-bg px-2.5 py-1.5 font-mono text-[12px] leading-relaxed text-text placeholder:text-text-4 focus:border-accent/70 focus:outline-none"
        />
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <button
            onClick={() => void makeFacts()}
            disabled={busy || !text}
            className="rounded-card bg-accent px-3.5 py-2 text-[12.5px] font-semibold text-white transition-all hover:opacity-90 disabled:opacity-40"
          >
            {busy ? (
              <>
                <i className="ti ti-loader-2 mr-1 animate-spin" /> Preparing…
              </>
            ) : (
              <>
                <i className="ti ti-refresh mr-1" /> Update facts from my profile
              </>
            )}
          </button>
          <span className="text-[11px] text-text-3">
            {facts.length.toLocaleString()} / {MAX_FACTS.toLocaleString()}
            {factsAt > 0 && ` · updated ${ago(factsAt)}`}
          </span>
          {loaded && outdated && !busy && (
            <span className="text-[11px] text-amber">
              <i className="ti ti-alert-circle mr-0.5" /> Your profile changed — update the facts
            </span>
          )}
        </div>
      </div>

      {/* The profile */}
      <div className="flex items-center gap-2 px-1 text-[11px] text-text-3">
        <i className="ti ti-lock text-[13px]" />
        Your profile stays on this computer. It is sent to our server only when you press “Update facts”, and the facts go
        with your live cards — nothing is stored there.
        <span className="ml-auto whitespace-nowrap">
          {filled} of {SECTIONS.length} filled · {text.length.toLocaleString()} / {MAX_PROFILE.toLocaleString()}
        </span>
      </div>

      {loaded &&
        SECTIONS.map((s) => (
          <Section key={s.id} section={s} value={profile[s.id] ?? ''} onSave={(v) => void saveSection(s.id, v)} />
        ))}
    </Page>
  )
}

function Section({
  section,
  value,
  onSave
}: {
  section: (typeof SECTIONS)[number]
  value: string
  onSave: (v: string) => void
}) {
  const [text, setText] = useState(value)
  useEffect(() => setText(value), [value])
  const [example, ...rest] = section.hint.split('\n').reverse()
  const hint = rest.length ? rest.reverse().join(' ') : section.hint
  return (
    <div className="glass rounded-panel p-5">
      <div className="flex items-center gap-2">
        <i className={`ti ti-${section.icon} text-[16px] text-accent`} />
        <span className="font-display text-[14px] font-semibold">{section.title}</span>
        {value.trim() && <i className="ti ti-circle-check-filled ml-auto text-[14px] text-green" title="Filled" />}
      </div>
      <p className="mt-1 text-[11.5px] leading-relaxed text-text-3">{hint}</p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => text !== value && onSave(text)}
        rows={section.rows}
        placeholder={rest.length ? example : ''}
        className="mt-2 w-full resize-y rounded-md border border-border bg-bg px-2.5 py-1.5 text-[12.5px] leading-relaxed text-text placeholder:text-text-4 focus:border-accent/70 focus:outline-none"
      />
    </div>
  )
}
