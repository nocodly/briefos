import { useEffect, useState, useCallback, useRef } from 'react'
import { track } from './lib/track'
import { appHit, markAllAppHits } from './lib/appHit'
import Dashboard from './Dashboard'
import MeetingView from './MeetingView'
import PeriodReport from './PeriodReport'
import Settings from './Settings'
import Tasks from './Tasks'
import AgentPage from './AgentPage'
import ChatPage from './ChatPage'
import Integrations from './Integrations'
import Profile from './Profile'
import ImportPage from './ImportPage'
import Onboarding from './Onboarding'
import Processing from './Processing'
import AuthScreen from './AuthScreen'
import LiveMeeting from './LiveMeeting'
import { addTaskToNotes, askAi, closeAsk, handleRecordingCommand, hintNow, setCardAnswered, startMeetingSession, useMeetingSession } from './recording/meetingSession'
import { invoke, subscribe } from './lib/ipc'
import { supabase, getProfile } from './lib/supabaseClient'
import { Logo, LogoMark } from './components/Logo'
import FeedbackPage from './FeedbackPage'
import { buildAgentPrompt, initAgentEvents, SendToAgentModal, useAgentRuns, type AgentId } from './components/Agent'

export type Page =
  | 'dashboard'
  | 'live'
  | 'meeting'
  | 'tasks'
  | 'chat'
  | 'period'
  | 'agent'
  | 'integrations'
  | 'profile'
  | 'import'
  | 'settings'
  | 'feedback'
  | 'onboarding'

export interface NavigateFn {
  (page: Page, meetingId?: string | null): void
}

// Top-level routing stages (before reaching the main app).
type Stage = 'loading' | 'auth' | 'onboarding' | 'app'

