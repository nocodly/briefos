// =============================================================================
// Stripe for Minutama: check, create the new prices, retire the old ones.
//
//   node scripts/stripe-setup.mjs           check only (changes nothing)
//   node scripts/stripe-setup.mjs setup   check, show the result, ask, then apply
//   node scripts/stripe-setup.mjs apply     create missing prices, update the
//                                           customer portal's plan list
//   node scripts/stripe-setup.mjs retire    switch off old prices and the
//                                           Payment Links that use them
//
// The secret key is typed in (hidden) and never stored. Only Minutama objects
// are touched: products are found through the known old Minutama prices below,
// because other apps share this Stripe account. Existing subscriptions keep
// the price they were bought at.
// =============================================================================

import { appendFileSync, readFileSync } from 'node:fs'
import { createInterface } from 'node:readline'

const API = process.env.STRIPE_API_BASE ?? 'https://api.stripe.com'
/** Minutama's Stripe account (acct_1TUp6aFryyNxk6Pn). */
const ACCOUNT = 'TUp6aFryyNxk6Pn'
const WEBHOOK_URL = 'https://ijxqtdthzrhkbcxvllei.supabase.co/functions/v1/stripe-webhook'
const WEBHOOK_EVENTS = [
  'checkout.session.completed',
  'customer.subscription.updated',
  'customer.subscription.deleted',
  'invoice.payment_failed'
]
const PORTAL_CONFIG = process.env.STRIPE_PORTAL_CONFIG ?? 'bpc_1UcOR6FryyNxk6Pn6TxG41OA'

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
  return { get: (p, q) => req('GET', p, q), post: (p, b, idem) => req('POST', p, b, idem), list }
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

