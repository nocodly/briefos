// =============================================================================
// Plan limits — single source of truth for the server. The desktop app shows
// these numbers but never enforces them; the server does.
// Legacy plan names map onto the two public tiers: trial/byok → free.
// =============================================================================

export type Tier = 'free' | 'pro' | 'max'

export interface PlanLimits {
  tier: Tier
  /** Meetings that can be started per calendar month (null = unlimited). */
  meetingsPerMonth: number | null
  /** Max recorded minutes in one meeting. */
  maxMeetingMinutes: number
  /** Included recording minutes per month (null = no hours limit). Top-ups add to it. */
  monthlyMinutes: number | null
  /** Notes older than this are hidden in the app (null = forever). */
  historyDays: number | null
  /** Note templates available. */
  templates: readonly string[]
  /** Ask AI, detailed brief, estimate, follow-up email, PDF, period reports. */
  proFeatures: boolean
  /** Notion and Slack (Pro Max). */
  integrations: boolean
  /** AI question cards per call. */
  cardsPerCall: number
  /** Agent chat questions (incl. daily briefs) per UTC day, all models together. */
  agentQuestionsPerDay: number
  /** Agent chat: picker choice → server-side model id (env can override, see agent-chat). */
  agentModels: { gpt: string; claude: string }
}

// For the start every plan, Pro Max included, uses the cheap, fast pair.
// ~12k input + ~500 output tokens per question (see docs/agent-chat.md).
const AGENT_FAST = { gpt: 'gpt-4.1-mini', claude: 'claude-haiku-5-5' }
/** Stronger pair, not used yet: give it to Pro Max here, or per tier with the AGENT_*_MODEL_MAX secrets. */
export const AGENT_STRONG = { gpt: 'gpt-4.1', claude: 'claude-sonnet-5-5' }

export const FREE_TEMPLATES = ['client-call', 'general', 'one-on-one', 'standup'] as const
export const ALL_TEMPLATES = [...FREE_TEMPLATES, 'sales-call', 'interview', 'customer-discovery'] as const

export const LIMITS: Record<Tier, PlanLimits> = {
  free: {
    tier: 'free',
    meetingsPerMonth: null,
    maxMeetingMinutes: 60,
    monthlyMinutes: 3 * 60,
    historyDays: 30,
    templates: FREE_TEMPLATES,
    proFeatures: false,
    integrations: false,
    cardsPerCall: 20,
    agentQuestionsPerDay: 5,
    agentModels: AGENT_FAST
  },
  pro: {
    tier: 'pro',
    meetingsPerMonth: null,
    maxMeetingMinutes: 180,
    monthlyMinutes: 15 * 60,
    historyDays: null,
    templates: ALL_TEMPLATES,
    proFeatures: true,
    integrations: false,
    cardsPerCall: 200,
    agentQuestionsPerDay: 50,
    agentModels: AGENT_FAST
  },
  max: {
    tier: 'max',
    meetingsPerMonth: null,
    maxMeetingMinutes: 300,
    monthlyMinutes: 60 * 60,
    historyDays: null,
    templates: ALL_TEMPLATES,
    proFeatures: true,
    integrations: true,
    cardsPerCall: 400,
    agentQuestionsPerDay: 30,
    agentModels: AGENT_FAST
  }
}

export function tierFor(plan: string | null | undefined): Tier {
  if (plan === 'max' || plan === 'enterprise') return 'max'
  return plan === 'pro' ? 'pro' : 'free'
}

export function limitsFor(plan: string | null | undefined): PlanLimits {
  return LIMITS[tierFor(plan)]
}
