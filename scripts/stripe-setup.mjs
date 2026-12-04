// =============================================================================
// Stripe for Minutama. Two accounts (see supabase/functions/_shared/stripe.ts):
// purchases go to the new one; the old one keeps earlier subscriptions.
//
//   node scripts/stripe-setup.mjs           check the new account (changes nothing)
//   node scripts/stripe-setup.mjs setup     check, show the result, ask, then create
//                                           what is missing (products, prices, portal,
//                                           webhook) and save the server secrets
//   node scripts/stripe-setup.mjs retire    OLD account: switch off the old prices
//                                           and the Payment Links that use them
//
// The secret key is typed in (shown as *). It is never printed or logged; "setup"
// hands it to the server (Supabase secrets) after you agree.
// =============================================================================

import { execFile } from 'node:child_process'
import { dirname, join } from 'node:path'
import { tmpdir } from 'node:os'
import { appendFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createInterface } from 'node:readline'

const API = process.env.STRIPE_API_BASE ?? 'https://api.stripe.com'
const NEW_ACCOUNT = 'UhagOFkPGGSkB30'
const OLD_ACCOUNT = 'TUp6aFryyNxk6Pn'
const SUPABASE_REF = 'ijxqtdthzrhkbcxvllei'
const WEBHOOK_URL = 'https://ijxqtdthzrhkbcxvllei.supabase.co/functions/v1/stripe-webhook'
const WEBHOOK_EVENTS = [
  'checkout.session.completed',
  'customer.subscription.updated',
  'customer.subscription.deleted',
  'invoice.payment_failed'
]
const API_VERSION = '2024-04-10'
const PRODUCTS = {
  pro: { name: 'Minutama Pro', description: '15 hours of calls a month' },
  max: { name: 'Minutama Pro Max', description: '60 hours of calls a month' },
  topup: { name: 'Minutama extra hours', description: 'Extra hours of calls' }
}
const SECRETS = ['STRIPE_NEW_SECRET_KEY', 'STRIPE_NEW_WEBHOOK_SECRET', 'STRIPE_NEW_PORTAL_CONFIG', 'STRIPE_NEW_PORTAL_LOGIN']

// Regional prices sold before 30 Nov 2026 (tiers 1–4).
const OLD = {
  pro: ['price_1Uc1MeFryyNxk6PnZFXb9fr3', 'price_1UcX7VFryyNxk6PnIfdraQ43', 'price_1UcX7qFryyNxk6PnlaFy1MNC', 'price_1UcX7rFryyNxk6PnXwAMIi8C'],
  max: ['price_1Uc1MsFryyNxk6PneeEVp7eW', 'price_1UcX7tFryyNxk6PnoZrsVnha', 'price_1UcX7uFryyNxk6Pn28zHAjtn', 'price_1UcX7wFryyNxk6PnEQw2rwIK'],
  topup: ['price_1Uc1MuFryyNxk6Pns1vcptgt', 'price_1UcX7xFryyNxk6PnckMdTGKa', 'price_1UcX7zFryyNxk6Pnaygf17zZ', 'price_1UcX80FryyNxk6PnAEhdInnJ']
}
const OLD_IDS = new Set(Object.values(OLD).flat())

// The price list comes from the server's own file, so they can't drift apart.
export function wantedPrices() {
  const src = readFileSync(new URL('../supabase/functions/_shared/prices.ts', import.meta.url), 'utf8')
  const out = []
  const re = /^ {2}(\w+): \{ amount: (\d+), lookupKey: '([^']+)', mode: '(\w+)'(?:, interval: '(\w+)')?(?:, hours: (\d+))? \}/gm
  for (const [, kind, amount, key, , interval, hours] of src.matchAll(re)) {
    const plan = kind.startsWith('topup') ? 'topup' : kind.split('_')[0]
    out.push({ kind, plan, amount: Number(amount), key, interval: interval ?? null, hours: hours ? Number(hours) : null })
  }
  if (out.length !== 7) throw new Error(`Expected 7 prices in prices.ts, found ${out.length}`)
  return out
}

function encode(obj, prefix = '', out = new URLSearchParams()) {
  for (const [k, v] of Object.entries(obj)) {
    const name = prefix ? `${prefix}[${k}]` : k
    if (v !== null && typeof v === 'object') encode(v, name, out)
    else if (v !== undefined && v !== null) out.append(name, String(v))
  }
  return out
}

