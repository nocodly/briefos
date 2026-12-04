import { adminClient } from '../_shared/http.ts'

// =============================================================================
// POST /ops-bot — the owner's Telegram approvals for Minutama's agents.
//
// Two callers:
//  1. Telegram (webhook). Checked by the header X-Telegram-Bot-Api-Secret-Token.
//     "/start <code>" links the owner's chat (only with the right code, only once);
//     button taps: ok/no under a proposal, pub/skip under a finished change.
//  2. The local agents (scripts/ops-bot.mjs). Checked by the header x-ops-key.
//     { action: 'propose' | 'list' | 'update' | 'notify', ... }
//
// Only the linked chat gets messages and only its taps count. Deployed without
// JWT check (Telegram can't send one). Secrets: OPS_TG_TOKEN, OPS_TG_WEBHOOK_SECRET,
// OPS_LINK_CODE, OPS_AGENT_KEY. Messages are in Ukrainian (one reader).
// =============================================================================

type Status = 'proposed' | 'approved' | 'rejected' | 'working' | 'ready' | 'publish' | 'published' | 'failed' | 'dropped'
interface Proposal {
  id: string
  source: string
  title: string
  why: string
  evidence: string
  effort: string
  status: Status
  result: string
  branch: string | null
  tg_message_id: number | null
}

const env = (k: string) => Deno.env.get(k) ?? ''
const db = () => adminClient()
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

