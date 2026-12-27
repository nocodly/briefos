import { ApiError, adminClient, json, serve } from '../_shared/http.ts'

// =============================================================================
// POST /web-hit   { source, event, device }   — anonymous visit counter of
// minutama.com. Only the daily counter for the three values below is kept.
// Deployed without JWT check: visitors have no account.
// =============================================================================

const SOURCES = ['instagram', 'tiktok', 'youtube', 'facebook', 'linkedin', 'reddit', 'threads', 'google', 'ai', 'microsoft', 'email', 'share', 'other', 'direct']
const EVENTS = ['visit', 'download', 'try_call', 'pricing', 'send_link', 'link_sent', 'share']
const DEVICES = ['phone', 'desktop']
/** Crawlers and test tools that run the page's scripts (same list as web/lib/hits.ts). */
const ROBOT = /(^|[^u])bot\b|crawl|spider|headless|lighthouse|facebookexternalhit|meta-external|preview|electron\//i
const ALLOWED_ORIGINS = ['https://minutama.com', 'https://www.minutama.com']

serve(async (req) => {
  if (!ALLOWED_ORIGINS.includes(req.headers.get('origin') ?? '')) throw new ApiError(403, 'origin', 'Not allowed.')
  const raw = await req.text()
  if (raw.length > 300) throw new ApiError(400, 'bad_request', 'Too long.')
  let b: { source?: string; event?: string; device?: string } | null
  try {
    b = JSON.parse(raw)
  } catch {
    throw new ApiError(400, 'bad_request', 'Expected JSON body.')
  }
  if (!SOURCES.includes(String(b?.source)) || !EVENTS.includes(String(b?.event)) || !DEVICES.includes(String(b?.device))) {
    throw new ApiError(400, 'bad_request', 'Unknown value.')
  }
  // The user agent is only looked at here, never stored.
  if (ROBOT.test(req.headers.get('user-agent') ?? '')) return json({ ok: true, counted: false })
  const { error } = await adminClient().rpc('add_web_hit', { p_source: b!.source, p_event: b!.event, p_device: b!.device })
  if (error) throw new Error(`add_web_hit failed: ${error.message}`)
  return json({ ok: true })
})
