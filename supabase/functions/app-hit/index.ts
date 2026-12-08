import { ApiError, adminClient, json, serve } from '../_shared/http.ts'

// =============================================================================
// POST /app-hit   { event, country?, version? }   — anonymous counter of the
// steps before sign-in in the desktop app (first launch → tries to sign in →
// "confirm your email" → signed in). Only the daily counter is kept; no IP,
// no install id. Deployed without JWT check: these people have no account yet.
// =============================================================================

const EVENTS = ['first_launch', 'register_try', 'login_try', 'google_try', 'confirm_email', 'auth_error', 'signed_in']

serve(async (req) => {
  const raw = await req.text()
  if (raw.length > 300) throw new ApiError(400, 'bad_request', 'Too long.')
  let b: { event?: string; country?: string; version?: string } | null
  try {
    b = JSON.parse(raw)
  } catch {
    throw new ApiError(400, 'bad_request', 'Expected JSON body.')
  }
  const event = String(b?.event)
  if (!EVENTS.includes(event)) throw new ApiError(400, 'bad_request', 'Unknown event.')
  const country = /^[A-Z]{2}$/.test(String(b?.country)) ? String(b?.country) : '--'
  const version = /^\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(String(b?.version)) ? String(b?.version) : '?'
  const { error } = await adminClient().rpc('add_app_hit', { p_event: event, p_country: country, p_version: version })
  if (error) throw new Error(`add_app_hit failed: ${error.message}`)
  return json({ ok: true })
})
