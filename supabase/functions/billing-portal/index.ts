import { ApiError, adminClient, authenticate, json, serve } from '../_shared/http.ts'
import { customerIn, newStripe, oldStripe } from '../_shared/stripe.ts'

// =============================================================================
// POST /billing-portal   → { url }
// Opens the Stripe Customer Portal (Minutama configuration) for the caller:
// cancel, switch Pro ↔ Pro Max, update card, download invoices.
// The portal of the Stripe account the customer belongs to is used.
// Users without a Stripe customer get the hosted login page instead.
// =============================================================================

const OLD_PORTAL_CONFIG = Deno.env.get('STRIPE_PORTAL_CONFIG') ?? 'bpc_1UcOR6FryyNxk6Pn6TxG41OA'
const OLD_LOGIN_URL = 'https://billing.stripe.com/p/login/aFaaEX7V59w4baj1wG5Vu00'

serve(async (req) => {
  const auth = await authenticate(req)
  const { data: profile, error } = await adminClient()
    .from('profiles')
    .select('stripe_customer_id')
    .eq('id', auth.userId)
    .maybeSingle()
  if (error) throw new Error(`profile lookup failed: ${error.message}`)

  const login = { url: Deno.env.get('STRIPE_NEW_PORTAL_LOGIN') ?? OLD_LOGIN_URL, login: true }
  const customer = profile?.stripe_customer_id as string | null | undefined
  if (!customer) return json(login)

  try {
    for (const [stripe, configuration] of [
      [newStripe(), Deno.env.get('STRIPE_NEW_PORTAL_CONFIG')],
      [oldStripe(), OLD_PORTAL_CONFIG]
    ] as const) {
      if (!stripe || !(await customerIn(stripe, customer))) continue
      const session = await stripe.billingPortal.sessions.create({
        customer,
        configuration,
        return_url: 'https://minutama.com/account'
      })
      return json({ url: session.url })
    }
  } catch (err) {
    console.error('[billing-portal] stripe error', (err as Error).message)
    throw new ApiError(502, 'portal_failed', 'Could not open subscription settings. Please try again.')
  }
  return json(login)
})
