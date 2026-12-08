import { ApiError, adminClient, authenticate, json, serve } from '../_shared/http.ts'
import { MAX_IN, makeFacts } from '../_shared/profile-facts.ts'

// =============================================================================
// POST /profile-facts   { profile: string }   → { facts: string }
//
// "About you" in the app can hold everything: CV, projects, numbers, stories.
// Sending all of it with every live question card would be slow and costly,
// so this turns it once into a compact fact sheet (≈ 3,000 characters) that the
// cards use. Every number and name is kept; nothing is added. The profile text
// is not stored on the server. 20 runs per user per day.
// =============================================================================

const PER_DAY = 20

serve(async (req) => {
  const auth = await authenticate(req)
  let body: { profile?: string }
  try {
    body = await req.json()
  } catch {
    throw new ApiError(400, 'bad_request', 'Expected JSON body.')
  }
  const profile = String(body.profile ?? '').trim().slice(0, MAX_IN)
  if (profile.length < 20) throw new ApiError(400, 'too_short', 'Write a bit more about you first.')

  const { data: allowed, error } = await adminClient().rpc('try_use_daily', {
    p_user: auth.userId,
    p_kind: 'profile_facts',
    p_cap: PER_DAY
  })
  if (error) throw new Error(`try_use_daily failed: ${error.message}`)
  if (!allowed) throw new ApiError(429, 'daily_limit', 'You updated your facts many times today. Try again tomorrow.')

  const facts = await makeFacts(profile)
  return json({ facts })
})
