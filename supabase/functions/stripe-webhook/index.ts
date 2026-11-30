import Stripe from 'https://esm.sh/stripe@14?target=deno'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2?target=deno'
import { isMissing, newStripe, oldStripe } from '../_shared/stripe.ts'

// =============================================================================
// Stripe webhook — the ONLY place that grants or removes a paid plan.
// Handles the full subscription lifecycle:
//   checkout.session.completed      → subscription: link customer, plan = pro|max
//                                     one-time top-up: + the pack's recording hours
//                                     (price metadata.minutama_hours, 10 if missing)
//   (prices carry metadata.minutama_plan = 'pro' | 'max' | 'topup';
//    a price without it — the legacy $12 Pro — counts as 'pro')
//   customer.subscription.updated   → sync plan from subscription status
//   customer.subscription.deleted   → plan = trial
//   invoice.payment_failed          → record status (Stripe retries; access
//                                     is removed when the sub is canceled)
// Both Stripe accounts send events here (_shared/stripe.ts); the signing secret
// that fits tells which account an event came from.
// Required secrets: those of _shared/stripe.ts,
//                   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
// Stripe events to enable: the four above.
// =============================================================================

const ACCOUNTS = [
  { name: 'new', stripe: newStripe(), secret: Deno.env.get('STRIPE_NEW_WEBHOOK_SECRET') },
  { name: 'old', stripe: oldStripe(), secret: Deno.env.get('STRIPE_WEBHOOK_SECRET') }
].flatMap((a) => (a.stripe && a.secret ? [{ name: a.name, stripe: a.stripe, secret: a.secret }] : []))
type Account = (typeof ACCOUNTS)[number]
const NO_VAT_FOOTER = 'Gemäß § 19 UStG wird keine Umsatzsteuer berechnet. / No VAT charged (small business, § 19 UStG).'

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

// Subscription statuses that keep paid access. past_due keeps access while
// Stripe retries the card (grace period); anything else falls back to free.
const PAID_STATUSES = new Set<Stripe.Subscription.Status>(['active', 'trialing', 'past_due'])

type PaidPlan = 'pro' | 'max'

function planOfSubscription(sub: Stripe.Subscription): PaidPlan {
  const meta = sub.items?.data?.[0]?.price?.metadata?.minutama_plan
  return meta === 'max' ? 'max' : 'pro'
}

function planFor(sub: Stripe.Subscription): PaidPlan | 'trial' {
  return PAID_STATUSES.has(sub.status) ? planOfSubscription(sub) : 'trial'
}

/** Hours in a top-up pack; packs sold before 30 Nov 2026 have no metadata (10 h). */
function packHours(price: Stripe.Price | null): number {
  const h = Number(price?.metadata?.minutama_hours ?? 10)
  return Number.isInteger(h) && h > 0 && h <= 100 ? h : 10
}

// Since API 2025-03-31 ("basil") current_period_end lives on subscription
// items, not on the subscription. Event payloads use the endpoint's API version
// (2026-04-22.dahlia), so read both locations and never throw on a missing one.
function periodEnd(sub: Stripe.Subscription): string | null {
  const raw = sub as unknown as {
    current_period_end?: number
    items?: { data?: { current_period_end?: number }[] }
  }
  const ts = raw.current_period_end ?? raw.items?.data?.[0]?.current_period_end
  return typeof ts === 'number' ? new Date(ts * 1000).toISOString() : null
}

async function updateBy(column: 'id' | 'stripe_customer_id', value: string, fields: Record<string, unknown>) {
  const { data, error } = await supabase
    .from('profiles')
    .update({ ...fields, updated_at: new Date().toISOString() })
    .eq(column, value)
    .select('id')
  if (error) throw new Error(`supabase update failed: ${error.message}`)
  if (!data || data.length === 0) {
    console.warn(`[stripe-webhook] no profile matched ${column}=${value}`)
  }
}

