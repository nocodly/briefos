import Stripe from 'https://esm.sh/stripe@14?target=deno'

// =============================================================================
// Two Stripe accounts:
//   new  acct_1UhagOFkPGGSkB30  Minutama only; every new purchase goes here
//   old  acct_1TUp6aFryyNxk6Pn  shared with other apps; only subscriptions
//                               bought before the move still live here
// Secrets: STRIPE_NEW_SECRET_KEY, STRIPE_NEW_WEBHOOK_SECRET,
//          STRIPE_NEW_PORTAL_CONFIG, STRIPE_NEW_PORTAL_LOGIN (new account,
//          saved by scripts/stripe-setup.mjs);
//          STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET (old account).
// =============================================================================

const API_VERSION = '2024-04-10'

function open(name: string): Stripe | null {
  const key = Deno.env.get(name)
  return key ? new Stripe(key, { apiVersion: API_VERSION }) : null
}

export const newStripe = () => open('STRIPE_NEW_SECRET_KEY')
export const oldStripe = () => open('STRIPE_SECRET_KEY')

export function isMissing(err: unknown): boolean {
  return (err as { code?: string })?.code === 'resource_missing'
}

/** The customer id if it exists in this account, undefined if it doesn't. */
export async function customerIn(stripe: Stripe, id: string | null | undefined): Promise<string | undefined> {
  if (!id) return undefined
  try {
    const c = await stripe.customers.retrieve(id)
    return c.deleted ? undefined : c.id
  } catch (err) {
    if (isMissing(err)) return undefined
    throw err
  }
}
