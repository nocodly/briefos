import { useState } from 'react'
import { HOUR_PACKS, PRICES, formatUsd } from '@/lib/prices'
import type { PricingCopy } from '@/lib/freelancers-i18n'

/** Plan cards + the Monthly / Yearly switch, shared by both pricing blocks. */
export function usePlans(copy: PricingCopy) {
  const [yearly, setYearly] = useState(false)
  const paid = (kind: 'pro' | 'max') => {
    const { month, year } = PRICES[kind]
    return yearly
      ? {
          price: formatUsd(year),
          per: copy.perYear,
          note: copy.yearNote.replace('{month}', formatUsd(Math.round(year / 12))).replace('{save}', formatUsd(month * 12 - year))
        }
      : { price: formatUsd(month), per: copy.perMonth, note: '' }
  }
  return {
    yearly,
    setYearly,
    plans: [
      { key: 'free', c: copy.free, price: '$0', per: copy.forever, note: '', featured: false },
      { key: 'pro', c: copy.pro, ...paid('pro'), featured: true },
      { key: 'max', c: copy.max, ...paid('max'), featured: false }
    ],
    packs: HOUR_PACKS.map((p) => ({ hours: p.hours, price: formatUsd(p.cents) }))
  }
}
