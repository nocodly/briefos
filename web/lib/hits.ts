// Anonymous visit counter (supabase/functions/web-hit): which platform a visitor
// came from and whether they downloaded. Nothing is stored in a visitor's browser.
// The one exception is ours: minutama.com/?nocount=1 marks the browser it is
// opened in, so the owner and our agents are not counted (?nocount=0 undoes it).

export type HitEvent = 'visit' | 'download' | 'try_call' | 'pricing' | 'send_link' | 'link_sent' | 'share'

/** Short links for social profiles: minutama.com/ig → /?from=instagram */
export const SHORT_LINKS: Record<string, string> = {
  ig: 'instagram',
  tt: 'tiktok',
  yt: 'youtube',
  fb: 'facebook',
  li: 'linkedin'
}

const KNOWN = ['instagram', 'tiktok', 'youtube', 'facebook', 'linkedin', 'reddit', 'threads', 'google', 'ai', 'microsoft', 'email', 'share']
const HOSTS: [RegExp, string][] = [
  [/(^|\.)instagram\.com$/, 'instagram'],
  [/(^|\.)tiktok\.com$/, 'tiktok'],
  [/(^|\.)(youtube\.com|youtu\.be)$/, 'youtube'],
  [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, 'facebook'],
  [/(^|\.)(linkedin\.com|lnkd\.in)$/, 'linkedin'],
  [/(^|\.)(reddit\.com|redd\.it)$/, 'reddit'],
  [/(^|\.)threads\.(com|net)$/, 'threads'],
  [/(^|\.)(chatgpt\.com|openai\.com|claude\.ai|perplexity\.ai|gemini\.google\.com)$/, 'ai'],
  [/(^|\.)google\.[a-z.]+$/, 'google'],
  [/(^|\.)(bing\.com|microsoft\.com)$/, 'microsoft']
]

/** null = the visitor moved inside our own site (already counted). */
export function sourceOf(search: string, referrer: string, ownHost: string): string | null {
  const from = new URLSearchParams(search).get('from')?.toLowerCase()
  if (from && KNOWN.includes(from)) return from
  if (!referrer) return 'direct'
  let host = ''
  try {
    host = new URL(referrer).hostname
  } catch {
    return 'direct'
  }
  if (host === ownHost) return null
  return HOSTS.find(([re]) => re.test(host))?.[1] ?? 'other'
}

const NOCOUNT = 'minutama-nocount'

/** Our own browser: remembered once ?nocount=1 was opened in it. */
function isOurs(): boolean {
  const flag = new URLSearchParams(location.search).get('nocount')
  try {
    if (flag === '1') localStorage.setItem(NOCOUNT, '1')
    else if (flag === '0') localStorage.removeItem(NOCOUNT)
    return flag === '1' || localStorage.getItem(NOCOUNT) === '1'
  } catch {
    return flag === '1' // storage blocked: only this page
  }
}

/** Automated browsers: test tools, crawlers, link previews. */
export function isRobot(ua: string, webdriver: boolean): boolean {
  return webdriver || /(^|[^u])bot\b|crawl|spider|headless|lighthouse|facebookexternalhit|meta-external|preview|electron\//i.test(ua)
}

/** Reloading or going back is the same visit, not a new one. */
function isRepeat(): boolean {
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  return nav?.type === 'reload' || nav?.type === 'back_forward'
}

let source: string | null | undefined
let skip: boolean | undefined

export function hit(event: HitEvent): void {
  try {
    skip ??= isOurs() || isRobot(navigator.userAgent, navigator.webdriver)
    if (skip) return
    if (source === undefined) source = sourceOf(location.search, document.referrer, location.hostname)
    if (event === 'visit' && (source === null || isRepeat())) return
    const base = process.env.NEXT_PUBLIC_SUPABASE_URL
    if (!base || !/(^|\.)minutama\.com$/.test(location.hostname)) return
    const device = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ? 'phone' : 'desktop'
    // text/plain: no CORS preflight; keepalive: survives leaving the page.
    void fetch(`${base}/functions/v1/web-hit`, {
      method: 'POST',
      keepalive: true,
      credentials: 'omit',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ source: source ?? 'direct', event, device })
    }).catch(() => {})
  } catch {
    // Counting must never break the page.
  }
}
