import { supabase } from './supabaseClient'

// =============================================================================
// Read-only view of the user's plan + this month's usage. The numbers come
// from the server tables (profiles, usage) via RLS — the server is the one that
// enforces them; this is only for display.
// Keep in sync with supabase/functions/_shared/plans.ts.
// =============================================================================

export const INCLUDED_HOURS = { free: 3, pro: 15, max: 60 } as const

export type Tier = 'free' | 'pro' | 'max'

export interface UsageInfo {
  tier: Tier
  /** Hours of calls recorded this month. */
  hoursUsed: number
  /** Included + topped-up hours this month. */
  hoursLimit: number
  /** Extra hours bought this month. */
  bonusHours: number
  /** Days left of the free 7-day Pro trial (new accounts), null when not on the trial. */
  trialDaysLeft: number | null
}

/** Whole days left until `until` (rounded up, at least 1), or null when over or missing. */
export function trialDaysLeft(until: string | null | undefined, now = Date.now()): number | null {
  const end = until ? Date.parse(until) : NaN
  if (!Number.isFinite(end) || end <= now) return null
  return Math.max(1, Math.ceil((end - now) / 86_400_000))
}

/** Plan name for badges: "Pro trial · 3 days left" during the trial. */
export function planName(usage: UsageInfo): string {
  if (usage.trialDaysLeft !== null) return `Pro trial · ${usage.trialDaysLeft} ${usage.trialDaysLeft === 1 ? 'day' : 'days'} left`
  return usage.tier === 'max' ? 'Pro Max' : usage.tier === 'pro' ? 'Pro' : 'Free'
}

function monthStart(): string {
  const now = new Date()
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString().slice(0, 10)
}

export function tierOf(plan: string | null | undefined): Tier {
  if (plan === 'max' || plan === 'enterprise') return 'max'
  return plan === 'pro' ? 'pro' : 'free'
}

export async function getUsage(): Promise<UsageInfo | null> {
  const {
    data: { user }
  } = await supabase.auth.getUser()
  if (!user) return null

  const [{ data: profile }, { data: usage }] = await Promise.all([
    supabase.from('profiles').select('plan, pro_trial_until, stripe_subscription_id').eq('id', user.id).maybeSingle(),
    supabase
      .from('usage')
      .select('seconds, bonus_seconds')
      .eq('user_id', user.id)
      .eq('period', monthStart())
      .maybeSingle()
  ])

  const tier = tierOf(profile?.plan as string | undefined)
  // usage.seconds counts both audio channels (mic + computer) → ÷ 2 per hour.
  const hoursUsed = ((usage?.seconds as number | undefined) ?? 0) / 7200
  const bonusHours = ((usage?.bonus_seconds as number | undefined) ?? 0) / 7200
  return {
    tier,
    hoursUsed,
    hoursLimit: INCLUDED_HOURS[tier] + bonusHours,
    bonusHours,
    // The trial is plan 'pro' + pro_trial_until; a bought plan wins over it.
    trialDaysLeft:
      tier === 'pro' && !profile?.stripe_subscription_id
        ? trialDaysLeft(profile?.pro_trial_until as string | null | undefined)
        : null
  }
}
