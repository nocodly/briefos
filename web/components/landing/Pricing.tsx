'use client'

import type { PricingCopy } from '@/lib/freelancers-i18n'
import { usePlans } from '../usePlans'
import { Icon } from './Icon'

// Three plans (Pro highlighted), monthly / yearly, and extra-hour packs.

export function Pricing({ downloadUrl, copy }: { downloadUrl: string; copy: PricingCopy }) {
  const { yearly, setYearly, plans, packs } = usePlans(copy)
  return (
    <>
      <div className="mt-8 flex justify-center">
        <div className="inline-flex rounded-full border border-white/10 bg-white/[.04] p-1 text-[14px] font-semibold">
          {[false, true].map((y) => (
            <button
              key={String(y)}
              type="button"
              aria-pressed={yearly === y}
              onClick={() => setYearly(y)}
              className={`rounded-full px-4 py-2 transition-colors ${yearly === y ? 'bg-white/[.14] text-t-1' : 'text-t-3 hover:text-t-1'}`}
            >
              {y ? copy.yearly : copy.monthly}
              {y && <span className="ml-2 rounded-full bg-accent/20 px-2 py-0.5 text-[11.5px] text-accent-hi">{copy.yearBadge}</span>}
            </button>
          ))}
        </div>
      </div>
      <div className="mx-auto mt-9 grid max-w-5xl gap-5 md:grid-cols-3">
        {plans.map(({ key, c, price, per, note, featured }) => (
          <div
            key={key}
            className={`relative flex flex-col rounded-[20px] p-7 ${
              featured ? 'border-2 border-accent bg-accent/[.08] shadow-[0_20px_60px_-25px_rgba(255,106,61,.55)]' : 'glass-card'
            }`}
          >
            {featured && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-accent px-3 py-1 text-[12px] font-semibold text-night">
                {copy.popular}
              </span>
            )}
            <div className="text-center">
              <div className="font-display text-[20px] font-bold text-t-1">{c.name}</div>
              <div className="mt-1 flex items-baseline justify-center gap-1">
                <span className="font-display text-[38px] font-extrabold text-t-1">{price}</span>
                <span className="text-[14px] text-t-3">{per}</span>
              </div>
              <p className="min-h-[18px] text-[12.5px] text-accent-hi">{note}</p>
              <p className="mt-1 text-[13.5px] text-t-3">{c.tagline}</p>
              {c.trial && <p className="mt-3 inline-block rounded-full bg-[#34D27B]/15 px-3 py-1 text-[13px] font-semibold text-[#34D27B]">🎁 {c.trial}</p>}
            </div>
            <ul className="mt-6 flex-1 space-y-2.5 text-[14.5px] text-t-2">
              {c.features.map((f) => (
                <li key={f} className="flex gap-2.5">
                  <Icon name="check" className="mt-[3px] h-4 w-4 flex-none text-accent-hi" /> {f}
                </li>
              ))}
            </ul>
            <a href={downloadUrl} className={`${featured ? 'btn-glow' : 'btn-soft'} mt-7 w-full px-3 text-center text-[13.5px] sm:text-[15px]`}>
              {c.cta}
            </a>
          </div>
        ))}
      </div>
      <div className="mx-auto mt-6 flex max-w-5xl flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[14px] text-t-2">
        <span className="font-semibold text-t-1">{copy.extraTitle}</span>
        {packs.map((p) => (
          <span key={p.hours} className="rounded-full border border-white/10 bg-white/[.04] px-3 py-1">
            +{p.hours} {copy.hours} — {p.price}
          </span>
        ))}
      </div>
      <p className="mx-auto mt-4 max-w-2xl text-center text-[13px] text-t-3">{copy.footnote}</p>
    </>
  )
}
