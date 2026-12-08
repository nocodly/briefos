import { invoke } from './ipc'

// =============================================================================
// Anonymous steps before sign-in → /app-hit (see supabase/functions/app-hit).
// Each step is sent at most once per installation; the list of sent steps is
// kept in settings (installHits). Nothing personal is sent: event, country,
// app version. Existing users (already signed in) are marked as done silently.
// =============================================================================

export type AppHitEvent =
  | 'first_launch'
  | 'register_try'
  | 'login_try'
  | 'google_try'
  | 'confirm_email'
  | 'auth_error'
  | 'signed_in'

const ALL: AppHitEvent[] = ['first_launch', 'register_try', 'login_try', 'google_try', 'confirm_email', 'auth_error', 'signed_in']
const URL_ = `${import.meta.env.VITE_SUPABASE_URL as string}/functions/v1/app-hit`
const ANON = import.meta.env.VITE_SUPABASE_ANON_KEY as string
const VERSION = (import.meta.env.VITE_APP_VERSION as string) || ''

let sent: Set<string> | null = null

async function load(): Promise<Set<string>> {
  if (!sent) {
    const list = await invoke<string[] | null>('settings:get', 'installHits').catch(() => null)
    sent = new Set(Array.isArray(list) ? list : [])
  }
  return sent
}

async function save(): Promise<void> {
  if (sent) await invoke('settings:set', { key: 'installHits', value: [...sent] }).catch(() => {})
}

async function country(): Promise<string | null> {
  try {
    const r = await fetch('https://minutama.com/api/region', { cache: 'no-store' })
    const d = r.ok ? ((await r.json()) as { country?: string | null }) : null
    return d?.country ?? null
  } catch {
    return null
  }
}

/** Send a step once per installation. Never throws. */
export async function appHit(event: AppHitEvent): Promise<void> {
  try {
    const s = await load()
    if (s.has(event)) return
    s.add(event)
    await save()
    console.log('[appHit] sending', event)
    await fetch(URL_, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: ANON, Authorization: `Bearer ${ANON}` },
      body: JSON.stringify({ event, country: await country(), version: VERSION })
    })
  } catch {
    // Counting must never break the app.
  }
}

/** Already signed-in installs (updates) must not count as new: mark every step as done. */
export async function markAllAppHits(): Promise<void> {
  try {
    const s = await load()
    if (ALL.every((e) => s.has(e))) return
    ALL.forEach((e) => s.add(e))
    await save()
  } catch {
    // ignore
  }
}
