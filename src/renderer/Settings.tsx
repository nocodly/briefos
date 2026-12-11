import { useEffect, useState, useCallback } from 'react'
import type { NavigateFn } from './App'
import { invoke } from './lib/ipc'
import { detectSystemLanguage } from './lib/systemLanguage'
import { supabase } from './lib/supabaseClient'
import { getUsage, planName, type UsageInfo } from './lib/usage'
import { HOUR_PACKS, openBillingPortal, openCheckout, PRICES, type Checkout } from './lib/billing'
import { AGENT_NAMES, detectAgents, type AgentId, type AgentInfo } from './components/Agent'
import { LanguageFields } from './components/LanguageFields'

// ── Updater hook ─────────────────────────────────────────────────────────────
type UpdaterState = 'idle' | 'checking' | 'available' | 'downloading' | 'downloaded' | 'none' | 'error'
function useUpdater() {
  const [state, setState] = useState<UpdaterState>('idle')
  const [version, setVersion] = useState('')
  const [percent, setPercent] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    const sub = window.electron.on('updater:status', (data: any) => {
      setState(data.state)
      if (data.version) setVersion(data.version)
      if (data.percent !== undefined) setPercent(data.percent)
      if (data.error) setError(data.error)
    })
    return () => window.electron.off('updater:status', sub)
  }, [])

  const check = async () => {
    setState('checking')
    await invoke('updater:check')
  }

  const install = async () => {
    await invoke('updater:install')
  }

  return { state, version, percent, error, check, install }
}

// =============================================================================
// Settings — Minutama. No API keys, no audio devices: AI runs on our server and
// audio is captured automatically (microphone + system audio, no drivers).
// Panels: Plan & usage · Recording · Integrations (Pro) · Data · Updates.
// =============================================================================

interface SettingsState {
  launchAtStartup: boolean
  hotkeyRecord: string
  retentionDays: number
  notionToken: string
  notionParentPageId: string
  slackWebhookUrl: string
  detectCalls: boolean
  replyHints: boolean
  agentProvider: AgentId
  agentAutonomy: 'safe' | 'full'
  meetingLanguage: string
  nativeLanguage: string
  clientLanguage: string
  myCallLanguage: string
  answerHints: boolean
  aboutMe: string
  calendarIcsUrl: string
}

const DEFAULTS: SettingsState = {
  launchAtStartup: false,
  hotkeyRecord: 'CmdOrCtrl+Shift+B',
  retentionDays: 90,
  notionToken: '',
  notionParentPageId: '',
  slackWebhookUrl: '',
  detectCalls: true,
  replyHints: true,
  agentProvider: 'claude',
  agentAutonomy: 'safe',
  meetingLanguage: '',
  nativeLanguage: '',
  clientLanguage: 'en',
  myCallLanguage: '',
  answerHints: false,
  aboutMe: '',
  calendarIcsUrl: ''
}

/** Load + save app settings (shared by Settings, Agent and Integrations pages). */
export function useAppSettings() {
  const [s, setS] = useState<SettingsState>(DEFAULTS)
  const [saved, setSaved] = useState<string | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    invoke<Partial<SettingsState>>('settings:getAll')
      .then(async (all) => {
        const merged = { ...DEFAULTS, ...(all || {}) }
        if (!merged.nativeLanguage) {
          merged.nativeLanguage = await detectSystemLanguage()
          void invoke('settings:set', { key: 'nativeLanguage', value: merged.nativeLanguage }).catch(() => {})
        }
        setS(merged)
      })
      .catch((err) => setError((err as Error).message))
  }, [])

  const set = useCallback(async <K extends keyof SettingsState>(key: K, value: SettingsState[K]) => {
    setS((prev) => ({ ...prev, [key]: value }))
    try {
      await invoke('settings:set', { key, value })
      setSaved(key)
      setTimeout(() => setSaved((cur) => (cur === key ? null : cur)), 1500)
    } catch (err) {
      setError((err as Error).message)
    }
  }, [])

  return { s, set, saved, error }
}

