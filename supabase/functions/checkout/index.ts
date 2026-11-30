import { ApiError, adminClient, authenticate, json, serve } from '../_shared/http.ts'
import { PRICES, priceKind } from '../_shared/prices.ts'
import { customerIn, newStripe } from '../_shared/stripe.ts'

// =============================================================================
// POST /checkout   { kind: PriceKind, quote?: true }
// → { url } (Stripe Checkout) or, with quote, the price list only.
//
// One price list for every country (_shared/prices.ts). The Stripe price is
// found by its lookup key and must match the list exactly — otherwise no
// checkout is opened, so nobody can be charged a price we don't show.
// The Stripe webhook grants the plan / hours.
// =============================================================================

const NO_VAT = 'Gemäß § 19 UStG wird keine Umsatzsteuer berechnet. / No VAT charged (small business, § 19 UStG).'
const SUBMIT_TEXT =
  'No VAT is charged (small business under § 19 UStG). By paying you agree to the Terms at minutama.com/terms. ' +
  'You can withdraw within 14 days for a full refund: write to hello@minutama.com. Cancel anytime at minutama.com/account.'

serve(async (req) => {
  const auth = await authenticate(req)
  let body: { kind?: string; quote?: boolean }
  try {
    body = await req.json()
  } catch {
    throw new ApiError(400, 'bad_request', 'Expected JSON body.')
  }
  if (body.quote) {
    return json({ prices: Object.fromEntries(Object.entries(PRICES).map(([k, p]) => [k, p.amount])) })
  }

  const kind = priceKind(body.kind)
  if (!kind) throw new ApiError(400, 'bad_request', 'Unknown plan.')
  const def = PRICES[kind]

  const db = adminClient()
  const { data: profile } = await db.from('profiles').select('stripe_customer_id').eq('id', auth.userId).maybeSingle()
  const { data: user } = await db.auth.admin.getUserById(auth.userId)

  const stripe = newStripe()
  if (!stripe) throw new ApiError(503, 'price_unavailable', 'Payments are not available right now. Please try again later.')
  try {
    // Customers of the old Stripe account don't exist here: they get a new one.
    const customer = await customerIn(stripe, profile?.stripe_customer_id as string | null)
    const found = await stripe.prices.list({ lookup_keys: [def.lookupKey], active: true, limit: 1 })
    const price = found.data[0]
    if (
      !price ||
      price.currency !== 'usd' ||
      price.unit_amount !== def.amount ||
      (price.recurring?.interval ?? null) !== (def.interval ?? null) ||
      (price.recurring && price.recurring.interval_count !== 1)
    ) {
      console.error('[checkout] Stripe price missing or different', def.lookupKey, price?.id, price?.unit_amount)
      throw new ApiError(503, 'price_unavailable', 'Payments are not available right now. Please try again later.')
    }

    const metadata = { app: 'minutama', minutama_plan: kind }
    const common = {
      line_items: [{ price: price.id, quantity: 1 }],
      client_reference_id: auth.userId,
      metadata,
      custom_text: { submit: { message: SUBMIT_TEXT } },
      cancel_url: 'https://minutama.com/#pricing',
      allow_promotion_codes: true,
      ...(customer ? { customer } : { customer_email: user?.user?.email ?? undefined })
    }
    const session =
      def.mode === 'payment'
        ? await stripe.checkout.sessions.create({
            ...common,
            mode: 'payment',
            success_url: 'https://minutama.com/welcome-pro?topup=1',
            invoice_creation: { enabled: true, invoice_data: { footer: NO_VAT, metadata } },
            ...(customer ? {} : { customer_creation: 'always' as const })
          })
        : await stripe.checkout.sessions.create({
            ...common,
            mode: 'subscription',
            success_url: 'https://minutama.com/welcome-pro',
            subscription_data: { metadata }
          })
    console.log('[checkout]', auth.userId, kind)
    return json({ url: session.url })
  } catch (err) {
    if (err instanceof ApiError) throw err
    console.error('[checkout] stripe error', (err as Error).message)
    throw new ApiError(502, 'checkout_failed', 'Could not open checkout. Please try again.')
  }
})
