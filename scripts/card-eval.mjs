// =============================================================================
// Replay a saved call through the question card (server function card-eval) to
// see what the card would show at each moment the other person handed over.
//
//   node scripts/card-eval.mjs <transcript.txt> [--lang Ukrainian] [--about about.txt]
//                              [--no-answer] [--at 06:42,09:49]
//
// transcript.txt: the app's copy format — a speaker line ("Me" / "Them"), a time
// line ("06:25"), then the text. A text with no speaker line before it is "Them".
// Uses the agent key from %USERPROFILE%\.minutama\ops-agent-key (never printed).
// =============================================================================

import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const FN = 'https://ijxqtdthzrhkbcxvllei.supabase.co/functions/v1/card-eval'
const args = process.argv.slice(2)
const flag = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined)
const file = args[0]
if (!file) {
  console.log('Use: node scripts/card-eval.mjs <transcript.txt> [--lang Ukrainian] [--about about.txt] [--no-answer] [--at mm:ss,…]')
  process.exit(1)
}
const key = process.env.OPS_AGENT_KEY || readFileSync(join(homedir(), '.minutama', 'ops-agent-key'), 'utf8').trim()

// ---- parse
const segs = []
let speaker = 'them'
let at = 0
for (const raw of readFileSync(file, 'utf8').split(/\r?\n/)) {
  const line = raw.trim()
  if (!line) continue
  if (/^(me|them)$/i.test(line)) speaker = line.toLowerCase()
  else if (/^\d{1,2}:\d{2}$/.test(line)) {
    const [m, s] = line.split(':').map(Number)
    at = m * 60 + s
  } else segs.push({ speaker, text: line, at })
}
const words = (t) => t.split(/\s+/).filter(Boolean).length
const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

// ---- checkpoints: where they handed over after a real turn (≥ 12 words), or the given times
let points = []
if (flag('--at')) {
  points = flag('--at').split(',').map((t) => {
    const [m, s] = t.split(':').map(Number)
    const sec = m * 60 + s
    return segs.filter((x) => x.at <= sec).length
  })
} else {
  let turn = 0
  for (let i = 0; i < segs.length; i++) {
    const sg = segs[i]
    if (sg.speaker === 'them') turn += words(sg.text)
    else if (words(sg.text) > 3) {
      if (turn >= 12) points.push(i)
      turn = 0
    }
  }
  if (turn >= 12) points.push(segs.length)
}

const body = {
  nativeLanguage: flag('--lang') ?? 'Ukrainian',
  context: flag('--about') ? `About me: ${readFileSync(flag('--about'), 'utf8')}` : '',
  answerHint: !args.includes('--no-answer'),
  model: flag('--model')
}

for (const end of points) {
  const upto = segs.slice(0, end)
  const t0 = Date.now()
  const res = await fetch(FN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-ops-key': key },
    body: JSON.stringify({ ...body, transcript: upto.slice(-30).map(({ speaker, text }) => ({ speaker, text })) })
  })
  const c = await res.json().catch(() => ({}))
  console.log(`\n── ${mmss(upto.at(-1)?.at ?? 0)}  (${Date.now() - t0} ms)`)
  if (!res.ok) {
    console.log(`   error ${res.status}`)
    continue
  }
  if (!c.question && !c.concern) {
    console.log('   (no card)')
    continue
  }
  if (c.gist) console.log(`   ❓ ${c.gist}`)
  if (c.wants) console.log(`   🎯 ${c.wants}`)
  for (const [i, p] of (c.parts ?? []).entries()) console.log(`   ${i + 1}. ${p}`)
  if (c.answer) console.log(`   💬 ${c.answer}`)
  if (c.clarify) console.log(`   ↩ ${c.clarify}`)
  if (c.term) console.log(`   📖 ${c.term}: ${c.termExplanation}`)
  if (c.concern) console.log(`   ⚠️ ${c.concern} → ${c.concernFix ?? ''}`)
  if (c.question) console.log(`   „${c.question}" (${c.confidence})`)
}
