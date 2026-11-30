import { supabase } from './supabaseClient'
import { track } from './track'

// =============================================================================
// Billing in the app. One price list for every country — KEEP IN SYNC with
// supabase/functions/_shared/prices.ts (the server refuses to open a checkout
// whose Stripe price differs from its list). No Payment Link fallback: an old
// link could charge an old price.
// =============================================================================

export type Checkout = 'pro' | 'max' | 'pro_year' | 'max_year' | 'topup5' | 'topup10' | 'topup25'

/** US cents. */
const CENTS: Record<Checkout, number> = {
  pro: 900,
  max: 2900,
  pro_year: 9000,
  max_year: 29000,
  topup5: 400,
  topup10: 700,
  topup25: 1500
}

const usd = (cents: number) => '$' + (cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2))

/** Ready to show: '$9/mo', '$90/yr', '$7'. */
export const PRICES: Record<Checkout, string> = {
  pro: `${usd(CENTS.pro)}/mo`,
  max: `${usd(CENTS.max)}/mo`,
  pro_year: `${usd(CENTS.pro_year)}/yr`,
  max_year: `${usd(CENTS.max_year)}/yr`,
  topup5: usd(CENTS.topup5),
  topup10: usd(CENTS.topup10),
  topup25: usd(CENTS.topup25)
}

export const HOUR_PACKS: { kind: Checkout; hours: number }[] = [
  { kind: 'topup5', hours: 5 },
  { kind: 'topup10', hours: 10 },
  { kind: 'topup25', hours: 25 }
]

/** Open Stripe checkout for the signed-in user. Throws a readable error. */
export async function openCheckout(kind: Checkout): Promise<void> {
  const {
    data: { user }
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Please sign in again.')
  track('checkout_opened', { kind })
  const { createCheckout } = await import('./api')
  const { url } = await createCheckout({ kind })
  window.open(url, '_blank')
}

/** Open "Manage subscription" (Stripe Customer Portal) in the browser. */
export async function openBillingPortal(): Promise<void> {
  const { billingPortal } = await import('./api')
  const { url } = await billingPortal()
  track('portal_opened')
  window.open(url, '_blank')
}
