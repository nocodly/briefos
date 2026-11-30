// Prices in US cents — the same in every country. KEEP IN SYNC with
// supabase/functions/_shared/prices.ts (what Stripe charges).

export const PRICES = {
  pro: { month: 900, year: 9000 },
  max: { month: 2900, year: 29000 }
} as const

export const HOUR_PACKS = [
  { hours: 5, cents: 400 },
  { hours: 10, cents: 700 },
  { hours: 25, cents: 1500 }
] as const

export function formatUsd(cents: number): string {
  return '$' + (cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2))
}
