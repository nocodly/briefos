// Single place for facts shown on the website. Keep prices and limits in sync
// with supabase/functions/_shared/plans.ts and lib/prices.ts.

export const SITE = {
  name: 'Minutama',
  url: 'https://minutama.com',
  tagline: 'Live translation and AI notes for client calls',
  description:
    'Understand every client call in your language: live translation for Zoom, Meet and Teams, hints for hard terms and Ask AI when you freeze. Notes and the follow-up email after the call. Free for Windows, no bot joins.',
  email: 'hello@minutama.com',
  /** Windows installer. Override with NEXT_PUBLIC_DOWNLOAD_URL once releases move. */
  downloadUrl:
    process.env.NEXT_PUBLIC_DOWNLOAD_URL ??
    'https://github.com/nocodly/briefos/releases/latest/download/Minutama-Setup.exe',
  /** Stripe Customer Portal login (Minutama configuration): manage or cancel. */
  billingPortalUrl: 'https://billing.stripe.com/p/login/7sY6oHa1SemFh0yeb2dIA00'
} as const

export const PLANS = {
  free: { monthlyHours: 3, maxMeetingMinutes: 60 },
  pro: { monthlyHours: 15, maxMeetingMinutes: 180, month: '$9', year: '$90' },
  max: { monthlyHours: 60, maxMeetingMinutes: 300, month: '$29', year: '$290' }
} as const

// Legal entity for Impressum / Privacy / Terms.
// Sole trader (Gewerbe), small business under § 19 UStG: no VAT is charged.
export const LEGAL = {
  owner: 'Oleksandr Rybalchenko',
  business: 'Oleksandr Rybalchenko, Minutama (Einzelunternehmen)',
  address: 'An der Ottosäule 14, 85521 Ottobrunn-Riemerling, Germany',
  email: 'hello@minutama.com',
  /** Optional — shown only when set. */
  phone: '',
  supabaseRegion: 'EU — Stockholm, Sweden'
} as const