export default function App() {
  const [stage, setStage] = useState<Stage>('loading')
  const [page, setPage] = useState<Page>('dashboard')
  const [activeMeetingId, setActiveMeetingId] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [processingStep, setProcessingStep] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [agentTask, setAgentTask] = useState<string | null>(null)

  const navigate = useCallback<NavigateFn>((p, id = null) => {
    setPage(p)
    if (id !== undefined && id !== null) setActiveMeetingId(id)
  }, [])

  // ── Auth bootstrap ──────────────────────────────────────────────────────────
  // On every launch: check if there's a Supabase session, then decide where to route.
  useEffect(() => {
    const boot = async () => {
      // Dev-only design preview (vite dev server, ?preview): skip sign-in so the
      // screens can be checked in a browser. Stripped from production builds.
      if (import.meta.env.DEV && new URLSearchParams(window.location.search).has('preview')) {
        setStage('app')
        return
      }
      try {
        // Opened from a password-reset / sign-in link: the sign-in screen handles it.
        if (await invoke<string | null>('auth:takeDeepLink', false).catch(() => null)) {
          setStage('auth')
          return
        }
        const { data: { session } } = await supabase.auth.getSession()

        if (!session) {
          // New installation (never finished setup here): count the first launch once.
          if (!(await invoke<boolean>('settings:get', 'onboardingComplete').catch(() => false))) void appHit('first_launch')
          setStage('auth')
          return
        }
        // Already signed in (an update, not a new install): never count these steps.
        void markAllAppHits()

        // Fetch profile to sync plan with electron-store.
        const profile = await getProfile(session.user.id)
        if (profile) {
          await invoke('settings:set', { key: 'plan', value: profile.plan })
        }

        // Check if user still needs onboarding (API keys not set).
        const onboardingComplete = await invoke<boolean>('settings:get', 'onboardingComplete')
        setStage(onboardingComplete ? 'app' : 'onboarding')
      } catch (err) {
        console.error('[app] boot error', err)
        setStage('auth')
      }
    }

    boot()

    // A reset / sign-in link while another screen is shown → the sign-in screen.
    const unsubLink = subscribe('auth:deeplink', () => setStage('auth'))

    // Keep session fresh; if user signs out from another tab → back to auth.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') setStage('auth')
    })
    return () => {
      subscription.unsubscribe()
      unsubLink()
    }
  }, [])

  // ── Real-time profile sync ──────────────────────────────────────────────────
  // When you change a user's plan in Supabase → the client updates immediately.
  useEffect(() => {
    if (stage !== 'app') return
    let channel: ReturnType<typeof supabase.channel> | null = null

    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return
      channel = supabase
        .channel(`profile:${user.id}`)
        .on(
          'postgres_changes',
          { event: 'UPDATE', schema: 'public', table: 'profiles', filter: `id=eq.${user.id}` },
          async (payload) => {
            const newPlan = (payload.new as { plan: string }).plan
            console.log('[realtime] plan updated to', newPlan)
            await invoke('settings:set', { key: 'plan', value: newPlan })
          }
        )
        .subscribe()
    })

    return () => {
      channel?.unsubscribe()
    }
  }, [stage])

  // ── Progress / hotkey events ────────────────────────────────────────────────
  useEffect(() => {
    const unsubs = [
      subscribe('progress:transcription', ({ step }) => {
        setIsProcessing(true)
        setProcessingStep(step)
      }),
      subscribe('progress:summary', ({ step }) => {
        setIsProcessing(true)
        setProcessingStep(step)
      }),
      subscribe('progress:done', ({ meetingId }) => {
        setIsProcessing(false)
        if (meetingId) {
          setActiveMeetingId(meetingId)
          setPage('meeting')
        }
      }),
      subscribe('navigate', (route: string) => {
        if (route === '/settings') setPage('settings')
      }),
      subscribe('progress:error', ({ message }) => {
        setIsProcessing(false)
        setErrorMsg(message || 'Something went wrong during processing.')
        setTimeout(() => setErrorMsg(''), 6000)
      })
    ]
    return () => unsubs.forEach((u) => u())
  }, [])

  // Coding-agent output streams in from main for the whole app lifetime.
  useEffect(() => initAgentEvents(), [])

  // Tasks typed into the floating capsule.
  useEffect(() => {
    const unsubs = [
      subscribe('agent:saveTask', ({ text }: { text: string }) => addTaskToNotes(text)),
      subscribe('capsule:ask', (p: { line?: string; followUp?: string; close?: boolean }) => {
        if (p?.close) closeAsk()
        else void askAi(p ?? {})
      }),
      subscribe('capsule:quick', async ({ kind, id }: { kind: string; id?: string | null }) => {
        if (kind === 'answered') {
          if (id) setCardAnswered(id)
          return
        }
        if (kind !== 'lastQuestion') return
        const shown = await hintNow().catch(() => false)
        if (!shown) await invoke('capsule:notice', 'No question from the other side yet').catch(() => {})
      }),
      // Started from the capsule: add the meeting context and run it there.
      subscribe('agent:runFromCapsule', async ({ text }: { text: string }) => {
        const st = useMeetingSession.getState()
        const prompt = buildAgentPrompt(text, {
          title: st.enhanced?.title ?? 'Current meeting',
          date: new Date().toLocaleDateString(),
          notes: st.enhanced?.notesMarkdown ?? st.userNotes,
          transcript: st.segments.map((g) => ({ speaker: g.speaker === 'me' ? 'Me' : 'Them', text: g.text }))
        })
        try {
          const agent = await invoke<AgentId>('settings:get', 'agentProvider').catch(() => 'claude' as AgentId)
          const { runId } = await invoke<{ runId: string }>('agent:run', { prompt, agent, fromCapsule: true })
          useAgentRuns.setState(({ runs }) => ({
            runs: [{ runId, agent, task: text, status: 'running' as const, output: '', startedAt: Date.now() }, ...runs].slice(0, 20)
          }))
        } catch (err) {
          console.warn('[agent] capsule run failed', (err as Error).message)
        }
      }),
      subscribe('agent:compose', ({ text }: { text: string }) => {
        setPage('live')
        setAgentTask(text)
      })
    ]
    return () => unsubs.forEach((u) => u())
  }, [])

  // Tray / overlay / hotkey commands are relayed by main; the session lives here.
  useEffect(() => {
    const unsub = subscribe('recording:command', (cmd) => {
      const idle = useMeetingSession.getState().status === 'idle'
      if (cmd === 'start' || (cmd === 'toggle' && idle)) setPage('live')
      handleRecordingCommand(cmd)
    })
    return unsub
  }, [])


  // ── Auth callbacks ──────────────────────────────────────────────────────────
  const handleAuthSuccess = useCallback(async (isNew: boolean) => {
    void appHit('signed_in')
    if (isNew) track('signup')
    if (isNew) {
      setStage('onboarding')
    } else {
      const onboardingComplete = await invoke<boolean>('settings:get', 'onboardingComplete')
      setStage(onboardingComplete ? 'app' : 'onboarding')
    }
  }, [])

  const handleOnboardingDone = useCallback(() => setStage('app'), [])

  // ── Render ──────────────────────────────────────────────────────────────────
  if (stage === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center font-body">
        <div className="flex flex-col items-center gap-4 text-text-3">
          <LogoMark size={44} className="drop-shadow-[0_10px_24px_rgba(255,106,61,.45)]" />
          <i className="ti ti-loader-2 text-[20px] animate-spin-slow" />
        </div>
      </div>
    )
  }

  if (stage === 'auth') return <AuthScreen onAuthSuccess={handleAuthSuccess} />
  if (stage === 'onboarding') return <Onboarding onDone={handleOnboardingDone} />

  return (
    <div className="flex h-screen font-body text-text">
      <Sidebar page={page} navigate={navigate} />
      <main key={page} className="flex-1 overflow-auto">
        <RecordingBanner page={page} onOpen={() => setPage('live')} />
        {page === 'dashboard' && <Dashboard navigate={navigate} />}
        {page === 'live' && <LiveMeeting navigate={(p, id) => navigate(p, id)} />}
        {page === 'meeting' && <MeetingView id={activeMeetingId} navigate={navigate} />}
        {page === 'tasks' && <Tasks navigate={navigate} />}
        {page === 'chat' && <ChatPage navigate={navigate} />}
        {page === 'period' && <PeriodReport />}
        {page === 'agent' && <AgentPage />}
        {page === 'integrations' && <Integrations navigate={navigate} />}
        {page === 'profile' && <Profile navigate={navigate} />}
        {page === 'import' && <ImportPage navigate={navigate} />}
        {page === 'settings' && <Settings navigate={navigate} />}
        {page === 'feedback' && <FeedbackPage />}
      </main>
      {isProcessing && <Processing step={processingStep} />}
      {errorMsg && (
        <div className="fixed bottom-6 right-6 max-w-[360px] px-4 py-3 rounded-card shadow-lg text-[13px] z-[60] bg-red-soft border border-red/20 text-red animate-fade-up">
          <div className="flex items-start gap-2">
            <i className="ti ti-alert-circle text-[16px] mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        </div>
      )}
      <UpdateToast />
      {agentTask !== null && (
        <SendToAgentModal
          task={agentTask}
          context={(() => {
            const st = useMeetingSession.getState()
            return {
              title: st.enhanced?.title ?? 'Current meeting',
              date: new Date().toLocaleDateString(),
              notes: st.enhanced?.notesMarkdown ?? st.userNotes,
              transcript: st.segments.map((g) => ({ speaker: g.speaker === 'me' ? 'Me' : 'Them', text: g.text }))
            }
          })()}
          onClose={() => setAgentTask(null)}
        />
      )}
    </div>
  )
}

