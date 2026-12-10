import { useEffect, useState, useCallback } from 'react'
import type { NavigateFn } from './App'
import { startMeetingSession, startTestCall, useMeetingSession } from './recording/meetingSession'
import { invoke } from './lib/ipc'
import { getUsage, planName, type UsageInfo } from './lib/usage'

// =============================================================================
// Dashboard — meeting list + full-text search + Start Recording CTA. Loads via
// meetings:getAll; when the user types, switches to meetings:search (FTS5).
// =============================================================================

interface MeetingRow {
  id: string
  title: string
  type: string
  started_at: string
  duration_s: number
  tldr?: string
  excerpt?: string
}

function fmtDuration(s: number): string {
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  if (h > 0) return `${h}h ${m}m`
  if (m > 0) return `${m}m`
  return `${s}s`
}
function fmtDate(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

const TYPE_STYLE: Record<string, string> = {
  standup: 'bg-white/[.06] text-text-3',
  sales: 'bg-white/[.06] text-text-3',
  strategy: 'bg-white/[.06] text-text-3',
  onboarding: 'bg-white/[.06] text-text-3',
  review: 'bg-white/[.06] text-text-3',
  other: 'bg-bg-2 text-text-3'
}

export default function Dashboard({ navigate }: { navigate: NavigateFn }) {
  const [meetings, setMeetings] = useState<MeetingRow[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [usage, setUsage] = useState<UsageInfo | null>(null)

  const loadAll = useCallback(async () => {
    setLoading(true)
    try {
      const rows = await invoke<MeetingRow[]>('meetings:getAll', { limit: 100 })
      setMeetings(rows || [])
      setError('')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  useEffect(() => {
    getUsage()
      .then(setUsage)
      .catch((err) => console.error('[dashboard] usage load failed', err))
  }, [])

  // Debounced full-text search; empty query falls back to the full list.
  useEffect(() => {
    const q = query.trim()
    if (q.length < 2) {
      if (!searching) return
      setSearching(false)
      loadAll()
      return
    }
    setSearching(true)
    const t = setTimeout(async () => {
      try {
        const rows = await invoke<MeetingRow[]>('meetings:search', q)
        setMeetings(rows || [])
        setError('')
      } catch (err) {
        setError((err as Error).message)
      }
    }, 300)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query])

  // Quotas are enforced by the server (meeting-start); the notes page shows
  // any plan-limit message.
  const startRecording = () => {
    navigate('live')
    if (useMeetingSession.getState().status === 'idle') void startMeetingSession()
  }
  // A short practice call with an AI client — see everything work before a real call.
  const startTest = () => {
    navigate('live')
    if (useMeetingSession.getState().status === 'idle') void startTestCall()
  }

  const remove = async (id: string) => {
    try {
      await invoke('meetings:delete', id)
      setMeetings((prev) => prev.filter((m) => m.id !== id))
      setConfirmId(null)
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <div className="min-h-screen font-body text-text">
      {/* Header */}
      <div className="mx-auto max-w-[980px] px-8 pt-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-[20px] font-semibold tracking-[-0.015em] text-text">Calls</h1>
            <p className="mt-1 text-[12.5px] text-text-3">
              {meetings.length} {meetings.length === 1 ? 'call' : 'calls'}
              {searching ? ' · search results' : ''}
            </p>
          </div>
          {usage && <UsageBadge usage={usage} />}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2">
              <button
                onClick={startTest}
                title="A 3–5 minute practice call with an AI client (Anna). Speak English with her and watch captions, translation and Ask AI work."
                className="btn-secondary"
              >
                <i className="ti ti-headset text-[15px] text-accent-ink" /> Test call
              </button>
              <button
                onClick={() => navigate('import')}
                title="Recorded a call somewhere else? Import the audio or video and get the same notes."
                className="btn-secondary"
              >
                <i className="ti ti-upload text-[15px]" /> Import recording
              </button>
              <button
                onClick={startRecording}
                className="btn-accent flex h-8 items-center gap-1.5 rounded-md px-3 text-[13px] font-medium"
              >
                <i className="ti ti-microphone text-[15px]" /> Start call
              </button>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="relative mt-6">
          <i className="ti ti-search absolute left-2.5 top-1/2 -translate-y-1/2 text-[14px] text-text-3" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search across all transcripts…"
            className="field !pl-8"
          />
        </div>
      </div>

      <div className="mx-auto max-w-[980px] px-8 pb-12 pt-4">
        {error && (
          <div className="mb-4 text-[12px] text-red bg-red-soft border border-red/20 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        {loading ? (
          <Centered icon="loader-2" text="Loading meetings…" spin />
        ) : meetings.length === 0 ? (
          <EmptyState searching={searching} onStart={startRecording} onTest={startTest} />
        ) : (
          <div className="glass overflow-hidden rounded-panel">
            {meetings.map((m) => (
              <MeetingCard
                key={m.id}
                meeting={m}
                confirming={confirmId === m.id}
                onOpen={() => navigate('meeting', m.id)}
                onAskDelete={() => setConfirmId(m.id)}
                onCancelDelete={() => setConfirmId(null)}
                onConfirmDelete={() => remove(m.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function MeetingCard({
  meeting,
  confirming,
  onOpen,
  onAskDelete,
  onCancelDelete,
  onConfirmDelete
}: {
  meeting: MeetingRow
  confirming: boolean
  onOpen: () => void
  onAskDelete: () => void
  onCancelDelete: () => void
  onConfirmDelete: () => void
}) {
  const snippet = meeting.excerpt || meeting.tldr || ''
  return (
    <div className="group border-b border-border-soft last:border-b-0 hover:bg-white/[.025]">
      <div className="flex items-center gap-4 px-4 py-3">
        <button onClick={onOpen} className="min-w-0 flex-1 text-left">
          <div className="mb-0.5 flex items-center gap-2">
            <span className="truncate text-[13.5px] font-medium text-text">
              {meeting.title}
            </span>
            {meeting.type && meeting.type !== 'other' && (
              <span
                className={`flex-shrink-0 rounded px-1.5 py-px text-[10.5px] font-medium capitalize ${
                  TYPE_STYLE[meeting.type] || TYPE_STYLE.other
                }`}
              >
                {meeting.type}
              </span>
            )}
          </div>
          {snippet && (
            <p
              className="line-clamp-1 text-[12.5px] text-text-3"
              dangerouslySetInnerHTML={{ __html: snippet }}
            />
          )}
        </button>
        <div className="flex flex-none items-center gap-3 font-mono text-[11px] text-text-3 tabular-nums">
          <span>{fmtDuration(meeting.duration_s)}</span>
          <span className="w-[86px] text-right">{fmtDate(meeting.started_at)}</span>
        </div>

        {confirming ? (
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              onClick={onConfirmDelete}
              className="h-7 rounded-md border border-red/25 bg-red-soft px-2.5 text-[12px] text-red hover:bg-red/15"
            >
              Delete
            </button>
            <button
              onClick={onCancelDelete}
              className="h-7 rounded-md px-2.5 text-[12px] text-text-3 hover:bg-white/[.05] hover:text-text"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={onAskDelete}
            className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md text-text-4 opacity-0 hover:bg-red-soft hover:text-red focus-visible:opacity-100 group-hover:opacity-100"
            title="Delete meeting"
          >
            <i className="ti ti-trash text-[14px]" />
          </button>
        )}
      </div>
    </div>
  )
}

function EmptyState({ searching, onStart, onTest }: { searching: boolean; onStart: () => void; onTest?: () => void }) {
  if (searching) return <Centered icon="search-off" text="No meetings match your search" />
  return (
    <div className="glass rounded-panel px-8 py-14 text-center">
      <i className="ti ti-microphone-2 text-[24px] text-text-3" />
      <h3 className="mt-3 text-[15px] font-semibold text-text">No calls yet</h3>
      <p className="mx-auto mb-5 mt-1 max-w-[320px] text-[13px] leading-relaxed text-text-3">
        Join any call, press <kbd className="kbd">Ctrl+Shift+B</kbd>{' '}
        or click below to record your first call.
      </p>
      <button
        onClick={onStart}
        className="btn-accent inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-[13px] font-medium"
      >
        <i className="ti ti-microphone text-[15px]" /> Start call
      </button>
      {onTest && (
        <div className="mt-4 text-[12.5px] text-text-3">
          or{' '}
          <button onClick={onTest} className="font-medium text-accent-ink underline underline-offset-2">
            try a test call with an AI client
          </button>{' '}
          — no real call needed
        </div>
      )}
    </div>
  )
}

function Centered({ icon, text, spin }: { icon: string; text: string; spin?: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-text-3">
      <i className={`ti ti-${icon} text-[28px] ${spin ? 'animate-spin-slow' : ''}`} />
      <span className="text-[13px]">{text}</span>
    </div>
  )
}

function UsageBadge({ usage }: { usage: UsageInfo }) {
  const left = Math.max(0, usage.hoursLimit - usage.hoursUsed)
  const pct = usage.hoursLimit > 0 ? usage.hoursUsed / usage.hoursLimit : 1
  const tone =
    pct >= 1
      ? 'bg-red-soft text-red border-red/20'
      : pct >= 0.8
        ? 'bg-amber-soft text-amber border-amber/20'
        : 'bg-green-soft text-green border-green/20'
  const name = planName(usage)
  return (
    <div className={`flex h-6 items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-medium ${tone}`}>
      <i className={`ti ti-${usage.tier === 'free' ? 'gift' : 'crown'} text-[13px]`} />
      {name} · {left < 10 ? left.toFixed(1) : Math.round(left)} h left this month
    </div>
  )
}
