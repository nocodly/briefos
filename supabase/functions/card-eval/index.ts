import { readCard, type Line } from '../_shared/question-card.ts'
import { makeFacts } from '../_shared/profile-facts.ts'

// =============================================================================
// POST /card-eval — test the question card on a saved transcript, without a
// user account or a call. For the owner's agents only (header x-ops-key, the
// same key as ops-bot). Used by scripts/card-eval.mjs to replay real calls.
// { transcript: Line[], nativeLanguage?, context?, answerHint? } → card fields
// Deployed without JWT check.
// =============================================================================

function same(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false
  let d = 0
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return d === 0
}
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

Deno.serve(async (req) => {
  if (req.method !== 'POST') return reply({ error: 'POST only' }, 405)
  if (!same(req.headers.get('x-ops-key') ?? '', Deno.env.get('OPS_AGENT_KEY') ?? '')) return reply({ error: 'unauthorized' }, 401)
  try {
    const body = await req.json()
    if (body.action === 'facts') return reply({ facts: await makeFacts(String(body.profile ?? '').slice(0, 30_000)) })
    const lines: Line[] = Array.isArray(body.transcript) ? body.transcript.slice(-60) : []
    return reply(
      await readCard({
        lines,
        notes: String(body.userNotes ?? ''),
        context: String(body.context ?? ''),
        native: String(body.nativeLanguage ?? '').slice(0, 40) || null,
        answerHint: body.answerHint !== false,
        model: /^gpt-[\w.-]{1,30}$/.test(String(body.model ?? '')) ? String(body.model) : undefined
      })
    )
  } catch (err) {
    console.error('[card-eval]', err instanceof Error ? err.message : 'error')
    return reply({ error: 'failed' }, 500)
  }
})