function Sidebar({
  page,
  navigate,
}: {
  page: Page
  navigate: NavigateFn
}) {
  const handleSignOut = async () => {
    await supabase.auth.signOut()
    await invoke('settings:set', { key: 'plan', value: 'trial' as never }).catch(() => {})
    await invoke('settings:set', { key: 'onboardingComplete', value: false as never }).catch(() => {})
  }

  return (
    <aside className="w-[220px] flex-shrink-0 flex flex-col border-r border-border-soft bg-[#0f1013]">
      <div className="flex h-14 items-center px-4">
        <Logo size={22} />
      </div>

      <nav className="flex-1 px-2">
        <button
          onClick={() => {
            navigate('live')
            if (useMeetingSession.getState().status === 'idle') void startMeetingSession()
          }}
          className={`btn-accent mb-4 flex h-8 w-full items-center gap-2 rounded-md px-3 text-[13px] font-medium ${
            page === 'live' ? 'ring-2 ring-accent/30' : ''
          }`}
        >
          <i className="ti ti-microphone text-[15px]" />
          Start call
          <span className="ml-auto font-mono text-[10.5px] text-white/70">Ctrl⇧B</span>
        </button>
        {/* Kept short on purpose: calls, chat, tasks, settings. Agent, integrations and
            period reports live under Settings → Advanced; import is on Calls. */}
        <NavItem
          icon="layout-list"
          label="Calls"
          active={page === 'dashboard' || page === 'meeting' || page === 'import'}
          onClick={() => navigate('dashboard')}
        />
        <NavItem icon="message-chatbot" label="Chat" active={page === 'chat'} onClick={() => navigate('chat')} />
        <NavItem icon="checklist" label="Tasks" active={page === 'tasks'} onClick={() => navigate('tasks')} />

        {/* What's coming — and a nudge to tell us what to build. */}
        <button
          onClick={() => navigate('feedback')}
          className="mt-4 w-full rounded-md px-2.5 py-2 text-left hover:bg-white/[.04]"
        >
          <div className="flex items-center gap-2 text-[12px] font-medium text-accent-ink">
            <i className="ti ti-sparkles w-4 text-center text-[14px]" /> New features in development
          </div>
          <div className="mt-0.5 pl-6 text-[11.5px] leading-snug text-text-3">Tell us what you need next</div>
        </button>
      </nav>

      <div className="border-t border-border-soft p-2">
        <NavItem icon="message-heart" label="Feedback" active={page === 'feedback'} onClick={() => navigate('feedback')} />
        <NavItem icon="mail" label="Contact us" onClick={() => void invoke('app:contact').catch(() => {})} />
        <NavItem
          icon="settings"
          label="Settings"
          active={page === 'settings' || page === 'agent' || page === 'integrations' || page === 'period' || page === 'profile'}
          onClick={() => navigate('settings')}
        />
        <NavItem
          icon="logout"
          label="Sign out"
          onClick={handleSignOut}
        />
      </div>
    </aside>
  )
}