export default function Settings({ navigate }: { navigate: NavigateFn }) {
  const { s, set, saved, error: settingsError } = useAppSettings()
  const [upgradeError, setError] = useState('')
  const error = settingsError || upgradeError
  const [usage, setUsage] = useState<UsageInfo | null>(null)
  const [email, setEmail] = useState('')
  const updater = useUpdater()

  useEffect(() => {
    getUsage().then(setUsage).catch(() => {})
    supabase.auth.getUser().then(({ data: { user } }) => setEmail(user?.email ?? ''))
  }, [])




  return (
    <div className="min-h-screen font-body text-text">
      <div className="mx-auto max-w-[680px] px-8 pt-8">
        <div className="flex items-end justify-between border-b border-border-soft pb-4">
          <h1 className="font-display text-[20px] font-semibold tracking-[-0.015em] text-text">Settings</h1>
          <button onClick={() => navigate('dashboard')} className="btn-ghost -mr-2.5">
            <i className="ti ti-arrow-left text-[14px]" /> Back
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-[680px] space-y-6 px-8 pb-12 pt-4">
        {error && (
          <div className="text-[12px] text-red bg-red-soft border border-red/20 rounded-lg px-3 py-2">{error}</div>
        )}

        <UpdateBanner updater={updater} />

        <Panel title="Plan" icon="crown" desc={email ? `Signed in as ${email}` : 'Your Minutama plan.'}>
          <PlanCard usage={usage} onError={setError} />
        </Panel>

        <Panel title="Languages" icon="language" desc="Set once — change any time.">
          <LanguageFields
            value={{ nativeLanguage: s.nativeLanguage, clientLanguage: s.clientLanguage, myCallLanguage: s.myCallLanguage }}
            onChange={(k, v) => set(k, v)}
          />
        </Panel>

        <Panel
          title="Calendar"
          icon="calendar-event"
          desc="Minutama reminds you 5 minutes before a call and reads the event description, so the AI knows what the call is about."
        >
          <CalendarLink value={s.calendarIcsUrl} />
        </Panel>

        <Panel title="During calls" icon="sparkles" desc="What the capsule shows while you talk.">
          <button
            onClick={() => navigate('profile')}
            className="-mx-2 flex w-[calc(100%+16px)] items-center gap-3 rounded-md px-2 py-2 text-left hover:bg-white/[.04]"
          >
            <i className="ti ti-id-badge-2 text-[16px] text-text-3" />
            <span className="flex-1">
              <span className="block text-[13px] text-text">About you</span>
              <span className="block text-[12px] text-text-3">
                {s.aboutMe ? 'Your profile and the facts cards use for “what to say”' : 'Add your CV, projects and numbers — cards use them for “what to say”'}
              </span>
            </span>
            <i className="ti ti-chevron-right text-[14px] text-text-4" />
          </button>
          <Toggle label="Offer to take notes when a call starts" value={s.detectCalls} onSave={(v) => set('detectCalls', v)} />
          <Toggle label="Show a card when the client asks a question" value={s.replyHints} onSave={(v) => set('replyHints', v)} />
          <Toggle
            label="Cards also suggest what to say (2–3 points from “About you”)"
            value={s.answerHints}
            onSave={(v) => set('answerHints', v)}
          />
        </Panel>

        <Panel title="Recording" icon="microphone" desc="Minutama records your microphone and your computer's audio — no bot joins the call, no drivers needed.">
          <Text label="Start / stop hotkey" value={s.hotkeyRecord.replace(/CmdOrCtrl|CommandOrControl/gi, 'Ctrl')} saved={saved === 'hotkeyRecord'} onSave={(v) => set('hotkeyRecord', v)} placeholder="Ctrl+Shift+B" mono />
          <Toggle label="Launch at startup" value={s.launchAtStartup} onSave={(v) => set('launchAtStartup', v)} />
          <p className="text-[12px] text-text-3">Tip: use headphones for the cleanest "You / Them" separation.</p>
        </Panel>

        <Panel title="Data" icon="database" desc="Notes and transcripts are stored on this computer. Audio is never kept.">
          <NumberField label="Delete calls after (days)" value={s.retentionDays} saved={saved === 'retentionDays'} onSave={(v) => set('retentionDays', v)} />
        </Panel>

        <Panel title="Advanced" icon="adjustments" desc="Optional extras. You don't need them for calls.">
          <div className="-mx-2 -my-1">
            {(
              [
                ['agent', 'robot', 'Coding agent', 'Send tasks from calls to Claude Code or Codex'],
                ['integrations', 'plug-connected', 'Integrations', 'Notion, Slack, webhooks'],
                ['period', 'chart-bar', 'Period reports', 'Summary across many calls']
              ] as const
            ).map(([to, icon, title, desc]) => (
              <button
                key={to}
                onClick={() => navigate(to)}
                className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-left hover:bg-white/[.04]"
              >
                <i className={`ti ti-${icon} text-[16px] text-text-3`} />
                <span className="flex-1">
                  <span className="block text-[13px] text-text">{title}</span>
                  <span className="block text-[12px] text-text-3">{desc}</span>
                </span>
                <i className="ti ti-chevron-right text-[14px] text-text-4" />
              </button>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  )
}

// ── Update Banner ────────────────────────────────────────────────────────────

// ── AI agents panel ─────────────────────────────────────────────────────────
// ── Plan & hours ────────────────────────────────────────────────────────────
function PlanCard({ usage, onError }: { usage: UsageInfo | null; onError: (m: string) => void }) {
  const go = (kind: Checkout) => openCheckout(kind).catch((e) => onError((e as Error).message))
  const [yearly, setYearly] = useState(false)
  if (!usage) return <div className="text-[12px] text-text-3">Loading usage…</div>

  const name = planName(usage)
  const onTrial = usage.trialDaysLeft !== null
  const paid = usage.tier !== 'free'
  const pct = Math.min(1, usage.hoursUsed / Math.max(usage.hoursLimit, 0.01))
  const pro: Checkout = yearly ? 'pro_year' : 'pro'
  const max: Checkout = yearly ? 'max_year' : 'max'

  return (
    <div className="space-y-4">
      <div>
        <div className="font-display text-[18px] font-semibold text-text">{name}</div>
        <div className="mt-0.5 text-[12px] text-text-3">
          {usage.tier === 'free'
            ? '3 hours a month, calls up to 60 min'
            : usage.tier === 'max'
              ? '60 hours a month, calls up to 5 h, everything in Pro plus Notion and Slack'
              : '15 hours a month, calls up to 3 h, Ask AI, brief, estimate, follow-up email, PDF'}
        </div>
        {onTrial && (
          <div className="mt-1 text-[12px] text-amber">
            Your free Pro trial ends in {usage.trialDaysLeft === 1 ? '1 day' : `${usage.trialDaysLeft} days`}. Then you move to Free (3 hours a month) — no card was taken. Get Pro to keep it.
          </div>
        )}
      </div>

      <div>
        <div className="mb-1.5 flex justify-between text-[11.5px] text-text-2">
          <span>
            {usage.hoursUsed.toFixed(1)} of {usage.hoursLimit.toFixed(0)} h used this month
            {usage.bonusHours > 0 ? ` (incl. +${usage.bonusHours.toFixed(0)} h added)` : ''}
          </span>
          <span className={pct >= 0.8 ? 'text-amber' : 'text-text-3'}>{Math.round(pct * 100)}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-white/[.06]">
          <div
            className={`h-full rounded-full ${pct >= 1 ? 'bg-red' : pct >= 0.8 ? 'bg-amber' : 'bg-accent'}`}
            style={{ width: `${pct * 100}%` }}
          />
        </div>
        {pct >= 0.8 && (
          <p className="mt-1.5 text-[11.5px] text-amber">
            {pct >= 1
              ? `Hours used up — a call in progress always finishes; ${paid ? 'add hours' : 'upgrade'} to start new ones.`
              : paid
                ? 'Running low — add hours any time, they last until the end of the month.'
                : 'Running low — Pro gives you 15 hours a month.'}
          </p>
        )}
      </div>

      {usage.tier !== 'max' && (
        <div>
          <div className="mb-2.5 inline-flex rounded-md border border-border bg-white/[.03] p-0.5 text-[12px] font-medium">
            {[false, true].map((y) => (
              <button
                key={String(y)}
                onClick={() => setYearly(y)}
                className={`rounded-lg px-3 py-1.5 transition-all ${yearly === y ? 'bg-white/[.12] text-text' : 'text-text-3 hover:text-text-2'}`}
              >
                {y ? 'Yearly · 2 months free' : 'Monthly'}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {(usage.tier === 'free' || onTrial) && (
              <button onClick={() => void go(pro)} className="btn-accent inline-flex h-8 items-center rounded-md px-3 text-[13px] font-medium">
                <i className="ti ti-crown text-[15px]" /> Pro — {PRICES[pro]} · 15 h a month
              </button>
            )}
            <button
              onClick={() => void go(max)}
              className={`${usage.tier === 'free' ? 'btn-secondary' : 'btn-accent inline-flex h-8 items-center px-3 text-[13px] font-medium'} rounded-md`}
            >
              Pro Max — {PRICES[max]} · 60 h a month
            </button>
          </div>
        </div>
      )}

      {paid && (
        <div>
          <div className="mb-2 text-[11.5px] text-text-3">Extra hours — valid until the end of this month</div>
          <div className="flex flex-wrap gap-2">
            {HOUR_PACKS.map((p) => (
              <button
                key={p.kind}
                onClick={() => void go(p.kind)}
                className="btn-secondary"
              >
                +{p.hours} h — {PRICES[p.kind]}
              </button>
            ))}
          </div>
        </div>
      )}

      {paid && (
        <button
          onClick={() => void openBillingPortal().catch((e) => onError((e as Error).message))}
          className="btn-secondary"
        >
          <i className="ti ti-settings text-[14px]" /> Manage or cancel subscription
        </button>
      )}
    </div>
  )
}

export function AgentsSettings({
  provider,
  autonomy,
  onProvider,
  onAutonomy
}: {
  provider: AgentId
  autonomy: 'safe' | 'full'
  onProvider: (v: AgentId) => void
  onAutonomy: (v: 'safe' | 'full') => void
}) {
  const [agents, setAgents] = useState<AgentInfo[] | null>(null)
  const [workdir, setWorkdir] = useState('')
  const [checking, setChecking] = useState(false)

  const refresh = useCallback(() => {
    setChecking(true)
    detectAgents()
      .then((d) => {
        setAgents(d.agents)
        setWorkdir(d.workdir)
      })
      .catch(() => setAgents([]))
      .finally(() => setChecking(false))
  }, [])
  useEffect(refresh, [refresh])

  const INSTALL: Record<AgentId, string> = {
    claude: 'https://claude.com/claude-code',
    codex: 'https://developers.openai.com/codex/cli'
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2.5">
        {(['claude', 'codex'] as AgentId[]).map((id) => {
          const a = agents?.find((x) => x.id === id)
          const selected = provider === id
          return (
            <div
              key={id}
              className={`rounded-card border p-3.5 ${selected ? 'border-accent/60 bg-accent-soft/40' : 'border-border bg-white/[.02]'}`}
            >
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[13px] flex-1">{AGENT_NAMES[id]}</span>
                {a?.installed ? (
                  <span className="text-[10.5px] font-semibold text-green flex items-center gap-1">
                    <i className="ti ti-circle-check-filled" /> Connected
                  </span>
                ) : (
                  <span className="text-[10.5px] text-text-3">{agents === null ? 'Checking…' : 'Not found'}</span>
                )}
              </div>
              <div className="text-[11px] text-text-3 mt-1 truncate">{a?.version ?? (a?.installed ? 'Ready' : 'Install it, sign in once in a terminal')}</div>
              <div className="mt-2.5">
                {a?.installed ? (
                  <button
                    onClick={() => onProvider(id)}
                    disabled={selected}
                    className={`rounded-md px-2.5 py-1.5 text-[11.5px] font-medium ${selected ? 'bg-white/[.06] text-accent-ink' : 'btn-accent'}`}
                  >
                    {selected ? 'Default agent' : 'Use this agent'}
                  </button>
                ) : (
                  <button
                    onClick={() => window.open(INSTALL[id], '_blank')}
                    className="rounded-lg border border-border bg-white/[.06] px-2.5 py-1.5 text-[11.5px] font-medium text-text-2 hover:text-text"
                  >
                    Install {AGENT_NAMES[id]} <i className="ti ti-external-link text-[12px]" />
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <div className="flex items-center gap-2 text-[11.5px] text-text-3">
        <button onClick={refresh} className="underline hover:text-text-2" disabled={checking}>
          {checking ? 'Checking…' : 'Check again'}
        </button>
        <span>·</span>
        <span className="truncate">Works in: {workdir || '…'}</span>
        <button
          onClick={() => invoke<string | null>('agent:chooseWorkdir').then((d) => d && setWorkdir(d)).catch(() => {})}
          className="underline hover:text-text-2 flex-shrink-0"
        >
          Change
        </button>
      </div>

      <div className="rounded-card border border-border-soft bg-white/[.02] p-3">
        <div className="text-[12px] font-medium text-text mb-2">What the agent may do</div>
        {([
          ['safe', 'Ask first (recommended)', 'Reads and drafts. Anything else follows the permissions you set in Claude Code / Codex.'],
          ['full', 'Edit files', 'May create and change files in the folder above. It never bypasses your agent\'s own safety checks.']
        ] as const).map(([v, title, desc]) => (
          <label key={v} className="flex items-start gap-2.5 py-1.5 cursor-pointer">
            <input type="radio" checked={autonomy === v} onChange={() => onAutonomy(v)} className="mt-0.5 accent-[#FF6A3D]" />
            <span>
              <span className="block text-[12.5px] font-medium text-text">{title}</span>
              <span className="block text-[11px] text-text-3">{desc}</span>
            </span>
          </label>
        ))}
      </div>
    </div>
  )
}

function UpdateBanner({ updater }: { updater: ReturnType<typeof useUpdater> }) {
  const { state, version, percent, check, install } = updater

  if (state === 'idle') {
    return (
      <div className="flex items-center justify-between glass rounded-panel px-4 py-3">
        <div className="flex items-center gap-2 text-[13px] text-text-2">
          <i className="ti ti-refresh text-[15px] text-text-3" />
          App updates
        </div>
        <button onClick={check} className="btn-secondary !h-7 !text-[12px]">
          Check now
        </button>
      </div>
    )
  }

  if (state === 'checking') {
    return (
      <div className="flex items-center gap-2 glass rounded-panel px-4 py-3 text-[12px] text-text-3">
        <i className="ti ti-loader-2 animate-spin-slow text-[15px] text-accent" />
        Checking for updates…
      </div>
    )
  }

  if (state === 'none') {
    return (
      <div className="flex items-center justify-between glass rounded-panel px-4 py-3">
        <div className="flex items-center gap-2 text-[12px] text-green">
          <i className="ti ti-circle-check text-[15px]" />
          You're on the latest version
        </div>
        <button onClick={check} className="text-[11px] text-text-4 hover:text-text-2 transition-all">Check again</button>
      </div>
    )
  }

  if (state === 'available' || state === 'downloading') {
    return (
      <div className="bg-accent-soft border border-accent/20 rounded-lg px-4 py-3 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[12px] font-semibold text-text">
            <i className="ti ti-download text-[15px] text-accent" />
            Update available{version ? ` — v${version}` : ''}
          </div>
          {state === 'downloading' && (
            <span className="text-[11px] text-accent font-medium">{percent}%</span>
          )}
        </div>
        {state === 'downloading' && (
          <div className="w-full h-1.5 bg-accent-soft border border-accent/20 rounded-full overflow-hidden">
            <div className="h-full bg-accent rounded-full transition-all" style={{ width: `${percent}%` }} />
          </div>
        )}
        <p className="text-[11px] text-text-3">
          {state === 'downloading' ? 'Downloading… the app will restart automatically when done.' : 'Downloading update in the background…'}
        </p>
      </div>
    )
  }

  if (state === 'downloaded') {
    return (
      <div className="bg-green-soft border border-green/20 rounded-lg px-4 py-3 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-[12px] font-semibold text-green mb-0.5">
            <i className="ti ti-circle-check text-[15px]" />
            Update ready{version ? ` — v${version}` : ''}
          </div>
          <p className="text-[11px] text-text-3">Updates in a few seconds and opens again.</p>
        </div>
        <button
          onClick={install}
          className="bg-green hover:opacity-90 text-white rounded-lg px-4 py-2 text-[12px] font-semibold flex items-center gap-1.5 transition-all active:scale-[.97] shadow-sm"
        >
          <i className="ti ti-refresh text-[14px]" /> Restart & update
        </button>
      </div>
    )
  }

  if (state === 'error') {
    return (
      <div className="flex items-center justify-between bg-red-soft border border-red/20 rounded-lg px-4 py-3">
        <div className="flex items-center gap-2 text-[12px] text-red">
          <i className="ti ti-alert-circle text-[14px]" />
          Update check failed
        </div>
        <button onClick={check} className="text-[11px] text-red hover:text-red/80 transition-all">Retry</button>
      </div>
    )
  }

  return null
}

export function Panel({
  title,
  icon,
  desc,
  children
}: {
  title: string
  icon: string
  desc?: string
  children: React.ReactNode
}) {
  return (
    <section className="pt-2" data-icon={icon}>
      <div className="mb-3">
        <div>
          <h2 className="text-[14px] font-semibold text-text">{title}</h2>
          {desc && <p className="mt-0.5 text-[12px] leading-relaxed text-text-3">{desc}</p>}
        </div>
      </div>
      <div className="glass rounded-panel space-y-4 p-4">{children}</div>
    </section>
  )
}

function Label({ children, saved }: { children: React.ReactNode; saved?: boolean }) {
  return (
    <label className="mb-1.5 flex items-center gap-1.5 text-[12px] font-medium text-text-2">
      {children}
      {saved && (
        <span className="text-[11px] text-green flex items-center gap-0.5">
          <i className="ti ti-check text-[12px]" /> saved
        </span>
      )}
    </label>
  )
}

const inputCls =
  'h-8 w-full rounded-md border border-border bg-bg px-2.5 text-[13px] text-text placeholder:text-text-4 hover:border-white/[.14] focus:border-accent/70 focus:outline-none'

export function Text({
  label,
  value,
  onSave,
  saved,
  placeholder,
  mono
}: {
  label: string
  value: string
  onSave: (v: string) => void
  saved?: boolean
  placeholder?: string
  mono?: boolean
}) {
  const [local, setLocal] = useState(value)
  useEffect(() => setLocal(value), [value])
  return (
    <div>
      <Label saved={saved}>{label}</Label>
      <input
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        onBlur={() => local !== value && onSave(local)}
        onKeyDown={(e) => e.key === 'Enter' && local !== value && onSave(local)}
        placeholder={placeholder}
        className={`${inputCls} ${mono ? 'font-mono' : ''}`}
      />
    </div>
  )
}

export function Password(props: {
  label: string
  value: string
  onSave: (v: string) => void
  saved?: boolean
  placeholder?: string
}) {
  const [local, setLocal] = useState(props.value)
  const [show, setShow] = useState(false)
  useEffect(() => setLocal(props.value), [props.value])
  return (
    <div>
      <Label saved={props.saved}>{props.label}</Label>
      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          value={local}
          onChange={(e) => setLocal(e.target.value)}
          onBlur={() => local !== props.value && props.onSave(local)}
          onKeyDown={(e) => e.key === 'Enter' && local !== props.value && props.onSave(local)}
          placeholder={props.placeholder}
          className={`${inputCls} font-mono pr-9`}
        />
        <button
          onClick={() => setShow((v) => !v)}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-3 hover:text-text-2"
          title={show ? 'Hide' : 'Show'}
        >
          <i className={`ti ti-${show ? 'eye-off' : 'eye'} text-[15px]`} />
        </button>
      </div>
    </div>
  )
}

export function NumberField({
  label,
  value,
  onSave,
  saved
}: {
  label: string
  value: number
  onSave: (v: number) => void
  saved?: boolean
}) {
  const [local, setLocal] = useState(String(value))
  useEffect(() => setLocal(String(value)), [value])

  const commit = () => {
    const n = parseInt(local, 10)
    if (!Number.isNaN(n) && n !== value) onSave(n)
  }

  return (
    <div>
      <Label saved={saved}>{label}</Label>
      <input
        type="number"
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && commit()}
        className={inputCls}
      />
    </div>
  )
}

export function Toggle({
  label,
  value,
  onSave
}: {
  label: string
  value: boolean
  onSave: (v: boolean) => void
}) {
  return (
    <div className="flex min-h-8 items-center justify-between gap-4">
      <span className="text-[13px] text-text">{label}</span>
      <button
        role="switch"
        aria-checked={value}
        aria-label={label}
        onClick={() => onSave(!value)}
        className={`relative h-[18px] w-8 flex-none rounded-full ${value ? 'bg-accent' : 'bg-white/[.14]'}`}
      >
        <span
          className={`absolute top-[2px] h-[14px] w-[14px] rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,.4)] transition-[left] duration-150 ${
            value ? 'left-4' : 'left-[2px]'
          }`}
        />
      </button>
    </div>
  )
}

/** Private iCal link: read on this computer only, never sent to our servers. */
function CalendarLink({ value }: { value: string }) {
  const [url, setUrl] = useState(value)
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => setUrl(value), [value])

  const save = async () => {
    setBusy(true)
    try {
      const r = await invoke<{ ok: boolean; count: number; next: { title: string; start: number } | null; error: string | null }>(
        'calendar:test',
        url.trim()
      )
      if (!url.trim()) setStatus({ ok: true, text: 'No calendar connected. Paste your iCal link above to connect one.' })
      else if (!r.ok) setStatus({ ok: false, text: r.error ?? 'Could not read this calendar.' })
      else
        setStatus({
          ok: true,
          text: r.next
            ? `Connected · next: ${r.next.title}, ${new Date(r.next.start).toLocaleString('en-US', { weekday: 'short', hour: '2-digit', minute: '2-digit' })}`
            : 'Connected · no calls in the next 24 hours'
        })
    } catch (err) {
      setStatus({ ok: false, text: (err as Error).message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <label className="mb-1.5 block text-[12px] font-medium text-text">Calendar link (iCal)</label>
      <div className="flex gap-2">
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && void save()}
          placeholder="https://calendar.google.com/calendar/ical/…/basic.ics"
          className="field min-w-0 flex-1 font-mono !text-[12px]"
        />
        <button onClick={() => void save()} disabled={busy} className="btn-accent h-8 rounded-md px-3 text-[13px] font-medium disabled:opacity-50">
          {busy ? 'Checking…' : url.trim() ? 'Connect' : 'Save'}
        </button>
      </div>
      {status && <p className={`mt-1.5 text-[11.5px] ${status.ok ? 'text-green' : 'text-red'}`}>{status.text}</p>}
      <details className="mt-2 text-[11.5px] leading-relaxed text-text-3">
        <summary className="cursor-pointer text-text-2">Where do I find it?</summary>
        <p className="mt-1">
          <b className="text-text-2">Google Calendar:</b> Settings → click your calendar on the left → “Integrate calendar” →
          copy <i>Secret address in iCal format</i>.
        </p>
        <p className="mt-1">
          <b className="text-text-2">Outlook:</b> Settings → Calendar → Shared calendars → Publish a calendar → “Can view all
          details” → copy the ICS link.
        </p>
        <p className="mt-1">Tip: put the job post or project notes into the event description — Minutama reads it before the call.</p>
      </details>
    </div>
  )
}
