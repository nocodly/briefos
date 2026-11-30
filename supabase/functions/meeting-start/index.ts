import { ApiError, adminClient, authenticate, json, serve } from '../_shared/http.ts'
import { LIMITS } from '../_shared/plans.ts'

// =============================================================================
// POST /meeting-start
// Called when the user starts taking notes. Atomically checks the monthly
// meeting quota and returns a server meeting id that every later call
// (transcribe-chunk, enhance-notes) must reference.
// Response: { meetingId, tier, limits }
// =============================================================================

serve(async (req) => {
  const auth = await authenticate(req)
  console.log('[meeting-start] user', auth.userId, 'plan', auth.plan)

  // Monthly hours are checked only here: a meeting that has started is never
  // cut off by the monthly limit (the per-meeting cap still applies).
  // usage.seconds counts both audio channels → ×2.
  const { data, error } = await adminClient().rpc('start_meeting', {
    p_user: auth.userId,
    p_meeting_limit: auth.limits.meetingsPerMonth,
    p_month_cap: auth.limits.monthlyMinutes === null ? null : auth.limits.monthlyMinutes * 60 * 2
  })
  if (error) throw new Error(`start_meeting failed: ${error.message}`)
  const row = (Array.isArray(data) ? data[0] : data) as { meeting_id: string | null; reason: string | null } | null

  if (!row?.meeting_id) {
    if (row?.reason === 'hours_used') {
      const h = auth.limits.monthlyMinutes! / 60
      throw new ApiError(
        402,
        'hours_used',
        auth.limits.tier === 'max'
          ? `You've used your ${h} hours this month. Add more hours or wait for the next month.`
          : auth.limits.tier === 'pro'
            ? `You've used your ${h} Pro hours this month. Add hours, or move to Pro Max for ${LIMITS.max.monthlyMinutes! / 60} hours.`
            : `You've used your ${h} free hours this month. Upgrade to Pro for ${LIMITS.pro.monthlyMinutes! / 60} hours a month.`
      )
    }
    throw new ApiError(
      402,
      'meeting_quota',
      `You've used all ${auth.limits.meetingsPerMonth} free meetings this month. Upgrade to Pro to keep going.`
    )
  }

  return json({
    meetingId: row.meeting_id,
    tier: auth.limits.tier,
    limits: {
      meetingsPerMonth: auth.limits.meetingsPerMonth,
      maxMeetingMinutes: auth.limits.maxMeetingMinutes,
      historyDays: auth.limits.historyDays,
      templates: auth.limits.templates,
      proFeatures: auth.limits.proFeatures,
      integrations: auth.limits.integrations
    }
  })
})