function same(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false
  let d = 0
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return d === 0
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const SOURCE: Record<string, string> = { product: 'Агент продукту', seo: 'SEO-агент', system: 'Система' }
const EFFORT: Record<string, string> = { S: 'мало роботи', M: 'середньо роботи', L: 'багато роботи' }

// ------------------------------------------------------------------ Telegram
async function tg(method: string, body: Record<string, unknown>): Promise<any> {
  const res = await fetch(`https://api.telegram.org/bot${env('OPS_TG_TOKEN')}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
  const out = await res.json().catch(() => ({}))
  if (!out.ok) console.error(`[ops-bot] telegram ${method} failed: ${out.description ?? res.status}`)
  return out
}

async function ownerChat(): Promise<number | null> {
  const { data } = await db().from('ops_settings').select('chat_id').eq('id', true).maybeSingle()
  return (data?.chat_id as number | null) ?? null
}

async function send(text: string, buttons?: unknown[][]): Promise<number | null> {
  const chat = await ownerChat()
  if (!chat) return null
  const out = await tg('sendMessage', {
    chat_id: chat,
    text,
    parse_mode: 'HTML',
    disable_web_page_preview: true,
    ...(buttons ? { reply_markup: { inline_keyboard: buttons } } : {})
  })
  return out.ok ? (out.result.message_id as number) : null
}

function proposalText(p: Proposal): string {
  return [
    `💡 <b>${esc(SOURCE[p.source] ?? p.source)}</b> пропонує:`,
    '',
    `<b>${esc(p.title)}</b>`,
    p.why ? `\nНавіщо: ${esc(p.why)}` : '',
    p.evidence ? `\nНа чому засновано: ${esc(p.evidence)}` : '',
    `\nОбсяг: ${EFFORT[p.effort] ?? p.effort}`
  ].join('\n')
}

function readyText(p: Proposal): string {
  return [
    `🛠 <b>Готово, чекає на публікацію</b>`,
    '',
    `<b>${esc(p.title)}</b>`,
    '',
    esc(p.result || 'Зміну зроблено й перевірено.'),
    '',
    'Опублікувати на сайті / сервері?'
  ].join('\n')
}

const proposalButtons = (id: string) => [[
  { text: '✅ Роби', callback_data: `ok:${id}` },
  { text: '❌ Ні', callback_data: `no:${id}` }
]]
const readyButtons = (id: string) => [[
  { text: '🚀 Публікуй', callback_data: `pub:${id}` },
  { text: '🗑 Не публікувати', callback_data: `skip:${id}` }
]]

// ------------------------------------------------------------------ Telegram updates
const TAP: Record<string, { from: Status; to: Status; note: string }> = {
  ok: { from: 'proposed', to: 'approved', note: '✅ Схвалено. Агент візьме в роботу найближчим запуском.' },
  no: { from: 'proposed', to: 'rejected', note: '❌ Відхилено. Більше не пропонуватиму.' },
  pub: { from: 'ready', to: 'publish', note: '🚀 Публікую найближчим запуском (зазвичай до години, коли комп\'ютер увімкнений).' },
  skip: { from: 'ready', to: 'dropped', note: '🗑 Не публікую. Зміна лишається тільки на комп\'ютері.' }
}

async function onTelegram(update: any): Promise<void> {
  const msg = update.message
  if (msg?.text && msg.chat?.type === 'private') {
    const chat = msg.chat.id as number
    const [cmd, arg] = String(msg.text).trim().split(/\s+/, 2)
    const owner = await ownerChat()
    if (cmd === '/start') {
      if (owner === chat) return void (await tg('sendMessage', { chat_id: chat, text: 'Цей чат уже підключено ✅' }))
      if (owner || !arg || !same(arg, env('OPS_LINK_CODE'))) {
        return void (await tg('sendMessage', { chat_id: chat, text: 'Це приватний бот.' }))
      }
      await db().from('ops_settings').update({ chat_id: chat, linked_at: new Date().toISOString() }).eq('id', true)
      return void (await tg('sendMessage', {
        chat_id: chat,
        text: 'Підключено ✅ Сюди приходитимуть пропозиції агентів Minutama з кнопками «Роби» / «Ні», а готові зміни — з кнопкою «Публікуй».\n\n/status — що зараз у роботі.'
      }))
    }
    if (owner === chat && cmd === '/status') return void (await sendStatus())
    return
  }

  const cb = update.callback_query
  if (!cb?.data) return
  const chat = cb.message?.chat?.id as number | undefined
  const owner = await ownerChat()
  if (!owner || chat !== owner) return void (await tg('answerCallbackQuery', { callback_query_id: cb.id }))

  const [op, id] = String(cb.data).split(':', 2)
  const rule = TAP[op]
  if (!rule || !/^[0-9a-f-]{36}$/.test(id ?? '')) return void (await tg('answerCallbackQuery', { callback_query_id: cb.id }))

  const patch: Record<string, unknown> = { status: rule.to, updated_at: new Date().toISOString() }
  if (op === 'ok' || op === 'no') patch.decided_at = new Date().toISOString()
  const { data } = await db().from('ops_proposals').update(patch).eq('id', id).eq('status', rule.from).select('id').maybeSingle()
  const note = data ? rule.note : 'Це вже опрацьовано.'
  await tg('answerCallbackQuery', { callback_query_id: cb.id, text: note.slice(0, 190) })
  await tg('editMessageText', {
    chat_id: chat,
    message_id: cb.message.message_id,
    text: `${cb.message.text ?? ''}\n\n${note}`,
    disable_web_page_preview: true
  })
}

async function sendStatus(): Promise<void> {
  const { data } = await db().from('ops_proposals').select('title,status').in('status', ['proposed', 'approved', 'working', 'ready', 'publish']).order('created_at')
  const LABEL: Record<string, string> = { proposed: '💡 чекає твоєї відповіді', approved: '✅ схвалено, в черзі', working: '🛠 агент робить', ready: '🚀 чекає «Публікуй»', publish: '⏳ публікується' }
  const rows = (data ?? []) as Pick<Proposal, 'title' | 'status'>[]
  await send(rows.length ? rows.map((r) => `${LABEL[r.status]} — ${esc(r.title)}`).join('\n') : 'Відкритих пропозицій немає.')
}

// ------------------------------------------------------------------ agent calls
const NEXT: Record<string, Status[]> = {
  approved: ['working', 'failed'],
  working: ['ready', 'failed'],
  ready: ['working', 'dropped'],
  publish: ['published', 'failed'],
  proposed: ['dropped'],
  failed: ['working', 'dropped']
}
const clip = (v: unknown, n: number) => String(v ?? '').trim().slice(0, n)

async function onAgent(body: any): Promise<Response> {
  const action = body?.action
  if (action === 'notify') {
    const text = clip(body.text, 3500)
    if (!text) return reply({ error: 'text required' }, 400)
    return reply({ sent: Boolean(await send(esc(text))) })
  }

  if (action === 'list') {
    const statuses = ([] as string[]).concat(body.status ?? ['proposed', 'approved', 'working', 'ready', 'publish'])
    const { data, error } = await db().from('ops_proposals').select('*').in('status', statuses).order('created_at').limit(100)
    if (error) return reply({ error: error.message }, 500)
    return reply({ proposals: data })
  }

  if (action === 'propose') {
    const p = {
      source: ['product', 'seo', 'system'].includes(body.source) ? body.source : 'product',
      title: clip(body.title, 200),
      why: clip(body.why, 1500),
      evidence: clip(body.evidence, 1500),
      effort: ['S', 'M', 'L'].includes(body.effort) ? body.effort : 'S'
    }
    if (p.title.length < 3) return reply({ error: 'title required' }, 400)
    // The same proposal again (open or already rejected) is not sent twice.
    const { data: dup } = await db().from('ops_proposals').select('id,status').ilike('title', p.title.replace(/[%_\\]/g, '\\$&'))
      .not('status', 'in', '(published,dropped,failed)').limit(1).maybeSingle()
    if (dup) return reply({ id: dup.id, status: dup.status, duplicate: true })
    // done: the work is already made on a branch (e.g. the weekly SEO pages) — only "Publish" is asked.
    const done = body.done === true && /^ops\/[\w.-]{1,100}$/.test(String(body.branch ?? ''))
    const row = done ? { ...p, status: 'ready', branch: body.branch, result: clip(body.result, 3000), decided_at: new Date().toISOString() } : p
    const { data, error } = await db().from('ops_proposals').insert(row).select('*').single()
    if (error) return reply({ error: error.message }, 500)
    const msg = done
      ? await send(readyText(data as Proposal), readyButtons(data.id))
      : await send(proposalText(data as Proposal), proposalButtons(data.id))
    if (msg) await db().from('ops_proposals').update({ tg_message_id: msg }).eq('id', data.id)
    return reply({ id: data.id, status: data.status, sent: Boolean(msg) })
  }

  if (action === 'update') {
    const id = String(body.id ?? '')
    const to = body.status as Status
    const { data: cur } = await db().from('ops_proposals').select('*').eq('id', id).maybeSingle()
    if (!cur) return reply({ error: 'not found' }, 404)
    if (!(NEXT[cur.status] ?? []).includes(to)) return reply({ error: `can't go from ${cur.status} to ${to}` }, 409)
    const patch: Record<string, unknown> = { status: to, updated_at: new Date().toISOString() }
    if (body.result !== undefined) patch.result = clip(body.result, 3000)
    if (body.branch !== undefined) patch.branch = clip(body.branch, 120) || null
    const { data, error } = await db().from('ops_proposals').update(patch).eq('id', id).eq('status', cur.status).select('*').maybeSingle()
    if (error) return reply({ error: error.message }, 500)
    if (!data) return reply({ error: 'changed meanwhile' }, 409)
    const p = data as Proposal
    if (to === 'ready') {
      const msg = await send(readyText(p), readyButtons(p.id))
      if (msg) await db().from('ops_proposals').update({ tg_message_id: msg }).eq('id', p.id)
    } else if (to === 'published') {
      await send(`✅ <b>Опубліковано:</b> ${esc(p.title)}${p.result ? `\n\n${esc(p.result)}` : ''}`)
    } else if (to === 'failed') {
      await send(`⚠️ <b>Не вийшло:</b> ${esc(p.title)}${p.result ? `\n\n${esc(p.result)}` : ''}`)
    }
    return reply({ id: p.id, status: p.status })
  }

  return reply({ error: 'unknown action' }, 400)
}

// ------------------------------------------------------------------ entry
Deno.serve(async (req) => {
  if (req.method !== 'POST') return reply({ error: 'POST only' }, 405)
  try {
    if (req.headers.has('x-telegram-bot-api-secret-token')) {
      if (!same(req.headers.get('x-telegram-bot-api-secret-token') ?? '', env('OPS_TG_WEBHOOK_SECRET'))) return reply({}, 401)
      await onTelegram(await req.json().catch(() => ({})))
      return reply({ ok: true }) // Telegram only needs a 200.
    }
    if (!same(req.headers.get('x-ops-key') ?? '', env('OPS_AGENT_KEY'))) return reply({ error: 'unauthorized' }, 401)
    return await onAgent(await req.json().catch(() => ({})))
  } catch (err) {
    console.error('[ops-bot] error:', err instanceof Error ? err.message : 'unknown')
    return reply({ error: 'internal' }, 500)
  }
})