export async function run(stripe, mode, log = say) {
  const wanted = wantedPrices()
  let bad = 0
  const ok = (good, text) => {
    if (!good) bad++
    log(`${good ? 'OK ' : '!! '} ${text}`)
  }

  // Products: through the old prices, which are certainly ours.
  const products = {}
  for (const plan of ['pro', 'max', 'topup']) {
    const old = await stripe.get(`/prices/${OLD[plan][0]}`)
    const product = await stripe.get(`/products/${idOf(old.product)}`)
    products[plan] = product
    ok(product.active && /minutama/i.test(product.name) , `product ${plan}: ${product.name}${product.active ? '' : ' (switched off)'}`)
  }
  if (new Set(Object.values(products).map((p) => p.id)).size !== 3 || Object.values(products).some((p) => !/minutama/i.test(p.name))) {
    throw new Error('The products do not look like Minutama Pro / Pro Max / extra hours. Nothing was changed.')
  }

  const byKey = async () => {
    const found = await stripe.get('/prices', { lookup_keys: wanted.map((w) => w.key), limit: 100 })
    return new Map(found.data.map((p) => [p.lookup_key, p]))
  }
  let now = await byKey()
  if (mode === 'apply') {
    for (const w of wanted.filter((x) => !now.has(x.key))) {
      const created = await stripe.post(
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
      log(`+   created ${w.kind} ${usd(w.amount)} (${created.id})`)
    }
    now = await byKey()
  }
  for (const w of wanted) {
    const price = now.get(w.key)
    const problems = price ? problemsOf(price, w, products[w.plan].id) : ['missing']
    ok(!problems.length, `price ${w.kind} ${usd(w.amount)}${w.interval ? '/' + w.interval : ''}${problems.length ? ': ' + problems.join(', ') : ''}`)
  }
  const ready = wanted.every((w) => now.has(w.key) && !problemsOf(now.get(w.key), w, products[w.plan].id).length)

  // Customer portal: which plans a subscriber can switch to.
  const config = await stripe.get(`/billing_portal/configurations/${PORTAL_CONFIG}`)
  ok(config.active, `customer portal configuration ${config.active ? 'on' : 'switched off'}`)
  ok(config.features.subscription_cancel?.enabled, 'customer portal: cancelling is allowed')
  const sub = config.features.subscription_update
  const want = ['pro', 'max'].map((plan) => ({
    product: products[plan].id,
    prices: wanted.filter((w) => w.plan === plan).map((w) => now.get(w.key)?.id).filter(Boolean)
  }))
  const same = (list) =>
    Array.isArray(list) &&
    list.length === want.length &&
    want.every((x) => {
      const y = list.find((z) => z.product === x.product)
      return y && [...y.prices].sort().join() === [...x.prices].sort().join()
    })
  let portalList = sub?.products
  if (sub?.enabled && !portalList) {
    const full = await stripe.get(`/billing_portal/configurations/${PORTAL_CONFIG}`, { expand: ['features.subscription_update.products'] })
    portalList = full.features.subscription_update.products
  }
  if (mode === 'apply' && ready && sub?.enabled && !same(portalList)) {
    await stripe.post(`/billing_portal/configurations/${PORTAL_CONFIG}`, {
      features: { subscription_update: { enabled: true, default_allowed_updates: sub.default_allowed_updates, proration_behavior: sub.proration_behavior, products: want } }
    })
    const full = await stripe.get(`/billing_portal/configurations/${PORTAL_CONFIG}`, { expand: ['features.subscription_update.products'] })
    portalList = full.features.subscription_update.products
    log('+   customer portal now offers the new plans')
  }
  ok(!sub?.enabled || same(portalList), `customer portal: ${sub?.enabled ? 'plans to switch to' : 'plan switching is off'}`)

  // Webhook that grants plans and hours.
  const hook = (await stripe.list('/webhook_endpoints')).find((h) => h.url === WEBHOOK_URL)
  ok(hook?.status === 'enabled', `webhook ${hook ? hook.status : 'not found'}`)
  if (hook) {
    const missing = hook.enabled_events.includes('*') ? [] : WEBHOOK_EVENTS.filter((e) => !hook.enabled_events.includes(e))
    ok(!missing.length, `webhook events${missing.length ? ' missing: ' + missing.join(', ') : ''}`)
  }

  // Old prices and Payment Links (old app versions could still open the links).
  const links = []
  for (const link of await stripe.list('/payment_links', { active: true })) {
    const items = await stripe.list(`/payment_links/${link.id}/line_items`)
    if (items.length && items.every((i) => OLD_IDS.has(idOf(i.price)))) links.push(link)
  }
  if (mode === 'retire') {
    if (!ready) throw new Error('The new prices are not ready yet. Run "apply" first; nothing was switched off.')
    for (const link of links.splice(0)) {
      await stripe.post(`/payment_links/${link.id}`, { active: false })
      log(`-   Payment Link off: ${link.url}`)
    }
    // A product's default price can't be archived: point it at the new one.
    const main = { pro: 'pro', max: 'max', topup: 'topup10' }
    for (const plan of ['pro', 'max', 'topup']) {
      if (OLD_IDS.has(idOf(products[plan].default_price))) {
        await stripe.post(`/products/${products[plan].id}`, { default_price: now.get(wanted.find((w) => w.kind === main[plan]).key).id })
      }
    }
  }
  let oldOn = 0
  for (const id of OLD_IDS) {
    const price = await stripe.get(`/prices/${id}`)
    if (!price.active) continue
    if (mode === 'retire') {
      await stripe.post(`/prices/${id}`, { active: false })
      log(`-   old price off: ${usd(price.unit_amount)} (${id})`)
    } else oldOn++
  }
  ok(!links.length, `old Payment Links still open: ${links.length}`)
  ok(!oldOn, `old prices still on: ${oldOn}`)
  log(bad ? `\n${bad} to do.` : '\nAll good.')
  return { bad, ready }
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
function askKey() {
  const { stdin, stdout } = process
  stdout.write('Stripe secret key (shown as *, then press Enter): ')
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
  if (!['check', 'setup', 'apply', 'retire'].includes(mode)) {
    console.error('Use: node scripts/stripe-setup.mjs [check|apply|retire]')
    process.exit(1)
  }
  try {
    const key = process.env.STRIPE_SECRET_KEY ?? (await askKey())
    if (!/^(sk|rk)_(live|test)_/.test(key)) throw new Error('This does not look like a Stripe secret key (sk_… or rk_…).')
    // The account id is part of every key: stop on a key of another account.
    if (!key.includes(ACCOUNT)) throw new Error(`This key is for another Stripe account (Minutama is …${ACCOUNT}). Nothing was changed.`)
    if (!key.includes('_live_')) throw new Error('Minutama uses live mode: enter the live key. Nothing was changed.')
    say(`Stripe account …${ACCOUNT}, LIVE · ${mode}\n`)
    const stripe = client(key)
    if (mode === 'setup') {
      const { ready } = await run(stripe, 'check')
      const yes = await ask(ready ? '\nPrices exist. Update the customer portal if needed? (yes/no) ' : '\nCreate the 7 new prices and update the customer portal? (yes/no) ')
      if (!/^y(es)?$/i.test(yes)) say('Nothing was changed.')
      else {
        console.log('')
        await run(stripe, 'apply')
      }
    } else await run(stripe, mode)
    say('Finished.')
  } catch (err) {
    // Stripe masks the key in its messages; mask it here too, to be sure.
    say('Stopped: ' + err.message.replace(/(sk|rk)_\w+/g, '$1_…'))
    process.exitCode = 1
  }
}