// The Stripe account may also serve OTHER products (other apps share it), and
// a webhook endpoint receives every event of the account. Only act on
// checkouts that clearly belong to Minutama: a client_reference_id that is a
// user in OUR profiles table. Everything else is acknowledged and ignored, so
// Stripe never retries/disables the endpoint because of foreign events.
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function isOurUser(userId: string): Promise<boolean> {
  if (!UUID_RE.test(userId)) return false
  const { data, error } = await supabase.from('profiles').select('id').eq('id', userId).maybeSingle()
  if (error) throw new Error(`profile lookup failed: ${error.message}`)
  return Boolean(data)
}

async function alreadyHandled(eventKey: string): Promise<boolean> {
  const { error } = await supabase.from('stripe_events').insert({ id: eventKey })
  if (!error) return false
  if (error.code === '23505') return true // duplicate → processed before
  throw new Error(`stripe_events insert failed: ${error.message}`)
}

// End a subscription replaced by a new checkout. It may be in the other account;
// its unused time can't move between accounts, so the owner has to refund it.
async function cancelPrevious(current: Account, id: string) {
  for (const a of [current, ...ACCOUNTS.filter((x) => x !== current)]) {
    try {
      await a.stripe.subscriptions.cancel(id, { prorate: true })
      console.log(`[stripe-webhook] canceled previous subscription ${id} (${a.name} account)`)
      if (a !== current) console.error(`[stripe-webhook] REFUND BY HAND: unused time of ${id} in the ${a.name} account`)
      return
    } catch (err) {
      if (!isMissing(err)) {
        console.warn(`[stripe-webhook] could not cancel ${id}:`, (err as Error).message)
        return
      }
    }
  }
  console.warn(`[stripe-webhook] previous subscription ${id} not found`)
}

async function handleCheckoutCompleted(account: Account, session: Stripe.Checkout.Session) {
  const { stripe } = account
  const userId = session.client_reference_id
  if (!userId || !(await isOurUser(userId))) {
    console.log(`[stripe-webhook] ignoring checkout ${session.id}: not a Minutama user`)
    return
  }

  const customerId = typeof session.customer === 'string' ? session.customer : session.customer?.id

  // One-time purchase → recording-hours top-up.
  if (session.mode === 'payment') {
    if (session.payment_status !== 'paid') return
    const items = await stripe.checkout.sessions.listLineItems(session.id, { expand: ['data.price'] })
    const hours = items.data
      .filter((li) => (li.price as Stripe.Price | null)?.metadata?.minutama_plan === 'topup')
      .reduce((n, li) => n + (li.quantity ?? 1) * packHours(li.price as Stripe.Price | null), 0)
    if (hours === 0) {
      console.log(`[stripe-webhook] checkout ${session.id}: no Minutama top-up items`)
      return
    }
    if (await alreadyHandled(`topup:${session.id}`)) return
    const { error } = await supabase.rpc('add_bonus_hours', { p_user: userId, p_hours: hours })
    if (error) {
      // Forget the event so Stripe's retry credits the hours.
      await supabase.from('stripe_events').delete().eq('id', `topup:${session.id}`)
      throw new Error(`add_bonus_hours failed: ${error.message}`)
    }
    // A running subscription is found by its customer, which may be in the old
    // account: a pack bought here must not replace it.
    const { data: prof } = await supabase.from('profiles').select('plan, stripe_subscription_id').eq('id', userId).maybeSingle()
    const subscribed = prof?.stripe_subscription_id && prof.plan !== 'trial'
    if (customerId && !subscribed) await updateBy('id', userId, { stripe_customer_id: customerId })
    console.log(`[stripe-webhook] top-up for ${userId}: +${hours} h`)
    return
  }

  const subId = typeof session.subscription === 'string' ? session.subscription : session.subscription?.id
  const fields: Record<string, unknown> = { plan: 'pro', stripe_customer_id: customerId ?? null }
  if (subId) {
    const sub = await stripe.subscriptions.retrieve(subId)
    fields.stripe_subscription_id = sub.id
    fields.subscription_status = sub.status
    fields.current_period_end = periodEnd(sub)
    fields.plan = planFor(sub)

    // Switching Pro ↔ Max through a new checkout: end the previous
    // subscription so the user is never billed twice.
    const { data: prev } = await supabase.from('profiles').select('stripe_subscription_id').eq('id', userId).maybeSingle()
    const oldId = prev?.stripe_subscription_id as string | null | undefined
    if (oldId && oldId !== sub.id) await cancelPrevious(account, oldId)
  }
  await updateBy('id', userId, fields)
  // Small business (§ 19 UStG): every renewal invoice must say no VAT is charged.
  if (customerId) {
    try {
      await stripe.customers.update(customerId, { invoice_settings: { footer: NO_VAT_FOOTER } })
    } catch (err) {
      console.warn('[stripe-webhook] could not set invoice footer:', (err as Error).message)
    }
  }
  console.log(`[stripe-webhook] checkout completed for user ${userId} → ${fields.plan}`)
}