// ── Global update toast (shown on every page) ──────────────────────────────
function UpdateToast() {
  const [state, setState] = useState<'hidden' | 'downloading' | 'ready'>('hidden')
  const [version, setVersion] = useState('')
  const [percent, setPercent] = useState(0)
  const [dismissed, setDismissed] = useState(false)
  const installRef = useRef(invoke)

  useEffect(() => {
    const unsub = subscribe('updater:status', (data: { state: string; version?: string; percent?: number }) => {
      if (data.state === 'downloading') {
        setState('downloading')
        setPercent(data.percent ?? 0)
        setDismissed(false)
      } else if (data.state === 'downloaded') {
        setState('ready')
        setVersion(data.version ?? '')
        setDismissed(false)
      } else if (data.state === 'none' || data.state === 'error') {
        setState('hidden')
      }
    })
    return unsub
  }, [])

  if (dismissed || state === 'hidden') return null

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] animate-fade-up">
      <div className="glass-strong flex items-center gap-3 px-4 py-3 rounded-card text-[13px] min-w-[320px] max-w-[420px]">

        {state === 'downloading' ? (
          <>
            <i className="ti ti-loader-2 text-[18px] text-accent animate-spin-slow flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex justify-between mb-1">
                <span className="font-semibold text-text">Downloading update…</span>
                <span className="text-text-3">{percent}%</span>
              </div>
              <div className="h-1.5 bg-border rounded-full overflow-hidden">
                <div className="h-full bg-accent rounded-full transition-all duration-300" style={{ width: `${percent}%` }} />
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="w-8 h-8 rounded-lg border border-border-soft bg-white/[.04] flex items-center justify-center flex-shrink-0">
              <i className="ti ti-refresh text-[17px] text-accent" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-text">New version ready{version ? ` — v${version}` : ''}</div>
              <div className="text-[11px] text-text-3 mt-0.5">Updates in a few seconds and opens again</div>
            </div>
            <button
              onClick={() => installRef.current('updater:install')}
              className="btn-accent flex-shrink-0 px-3 py-1.5 text-[12px] font-medium rounded-md transition-all"
            >
              Restart
            </button>
            <button
              onClick={() => setDismissed(true)}
              className="flex-shrink-0 text-text-3 hover:text-text transition-colors"
            >
              <i className="ti ti-x text-[14px]" />
            </button>
          </>
        )}
      </div>
    </div>
  )
}

function NavItem({
  icon,
  label,
  active,
  alert,
  onClick
}: {
  icon: string
  label: string
  active?: boolean
  alert?: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`mb-px flex h-8 w-full items-center gap-2 rounded-md px-2.5 text-[13px] ${
        active ? 'bg-white/[.07] font-medium text-text' : 'text-text-2 hover:bg-white/[.04] hover:text-text'
      }`}
    >
      <i className={`ti ti-${icon} w-4 text-center text-[15px] ${active ? 'text-accent' : 'text-text-3'}`} />
      {label}
      {alert && !active && (
        <span className="ml-auto w-2 h-2 rounded-full bg-amber animate-pulse-dot" title="Action needed" />
      )}
    </button>
  )
}

// Thin bar shown on other pages while a meeting is being recorded.
function RecordingBanner({ page, onOpen }: { page: Page; onOpen: () => void }) {
  const status = useMeetingSession((st) => st.status)
  if (page === 'live' || (status !== 'recording' && status !== 'paused')) return null
  return (
    <button
      onClick={onOpen}
      className="sticky top-0 z-20 w-full flex items-center justify-center gap-2 py-1.5 bg-red/90 backdrop-blur text-white text-[12px] font-semibold"
    >
      <span className="w-2 h-2 rounded-full bg-white animate-pulse-dot" />
      {status === 'paused' ? 'Meeting paused' : 'Recording meeting'} — open notes
    </button>
  )
}
