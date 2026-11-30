// =============================================================================
// Prices — the same in every country (Minutama_Pricing, 30 Nov 2026).
// KEEP IN SYNC with web/lib/prices.ts and src/renderer/lib/billing.ts.
//
// Stripe prices are found by lookup key, so no price ids live in the code. Each
// Stripe price must carry metadata.minutama_plan ('pro' | 'max' | 'topup') and,
// for hour packs, metadata.minutama_hours. The checkout refuses to open if the
// Stripe amount differs from this table.
// =============================================================================

export type PriceKind = 'pro' | 'max' | 'pro_year' | 'max_year' | 'topup5' | 'topup10' | 'topup25'

export interface PriceDef {
  /** US cents. */
  amount: number
  lookupKey: string
  mode: 'subscription' | 'payment'
  interval?: 'month' | 'year'
  hours?: number
}

export const PRICES: Record<PriceKind, PriceDef> = {
  pro: { amount: 900, lookupKey: 'minutama_pro_month_v2', mode: 'subscription', interval: 'month' },
  max: { amount: 2900, lookupKey: 'minutama_max_month_v2', mode: 'subscription', interval: 'month' },
  pro_year: { amount: 9000, lookupKey: 'minutama_pro_year_v2', mode: 'subscription', interval: 'year' },
  max_year: { amount: 29000, lookupKey: 'minutama_max_year_v2', mode: 'subscription', interval: 'year' },
  topup5: { amount: 400, lookupKey: 'minutama_hours_5_v2', mode: 'payment', hours: 5 },
  topup10: { amount: 700, lookupKey: 'minutama_hours_10_v2', mode: 'payment', hours: 10 },
  topup25: { amount: 1500, lookupKey: 'minutama_hours_25_v2', mode: 'payment', hours: 25 }
}

/** 'topup' is what app versions up to 27.6.31 send: the 10-hour pack. */
export function priceKind(raw: unknown): PriceKind | null {
  const k = String(raw ?? '')
  if (k === 'topup') return 'topup10'
  return Object.hasOwn(PRICES, k) ? (k as PriceKind) : null
}
