import { ApiError, adminClient, authenticate, json, serve } from '../_shared/http.ts'
import { LIMITS } from '../_shared/plans.ts'
import { readCard, type Line } from '../_shared/question-card.ts'

// =============================================================================
// POST /suggest-reply   (application/json)
// {
//   meetingId:  string,                                   // from /meeting-start
//   transcript: { speaker: 'me'|'them', text: string }[], // recent lines, oldest first
//   userNotes?: string,                                   // what the user typed so far
//   nativeLanguage?: string,     // e.g. "Ukrainian" — translate the card into it
//   context?: string,            // job post / proposal / stack the user pasted
//   answerHint?: boolean         // also suggest points to mention (opt-in)
// }
// Response (question card):
// { question, translation?, gist?, wants?, parts?, clarify?, term?, termExplanation?,
//   answer?, concern?, concernFix?, confidence }
// | { question: null, concern?, concernFix? }
//
// Live question cards: when the client ("Them") asks something, show what they
// really ask in a few words of the user's language (gist), what they want to
// hear (wants), the parts of a many-part question, a clarifying question to ask
// back, the exact words + translation, and a one-line explanation of a hard
// term. Fast native speakers bury the question in a long turn, so the gist is
// what the user reads first. "What to say" points are added only when the user
// turned them on. When the client sounds doubtful ("I'm not hearing that",
// "my concern is…") a concern line says what worries them and how to fix it.
// =============================================================================

serve(async (req) => {
  const auth = await authenticate(req)

  let body: {
    meetingId?: string
    transcript?: Line[]
    userNotes?: string
    nativeLanguage?: string
    context?: string
    answerHint?: boolean
  }
  try {
    body = await req.json()
  } catch {
    throw new ApiError(400, 'bad_request', 'Expected JSON body.')
  }

  const meetingId = String(body.meetingId ?? '')
  if (!meetingId) throw new ApiError(400, 'bad_request', 'meetingId is required.')

  const lines = Array.isArray(body.transcript) ? body.transcript : []
  if (!lines.some((l) => l?.speaker === 'them')) return json({ question: null })
  const native = String(body.nativeLanguage ?? '').trim().slice(0, 40) || null
  // Old app versions did not send answerHint and expect an answer.
  const answerHint = body.answerHint === undefined ? true : Boolean(body.answerHint)

  // Quota per meeting (also proves the meeting belongs to the caller).
  const db = adminClient()
  const { data: allowed, error } = await db.rpc('try_use_hint', {
    p_user: auth.userId,
    p_meeting: meetingId,
    p_cap: auth.limits.cardsPerCall
  })
  if (error) throw new Error(`try_use_hint failed: ${error.message}`)
  if (!allowed) {
    throw new ApiError(
      402,
      'hint_quota',
      auth.limits.tier === 'free'
        ? `You used the ${LIMITS.free.cardsPerCall} free question cards for this call. Pro gives you up to ${LIMITS.pro.cardsPerCall} per call.`
        : 'Question card limit for this call reached.'
    )
  }

  return json(await readCard({ lines, notes: body.userNotes, context: body.context, native, answerHint }))
})
