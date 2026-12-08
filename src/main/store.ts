import Store from 'electron-store'
import { app } from 'electron'

// =============================================================================
// Settings store — electron-store, encrypted at rest (AES). Single source of
// truth for API keys, device choices, plan, and integration config. Backs the
// settings:* IPC channels and is read by the engines for keys + plan gating.
// =============================================================================

export interface AppSettings {
  openaiApiKey: string
  anthropicApiKey: string
  huggingfaceToken: string
  // AI provider selection: 'openai' uses openaiApiKey (or owner env key as fallback),
  // 'anthropic' uses anthropicApiKey (user must supply their own key).
  aiProvider: 'openai' | 'anthropic'
  aiModel: string  // e.g. 'gpt-4o', 'gpt-4.1', 'claude-sonnet-4-5', 'claude-opus-4-8'
  microphoneDevice: string
  systemAudioDevice: string
  micOnly: boolean
  launchAtStartup: boolean
  hotkeyRecord: string
  retentionDays: number
  plan: 'trial' | 'byok' | 'pro' | 'max' | 'enterprise'
  licenseKey: string
  notionToken: string
  notionParentPageId: string
  slackWebhookUrl: string
  smtpHost: string
  smtpPort: number
  smtpUser: string
  smtpPass: string
  emailFrom: string
  onboardingComplete: boolean
  /** Show the "Start notes?" capsule when a call app starts using the mic. */
  detectCalls: boolean
  /** Live "what to say" hints while recording. */
  replyHints: boolean
  /** Coding agent tasks are handed to: Claude Code or Codex CLI. */
  agentProvider: 'claude' | 'codex'
  /** 'safe' = agent may read and draft only; 'full' = may edit files / run tools. */
  agentAutonomy: 'safe' | 'full'
  /** Working folder the agent runs in (empty = Documents/Minutama). */
  agentWorkdir: string
  /** Meeting language ISO code for transcription + notes ('' = auto-detect). */
  meetingLanguage: string
  /** Language question cards are translated into ('' = Windows language). */
  nativeLanguage: string
  /** Language the client speaks — fixed for live transcription of their channel. */
  clientLanguage: string
  /** Language you speak on calls ('' = same as the client). */
  myCallLanguage: string
  /** Recording capsule opens as the big centred reading view. */
  capsuleLarge: boolean
  /** Size the user dragged the capsule to (width + captions height), per view. */
  capsuleSizeLarge: { w: number; h: number } | null
  capsuleSizeSmall: { w: number; h: number } | null
  /** Question cards also suggest what to mention (opt-in). */
  answerHints: boolean
  /** Who the user is: services, stack, rates — background for every call. */
  /** Facts the cards use (made from profile on the About you page, editable). */
  aboutMe: string
  /** Everything the user wrote on the About you page, by section. Stays on this computer. */
  profile: Record<string, string>
  /** When the facts were last made from the profile (ms), and from which profile text (hash). */
  profileFactsAt: number
  profileFactsFrom: string
  /** Private iCal link of the user's calendar (read on this computer only). */
  calendarIcsUrl: string
  /** Steps before sign-in already counted for this installation (see lib/appHit). */
  installHits: string[]
}

const DEFAULTS: AppSettings = {
  openaiApiKey: '',
  anthropicApiKey: '',
  huggingfaceToken: '',
  aiProvider: 'openai',
  aiModel: '',
  microphoneDevice: 'default',
  systemAudioDevice: 'virtual-audio-capturer',
  micOnly: false,
  launchAtStartup: true,
  hotkeyRecord: 'CmdOrCtrl+Shift+B',
  retentionDays: 90,
  plan: 'trial',
  licenseKey: '',
  notionToken: '',
  notionParentPageId: '',
  slackWebhookUrl: '',
  smtpHost: '',
  smtpPort: 587,
  smtpUser: '',
  smtpPass: '',
  emailFrom: '',
  onboardingComplete: false,
  detectCalls: true,
  replyHints: true,
  agentProvider: 'claude',
  agentAutonomy: 'safe',
  agentWorkdir: '',
  meetingLanguage: '',
  nativeLanguage: '',
  clientLanguage: 'en',
  myCallLanguage: '',
  capsuleLarge: true,
  capsuleSizeLarge: null,
  capsuleSizeSmall: null,
  answerHints: false,
  aboutMe: '',
  profile: {},
  profileFactsAt: 0,
  profileFactsFrom: '',
  calendarIcsUrl: '',
  installHits: []
}

// encryptionKey obfuscates the on-disk JSON (electron-store uses AES-256-CBC).
// Note: this protects against casual inspection, not a determined local attacker
// (the key ships in the binary) — acceptable for local-first API key storage.
const store = new Store<AppSettings>({
  name: 'briefos-settings',
  encryptionKey: 'briefos-aes-key-2026',
  defaults: DEFAULTS
})

export function getSetting<K extends keyof AppSettings>(key: K): AppSettings[K] {
  return store.get(key)
}

export function setSetting<K extends keyof AppSettings>(key: K, value: AppSettings[K]): void {
  store.set(key, value)
  // Side effects for settings that touch the OS.
  if (key === 'launchAtStartup') {
    app.setLoginItemSettings({ openAtLogin: Boolean(value), args: ['--hidden'] })
  }
}

export function getAllSettings(): AppSettings {
  return store.store
}

/** Pro features: exports, diarization, Period Reports. */
export function isPro(): boolean {
  const plan = store.get('plan')
  return plan === 'pro' || plan === 'enterprise'
}

/** Full feature access: BYOK users get all features since they pay for their own API. */
/** Notion and Slack are part of Pro Max. */
export function isMaxPlan(): boolean {
  const plan = store.get('plan')
  return plan === 'max' || plan === 'enterprise'
}

export function isProOrByok(): boolean {
  const plan = store.get('plan')
  return plan === 'pro' || plan === 'max' || plan === 'enterprise' || plan === 'byok'
}

/** User brings their own API keys (byok or pro/enterprise with override). */
export function isByok(): boolean {
  return store.get('plan') === 'byok'
}

/** Trial plan — limited to 10 meetings, we cover API costs. */
export function isTrial(): boolean {
  return store.get('plan') === 'trial'
}
