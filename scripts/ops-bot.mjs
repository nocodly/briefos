// =============================================================================
// Owner approvals in Telegram for Minutama's agents (server: supabase/functions/ops-bot).
//
//   node scripts/ops-bot.mjs setup                  once: type the bot key from @BotFather
//                                                   (shown as *), saves server secrets,
//                                                   points Telegram at ops-bot, prints the
//                                                   link that connects your chat
//   node scripts/ops-bot.mjs propose <file.json>    send proposals: one object or a list of
//                                                   { source: product|seo|system, title, why,
//                                                     evidence, effort: S|M|L }
//                                                   finished work that only needs "Publish":
//                                                   add done: true, branch: "ops/…", result
//   node scripts/ops-bot.mjs list [status ...]      open ones by default (JSON)
//   node scripts/ops-bot.mjs update <id> <status> [--result-file f | --result "…"] [--branch b]
//   node scripts/ops-bot.mjs notify "<text>"
//   node scripts/ops-bot.mjs check                  is the agent key set and does the server answer
//
// The agent key lives in %USERPROFILE%\.minutama\ops-agent-key (or env OPS_AGENT_KEY).
// No key is ever printed.
// =============================================================================

import { randomBytes } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { askKey, server } from './stripe-setup.mjs'

const FN = 'https://ijxqtdthzrhkbcxvllei.supabase.co/functions/v1/ops-bot'
const KEY_DIR = join(homedir(), '.minutama')
const KEY_FILE = join(KEY_DIR, 'ops-agent-key')

function agentKey() {
  if (process.env.OPS_AGENT_KEY) return process.env.OPS_AGENT_KEY
  if (!existsSync(KEY_FILE)) throw new Error('No agent key yet. Run: node scripts/ops-bot.mjs setup')
  return readFileSync(KEY_FILE, 'utf8').trim()
}

async function call(body) {
  const res = await fetch(FN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-ops-key': agentKey() },
    body: JSON.stringify(body)
  })
  const out = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(`ops-bot ${res.status}: ${out.error ?? 'error'}`)
  return out
}

function flag(args, name) {
  const i = args.indexOf(name)
  return i >= 0 ? args[i + 1] : undefined
}

async function setup() {
  const token = await askKey('Telegram bot key from @BotFather')
  if (!/^\d{5,}:[\w-]{30,}$/.test(token)) throw new Error('This does not look like a bot key (123456789:AA…).')
  const tg = async (method, body) => {
    const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body ?? {})
    })
    const out = await res.json().catch(() => ({}))
    if (!out.ok) throw new Error(`Telegram ${method}: ${out.description ?? res.status}`)
    return out.result
  }
  const me = await tg('getMe')
  console.log(`OK  bot @${me.username}`)

  const hook = randomBytes(24).toString('hex')
  const code = randomBytes(12).toString('hex')
  const agent = randomBytes(32).toString('hex')
  await server.save({ OPS_TG_TOKEN: token, OPS_TG_WEBHOOK_SECRET: hook, OPS_LINK_CODE: code, OPS_AGENT_KEY: agent })
  console.log('OK  server secrets saved')

  mkdirSync(KEY_DIR, { recursive: true })
  writeFileSync(KEY_FILE, agent, { mode: 0o600 })
  console.log(`OK  agent key saved on this computer (${KEY_FILE})`)

  // New secrets reach the function within a few seconds.
  await new Promise((r) => setTimeout(r, 8000))
  await tg('setWebhook', { url: FN, secret_token: hook, allowed_updates: ['message', 'callback_query'], drop_pending_updates: true })
  await tg('setMyCommands', { commands: [{ command: 'status', description: 'Що зараз у роботі' }] })
  console.log('OK  Telegram webhook set')
  console.log('')
  console.log('Open this link on your phone and press START:')
  console.log(`https://t.me/${me.username}?start=${code}`)
}

const [cmd, ...args] = process.argv.slice(2)
try {
  if (cmd === 'setup') await setup()
  else if (cmd === 'propose') {
    if (!args[0]) throw new Error('Use: propose <file.json>')
    const items = [].concat(JSON.parse(readFileSync(args[0], 'utf8')))
    for (const item of items) console.log(JSON.stringify({ title: item.title, ...(await call({ action: 'propose', ...item })) }))
  } else if (cmd === 'list') {
    console.log(JSON.stringify((await call({ action: 'list', ...(args.length ? { status: args } : {}) })).proposals, null, 2))
  } else if (cmd === 'update') {
    const [id, status] = args
    if (!id || !status) throw new Error('Use: update <id> <status> [--result-file f | --result "…"] [--branch b]')
    const file = flag(args, '--result-file')
    const result = file ? readFileSync(file, 'utf8') : flag(args, '--result')
    console.log(JSON.stringify(await call({ action: 'update', id, status, result, branch: flag(args, '--branch') })))
  } else if (cmd === 'notify') {
    console.log(JSON.stringify(await call({ action: 'notify', text: args.join(' ') })))
  } else if (cmd === 'check') {
    const open = (await call({ action: 'list' })).proposals
    console.log(`OK  ops-bot answers; open proposals: ${open.length}`)
  } else {
    console.log('Use: setup | propose <file.json> | list [status…] | update <id> <status> … | notify "<text>" | check')
    process.exit(1)
  }
} catch (err) {
  console.error(`!!  ${err.message}`)
  process.exit(1)
}
