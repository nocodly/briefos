'use client'

import type { PricingCopy } from '@/lib/freelancers-i18n'
import { usePlans } from './usePlans'

// Pricing on the light pages (/freelancers, /es/freelancers, /pt/freelancers).

function Check() {
  return (
    <svg viewBox="0 0 20 20" className="mt-[3px] h-4 w-4 flex-none text-accent-ink" fill="currentColor" aria-hidden="true">
      <path d="M8.1 13.6 4.5 10l-1.1 1.1 4.7 4.7L17 6.9l-1.1-1.1z" />
    </svg>
  )
}

export function PricingCards({ downloadUrl, copy }: { downloadUrl: string; copy: PricingCopy }) {
  const { yearly, setYearly, plans, packs } = usePlans(copy)
  return (
    <div>
      <div className="text-center">
        <h2 className="h-section">{copy.title}</h2>
        <p className="mx-auto mt-4 max-w-2xl text-[16px] text-ink-2">{copy.sub}</p>
        <div className="mt-6 inline-flex rounded-full border border-line bg-white p-1 text-[14px] font-semibold">
          {[false, true].map((y) => (
            <button
              key={String(y)}
              type="button"
              aria-pressed={yearly === y}
              onClick={() => setYearly(y)}
              className={`rounded-full px-4 py-2 transition-colors ${yearly === y ? 'bg-ink text-paper' : 'text-ink-2 hover:text-ink'}`}
            >
              {y ? `${copy.yearly} · ${copy.yearBadge}` : copy.monthly}
            </button>
          ))}
        </div>
      </div>
      <div className="mx-auto mt-10 grid max-w-5xl gap-5 md:grid-cols-3">
        {plans.map((p) => (
          <div key={p.key} className={`relative rounded-xl2 bg-white p-7 ${p.featured ? 'border-2 border-ink' : 'border border-line'}`}>
            {p.featured && (
              <span className="absolute -top-3 right-6 rounded-full bg-accent px-3 py-1 text-[12px] font-semibold text-white">{copy.popular}</span>
            )}
            <div className="font-display text-[22px] font-bold">{p.c.name}</div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="font-display text-[42px] font-extrabold">{p.price}</span>
              <span className="text-ink-3">{p.per}</span>
            </div>
            <p className="min-h-[18px] text-[12.5px] text-accent-ink">{p.note}</p>
            <p className="mt-1 text-[14px] text-ink-3">{p.c.tagline}</p>
            {p.c.trial && <p className="mt-3 inline-block rounded-full bg-[#E3F7EC] px-3 py-1 text-[13px] font-semibold text-[#0E7A45]">🎁 {p.c.trial}</p>}
            <a href={downloadUrl} className={`${p.featured ? 'btn-primary' : 'btn-ghost'} mt-6 w-full text-center`}>
              {p.c.cta}
            </a>
            <ul className="mt-6 space-y-2.5 text-[14.5px] text-ink-2">
              {p.c.features.map((f) => (
                <li key={f} className="flex gap-2">
                  <Check /> {f}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mx-auto mt-6 max-w-2xl text-center text-[14px] text-ink-2">
        <b className="text-ink">{copy.extraTitle}</b> {packs.map((p) => `+${p.hours} ${copy.hours} — ${p.price}`).join('  ·  ')}
      </p>
      <p className="mx-auto mt-3 max-w-2xl text-center text-[13px] text-ink-3">{copy.footnote}</p>
    </div>
  )
}