export function client(key) {
  const req = async (method, path, params, idem) => {
    const qs = method === 'GET' && params ? `?${encode(params)}` : ''
    const res = await fetch(`${API}/v1${path}${qs}`, {
      method,
      headers: {
        'Stripe-Version': API_VERSION,
        Authorization: `Bearer ${key}`,
        ...(method === 'POST' ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
        ...(idem ? { 'Idempotency-Key': idem } : {})
      },
      body: method === 'POST' ? encode(params ?? {}).toString() : undefined
    })
    const data = await res.json()
    if (!res.ok) throw new Error(`Stripe ${method} ${path}: ${data.error?.message ?? res.status}`)
    return data
  }
  const list = async (path, params = {}) => {
    const all = []
    for (let after; ; ) {
      const page = await req('GET', path, { limit: 100, ...params, ...(after ? { starting_after: after } : {}) })
      all.push(...page.data)
      if (!page.has_more) return all
      after = page.data.at(-1).id
    }
  }
  return { del: (p) => req('DELETE', p), get: (p, q) => req('GET', p, q), post: (p, b, idem) => req('POST', p, b, idem), list }
}

// Optional copy of the report (STRIPE_SETUP_LOG=file). Never contains the key.
const say = (text) => {
  console.log(text)
  if (process.env.STRIPE_SETUP_LOG) appendFileSync(process.env.STRIPE_SETUP_LOG, text + '\n')
}

const usd = (c) => '$' + (c % 100 ? (c / 100).toFixed(2) : c / 100)
const idOf = (x) => (typeof x === 'string' ? x : x?.id)

/** Everything that differs between a Stripe price and the list. */
export function problemsOf(price, w, productId) {
  const p = []
  if (!price.active) p.push('switched off')
  if (price.currency !== 'usd') p.push(`currency ${price.currency}`)
  if (price.unit_amount !== w.amount) p.push(`amount ${usd(price.unit_amount)}`)
  if ((price.recurring?.interval ?? null) !== w.interval) p.push(`interval ${price.recurring?.interval ?? 'one-time'}`)
  if (price.recurring && price.recurring.interval_count !== 1) p.push('interval count')
  if (price.metadata?.minutama_plan !== w.plan) p.push('metadata minutama_plan')
  if (w.hours && price.metadata?.minutama_hours !== String(w.hours)) p.push('metadata minutama_hours')
  if (idOf(price.product) !== productId) p.push('other product')
  return p
}

// ---------------------------------------------------------------- server secrets
function supabase(args) {
  const npx = join(dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npx-cli.js')
  return new Promise((resolve, reject) => {
    execFile(process.execPath, [npx, '--yes', 'supabase', ...args], { maxBuffer: 1e7 }, (err, out) =>
      // Never pass the CLI's own message on: it could quote a value.
      err ? reject(new Error(`the Supabase command "${args.slice(0, 2).join(' ')}" failed`)) : resolve(out)
    )
  })
}
export const server = {
  async names() {
    const out = await supabase(['secrets', 'list', `--remote=${SUPABASE_REF}`, '-o', 'json', '--yes'])
    return new Set(out.match(/\b[A-Z][A-Z0-9_]+\b/g) ?? [])
  },
  async save(values) {
    const dir = mkdtempSync(join(tmpdir(), 'mn-'))
    try {
      const file = join(dir, 's.env')
      writeFileSync(file, Object.entries(values).map(([k, v]) => `${k}=${v}`).join('\n'), { mode: 0o600 })
      await supabase(['secrets', 'set', `--remote=${SUPABASE_REF}`, '--env-file', file, '--yes'])
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  }
}

// ------------------------------------------------------------------ new account
export async function run(stripe, mode, { key, srv = server, log = say, live = true } = {}) {
  const apply = mode === 'apply'
  const wanted = wantedPrices()
  let bad = 0
  const ok = (good, text) => {
    if (!good) bad++
    log(`${good ? 'OK ' : '!! '} ${text}`)
  }

  // A restricted key may not read the account; that is not needed for the rest.
  const account = live ? await stripe.get('/account').catch(() => null) : null
  if (live && !account) log('..  account status: this key may not read it, look in Stripe')
  if (account) {
    ok(account.details_submitted && account.charges_enabled, `account can take payments${account.charges_enabled ? '' : ': NO, finish the activation in Stripe'}`)
    ok(account.payouts_enabled, `payouts to your bank${account.payouts_enabled ? '' : ': off, add a bank account in Stripe'}`)
  }

  const found = (await stripe.list('/products', { active: true })).filter((p) => p.metadata?.app === 'minutama')
  const products = {}
  for (const [plan, def] of Object.entries(PRODUCTS)) {
    products[plan] = found.find((p) => p.metadata.minutama_plan === plan)
    if (!products[plan] && apply) {
      products[plan] = await stripe.post('/products', { ...def, metadata: { app: 'minutama', minutama_plan: plan } }, `minutama-product-${plan}-1`)
      log(`+   created product ${def.name}`)
    }
    ok(products[plan], `product ${def.name}${products[plan] ? '' : ': missing'}`)
  }

  const byKey = async () =>
    new Map((await stripe.get('/prices', { lookup_keys: wanted.map((w) => w.key), limit: 100 })).data.map((p) => [p.lookup_key, p]))
  let now = await byKey()
  if (apply) {
    for (const w of wanted.filter((x) => !now.has(x.key))) {
      await stripe.post(
        '/prices',
        {
          product: products[w.plan].id,
          currency: 'usd',
          unit_amount: w.amount,
          lookup_key: w.key,
          nickname: `Minutama ${w.kind}`,
          tax_behavior: 'inclusive',
          ...(w.interval ? { recurring: { interval: w.interval } } : {}),
          metadata: { app: 'minutama', minutama_plan: w.plan, ...(w.hours ? { minutama_hours: w.hours } : {}) }
        },
        `minutama-price-${w.key}`
      )
      log(`+   created price ${w.kind} ${usd(w.amount)}`)
    }
    now = await byKey()
  }
  const problems = (w) => (now.has(w.key) ? problemsOf(now.get(w.key), w, products[w.plan]?.id) : ['missing'])
  for (const w of wanted) {
    const p = problems(w)
    ok(!p.length, `price ${w.kind} ${usd(w.amount)}${w.interval ? '/' + w.interval : ''}${p.length ? ': ' + p.join(', ') : ''}`)
  }
  if (apply && wanted.some((w) => problems(w).length)) throw new Error('A price is different from the list; the portal, webhook and secrets were not touched.')

  // Customer portal: cancel, switch plan, card, invoices.
  let portal = (await stripe.list('/billing_portal/configurations', { active: true })).find((c) => c.metadata?.app === 'minutama')
  if (!portal && apply) {
    portal = await stripe.post('/billing_portal/configurations', {
      business_profile: { headline: 'Minutama', privacy_policy_url: 'https://minutama.com/privacy', terms_of_service_url: 'https://minutama.com/terms' },
      default_return_url: 'https://minutama.com/account',
      login_page: { enabled: true },
      metadata: { app: 'minutama' },
      features: {
        subscription_cancel: { enabled: true, mode: 'at_period_end' },
        invoice_history: { enabled: true },
        payment_method_update: { enabled: true },
        customer_update: { enabled: true, allowed_updates: ['email', 'address', 'name'] },
        subscription_update: {
          enabled: true,
          default_allowed_updates: ['price'],
          proration_behavior: 'create_prorations',
          products: ['pro', 'max'].map((plan) => ({
            product: products[plan].id,
            prices: wanted.filter((w) => w.plan === plan).map((w) => now.get(w.key).id)
          }))
        }
      }
    })
    log('+   created the customer portal')
  }
  ok(portal?.login_page?.url, `customer portal${portal ? (portal.login_page?.url ? ' ' + portal.login_page.url : ': no login page') : ': missing'}`)

  // Webhook. Its signing secret is shown only once, at creation: if the server
  // does not have it, the webhook is made again.
  const hooks = (await stripe.list('/webhook_endpoints')).filter((h) => h.url === WEBHOOK_URL)
  const good = (h) => h.status === 'enabled' && WEBHOOK_EVENTS.every((e) => h.enabled_events.includes(e) || h.enabled_events.includes('*'))
  const stored = await srv.names()
  if (apply) {
    const values = { STRIPE_NEW_SECRET_KEY: key, STRIPE_NEW_PORTAL_CONFIG: portal.id, STRIPE_NEW_PORTAL_LOGIN: portal.login_page.url }
    let made
    if (hooks.length !== 1 || !good(hooks[0]) || !stored.has('STRIPE_NEW_WEBHOOK_SECRET')) {
      made = await stripe.post('/webhook_endpoints', { url: WEBHOOK_URL, enabled_events: WEBHOOK_EVENTS, api_version: API_VERSION, metadata: { app: 'minutama' } })
      values.STRIPE_NEW_WEBHOOK_SECRET = made.secret
    }
    try {
      await srv.save(values)
    } catch (err) {
      if (made) await stripe.del(`/webhook_endpoints/${made.id}`)
      throw err
    }
    Object.keys(values).forEach((n) => stored.add(n))
    if (made) {
      for (const h of hooks.splice(0)) await stripe.del(`/webhook_endpoints/${h.id}`)
      hooks.push(made)
      log('+   created the webhook')
    }
    log('+   saved the secrets on the server')
  }
  ok(hooks.length === 1 && good(hooks[0]), `webhook${hooks.length ? (hooks.length > 1 ? ': more than one' : ' ' + hooks[0].status) : ': missing'}`)
  const missing = SECRETS.filter((n) => !stored.has(n))
  ok(!missing.length, `server secrets${missing.length ? ' missing: ' + missing.join(', ') : ''}`)
  log(bad ? `\n${bad} to do.` : '\nAll good.')
  return { bad }
}

// ------------------------------------------------------------------ old account
export async function retire(stripe, log = say) {
  for (const link of await stripe.list('/payment_links', { active: true })) {
    const items = await stripe.list(`/payment_links/${link.id}/line_items`)
    if (!items.length || !items.every((i) => OLD_IDS.has(idOf(i.price)))) continue
    await stripe.post(`/payment_links/${link.id}`, { active: false })
    log(`-   Payment Link off: ${link.url}`)
  }
  for (const id of OLD_IDS) {
    const price = await stripe.get(`/prices/${id}`)
    if (!price.active) continue
    const product = await stripe.get(`/products/${idOf(price.product)}`)
    if (!/minutama/i.test(product.name)) throw new Error(`Price ${id} is not a Minutama price; stopped.`)
    // A product's default price can't be archived.
    if (idOf(product.default_price) === id) await stripe.post(`/products/${product.id}`, { default_price: '' })
    await stripe.post(`/prices/${id}`, { active: false })
    log(`-   old price off: ${usd(price.unit_amount)} (${id})`)
  }
}

function ask(question) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout })
    rl.question(question, (a) => {
      rl.close()
      resolve(a.trim())
    })
  })
}