async function handleSubscriptionChange(sub: Stripe.Subscription, deleted: boolean) {
  const customerId = typeof sub.customer === 'string' ? sub.customer : sub.customer.id
  // Ignore events of a subscription that is no longer the user's current one
  // (e.g. the old Pro after moving to Max).
  const { data: prof } = await supabase
    .from('profiles')
    .select('stripe_subscription_id')
    .eq('stripe_customer_id', customerId)
    .maybeSingle()
  if (prof?.stripe_subscription_id && prof.stripe_subscription_id !== sub.id) {
    console.log(`[stripe-webhook] ignoring ${sub.id}: not the current subscription`)
    return
  }
  const plan = deleted ? 'trial' : planFor(sub)
  await updateBy('stripe_customer_id', customerId, {
    plan,
    stripe_subscription_id: sub.id,
    subscription_status: deleted ? 'canceled' : sub.status,
    current_period_end: periodEnd(sub)
  })
  console.log(`[stripe-webhook] subscription ${sub.id} (${sub.status}) → ${plan}`)
}

async function handlePaymentFailed(invoice: Stripe.Invoice) {
  const customerId = typeof invoice.customer === 'string' ? invoice.customer : invoice.customer?.id
  if (!customerId) return
  await updateBy('stripe_customer_id', customerId, { subscription_status: 'past_due' })
  console.log(`[stripe-webhook] payment failed for customer ${customerId}`)
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 })

  const sig = req.headers.get('stripe-signature')
  if (!sig) return new Response('Missing signature', { status: 400 })

  const body = await req.text()
  let event: Stripe.Event | undefined
  let account: Account | undefined
  let failure: unknown
  for (const a of ACCOUNTS) {
    try {
      event = await a.stripe.webhooks.constructEventAsync(body, sig, a.secret)
      account = a
      break
    } catch (err) {
      failure = err
    }
  }
  if (!event || !account) {
    console.error('[stripe-webhook] signature verification failed:', failure)
    return new Response('Invalid signature', { status: 400 })
  }

  console.log('[stripe-webhook] event:', account.name, event.type, event.id)

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutCompleted(account, event.data.object as Stripe.Checkout.Session)
        break
      case 'customer.subscription.updated':
        await handleSubscriptionChange(event.data.object as Stripe.Subscription, false)
        break
      case 'customer.subscription.deleted':
        await handleSubscriptionChange(event.data.object as Stripe.Subscription, true)
        break
      case 'invoice.payment_failed':
        await handlePaymentFailed(event.data.object as Stripe.Invoice)
        break
      default:
        // Ignore other events.
        break
    }
  } catch (err) {
    // 500 makes Stripe retry the event later.
    console.error('[stripe-webhook] handler failed:', err)
    return new Response('Handler error', { status: 500 })
  }

  return new Response('ok', { status: 200 })
})