// The key is never shown: one * per character, so you can see a paste arrived.
export function askKey(label = 'Stripe secret key') {
  const { stdin, stdout } = process
  stdout.write(`${label} (shown as *, then press Enter): `)
  if (!stdin.isTTY) return ask('')
  return new Promise((resolve, reject) => {
    let key = ''
    stdin.setRawMode(true)
    stdin.setEncoding('utf8')
    stdin.resume()
    const done = (fn, v) => {
      stdin.off('data', onData)
      stdin.setRawMode(false)
      stdin.pause()
      stdout.write('\n')
      fn(v)
    }
    const onData = (chunk) => {
      // Bracketed paste wraps the text in escape sequences.
      for (const c of chunk.replace(/\x1b\[\d+~/g, '')) {
        if (c === '\r' || c === '\n') return done(resolve, key.trim())
        if (c === '\x03') return done(reject, new Error('cancelled'))
        if (c === '\x7f' || c === '\b') {
          if (key) stdout.write('\b \b')
          key = key.slice(0, -1)
        } else if (c >= ' ') {
          key += c
          stdout.write('*')
        }
      }
    }
    stdin.on('data', onData)
  })
}

if (process.argv[1]?.endsWith('stripe-setup.mjs')) {
  const mode = process.argv[2] ?? 'check'
  if (!['check', 'setup', 'retire'].includes(mode)) {
    console.error('Use: node scripts/stripe-setup.mjs [check|setup|retire]')
    process.exit(1)
  }
  const account = mode === 'retire' ? OLD_ACCOUNT : NEW_ACCOUNT
  const hide = (text) => text.replace(/(sk|rk|whsec)_\w+/g, '$1_…')
  try {
    const key = await askKey()
    if (!/^(sk|rk)_(live|test)_\w+$/.test(key)) throw new Error('This does not look like a Stripe secret key (sk_live_…).')
    // The account id is part of every key: stop on a key of another account.
    if (!key.includes(account)) throw new Error(`This key is for another Stripe account (needed: …${account}). Nothing was changed.`)
    if (!key.includes('_live_')) throw new Error('Enter the live key, not the test one. Nothing was changed.')
    say(`Stripe account …${account}, LIVE · ${mode}\n`)
    const stripe = client(key)
    if (mode === 'retire') {
      const yes = await ask('Switch off the old prices and Payment Links? (yes/no) ')
      if (/^y(es)?$/i.test(yes)) await retire(stripe)
      else say('Nothing was changed.')
    } else {
      await run(stripe, 'check')
      if (mode === 'setup') {
        const yes = await ask('\nCreate what is missing and save this key in the Minutama server settings (Supabase)? (yes/no) ')
        if (!/^y(es)?$/i.test(yes)) say('Nothing was changed.')
        else {
          console.log('')
          await run(stripe, 'apply', { key })
        }
      }
    }
    say('Finished.')
  } catch (err) {
    say('Stopped: ' + hide(err.message))
    process.exitCode = 1
  }
}
