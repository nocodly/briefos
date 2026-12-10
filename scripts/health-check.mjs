// =============================================================================
// Daily health check of Minutama: website, short links, downloads and updates,
// server functions, Stripe webhook, database, email DNS. Read-only: it never
// changes data, never signs in, never sends email.
//
//   node scripts/health-check.mjs        → report; exit code 1 if something failed
// =============================================================================

import { execFile } from 'node:child_process'
import { resolveTxt, resolveMx } from 'node:dns/promises'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const SITE = 'https://minutama.com'
const REF = 'ijxqtdthzrhkbcxvllei'
const FN = `https://${REF}.supabase.co/functions/v1`
const REPO = 'nocodly/briefos'
const results = []
const ok = (area, name, good, detail = '') => results.push({ area, name, good: !!good, detail })
const warn = (area, name, detail) => results.push({ area, name, good: true, warn: true, detail })

async function req(url, opts = {}) {
  const t = Date.now()
  try {
    const r = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(20000), ...opts })
    return { status: r.status, ms: Date.now() - t, headers: r.headers, text: opts.method === 'HEAD' ? '' : await r.text().catch(() => '') }
  } catch (e) {
    return { status: 0, ms: Date.now() - t, error: e.message, text: '' }
  }
}

// ---------------------------------------------------------------- website
for (const p of ['/', '/es', '/download', '/freelancers', '/es/freelancers', '/privacy', '/terms', '/impressum', '/account', '/welcome-pro']) {
  const r = await req(SITE + p)
  ok('Website', `page ${p}`, r.status === 200 && r.ms < 8000, `${r.status || r.error} · ${r.ms} ms`)
}
{
  const r = await req(SITE + '/')
  ok('Website', 'home page shows the prices', /\$9/.test(r.text) && /\$29/.test(r.text), '')
}
for (const [s, from] of [['ig', 'instagram'], ['tt', 'tiktok'], ['yt', 'youtube'], ['fb', 'facebook'], ['li', 'linkedin']]) {
  const r = await req(`${SITE}/${s}`)
  ok('Website', `short link /${s}`, r.status >= 300 && r.status < 400 && (r.headers.get('location') ?? '').includes(`from=${from}`), `${r.status} → ${r.headers?.get?.('location') ?? ''}`)
}
{
  const r = await req(`${SITE}/api/region`)
  let j = {}
  try { j = JSON.parse(r.text) } catch {}
  ok('Website', 'prices for old app versions (/api/region)', r.status === 200 && j?.prices?.pro === 900, `${r.status} ${r.text.slice(0, 80)}`)
}

// ---------------------------------------------------------------- app download and updates
{
  const y = await req(`https://github.com/${REPO}/releases/latest/download/latest.yml`, { redirect: 'follow' })
  const v = /version:\s*([\d.]+)/.exec(y.text)?.[1]
  ok('App', 'update feed latest.yml', y.status === 200 && v, `version ${v ?? '?'}`)
  const local = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version
  if (v && local !== v) warn('App', 'version in the repo differs from the released one', `repo ${local}, released ${v}`)
  const exe = await req(`https://github.com/${REPO}/releases/latest/download/Minutama-Setup.exe`, { method: 'HEAD', redirect: 'follow' })
  const size = Number(exe.headers?.get?.('content-length') ?? 0)
  ok('App', 'installer downloads', exe.status === 200 && size > 50e6, `${exe.status} · ${(size / 1e6).toFixed(1)} MB`)
}

// ---------------------------------------------------------------- server functions (alive, and refuse what they must)
const anon = await req(`${SITE}/`).then((r) => /sb_publishable_[A-Za-z0-9_-]+|eyJ[\w-]+\.[\w-]+\.[\w-]+/.exec(r.text)?.[0])
const signedIn = ['checkout', 'billing-portal', 'meeting-start', 'ask-ai', 'suggest-reply', 'enhance-notes', 'live-session', 'period-report', 'transcribe-chunk', 'translate-line', 'demo-call', 'feedback', 'track', 'profile-facts']
for (const f of signedIn) {
  const r = await req(`${FN}/${f}`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(anon ? { Authorization: `Bearer ${anon}`, apikey: anon } : {}) }, body: '{}' })
  ok('Server', `function ${f}`, r.status === 401, `${r.status || r.error} · ${r.ms} ms (401 = alive, asks to sign in)`)
}
{
  const r = await req(`${FN}/stripe-webhook`, { method: 'POST', headers: { 'stripe-signature': 't=1,v1=00' }, body: '{}' })
  ok('Payments', 'Stripe webhook refuses a fake signature', r.status === 400, `${r.status}`)
  const h = await req(`${FN}/web-hit`, { method: 'POST', headers: { origin: 'https://example.com' }, body: '{}' })
  ok('Server', 'function web-hit (visit counter)', h.status === 403, `${h.status} (403 = alive, refuses other sites)`)
  const ah = await req(`${FN}/app-hit`, { method: 'POST', body: '{"event":"nope"}' })
  if (ah.status === 404) warn('Server', 'function app-hit', 'not deployed yet')
  else ok('Server', 'function app-hit (first-launch counter)', ah.status === 400, `${ah.status} (400 = alive, refuses unknown events)`)
  const s = await req(`${FN}/send-link`, { method: 'POST', headers: { origin: 'https://example.com' }, body: '{}' })
  if (s.status === 404) warn('Server', 'function send-link', 'not deployed yet')
  else ok('Server', 'function send-link (email link on phones)', s.status === 403, `${s.status}`)
  const ob = await req(`${FN}/ops-bot`, { method: 'POST', headers: { 'x-ops-key': 'wrong' }, body: '{}' })
  ok('Server', 'function ops-bot (Telegram approvals)', ob.status === 401, `${ob.status} (401 = alive, refuses strangers)`)
  const t = await req(`${FN}/try-call`, { method: 'POST', headers: { origin: 'https://example.com', 'Content-Type': 'application/json' }, body: '{}' })
  ok('Server', 'function try-call (demo call)', t.status === 403 || t.status === 401, `${t.status} (refuses calls from other sites)`)
  const p = await req('https://billing.stripe.com/p/login/7sY6oHa1SemFh0yeb2dIA00')
  ok('Payments', 'Stripe customer portal page', p.status === 200, `${p.status}`)
}

// ---------------------------------------------------------------- database (read-only)
function sql(q) {
  const npx = join(dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npx-cli.js')
  return new Promise((res) => execFile(process.execPath, [npx, '--yes', 'supabase', 'db', 'query', `--remote=${REF}`, q.replace(/\s+/g, ' ').trim(), '--read-only', '-o', 'json', '--yes'], { timeout: 120000, maxBuffer: 1e7, cwd: fileURLToPath(new URL('..', import.meta.url)) }, (e, out, err) => {
    if (e) return res({ error: (String(err).trim().split('\n').pop() || e.message).slice(0, 200) })
    try { res(JSON.parse(out.slice(out.indexOf('{')))) } catch { res({ error: 'unreadable answer' }) }
  }))
}
{
  const r = await sql(`select
    (select count(*) from public.profiles) users,
    (select count(*) from public.profiles where created_at > now() - interval '1 day') new_users,
    (select count(*) from public.profiles where plan in ('pro','max')) paying,
    (select count(*) from public.app_events where name = 'error' and created_at > now() - interval '1 day') app_errors,
    (select count(*) from public.app_events where name = 'meeting_started' and created_at > now() - interval '1 day') calls,
    (select count(*) from public.feedback where created_at > now() - interval '1 day') feedback,
    (select count(*) from public.feedback where created_at > now() - interval '7 days' and emailed = false) feedback_not_emailed,
    (select coalesce(sum(n), 0) from public.web_hits where day = (now() at time zone 'Europe/Berlin')::date - 1 and event = 'visit') visits_yesterday,
    (select coalesce(sum(n), 0) from public.web_hits where day = (now() at time zone 'Europe/Berlin')::date - 1 and event = 'download') downloads_yesterday`)
  const row = r.rows?.[0]
  ok('Database', 'database answers', !!row, row ? '' : r.error ?? 'no rows')
  if (row) {
    ok('Database', 'app errors in the last 24 h', Number(row.app_errors) < 20, `${row.app_errors}`)
    ok('Email', 'feedback emails were sent (7 days)', Number(row.feedback_not_emailed) === 0, `${row.feedback_not_emailed} not emailed`)
    results.push({ area: 'Numbers', name: 'last 24 h', good: true, info: true, detail: `users ${row.users} (+${row.new_users}), paying ${row.paying}, calls ${row.calls}, feedback ${row.feedback}; site yesterday: ${row.visits_yesterday} visits, ${row.downloads_yesterday} downloads` })
  }
}

// ---------------------------------------------------------------- email DNS (sending through Resend, receiving through Cloudflare)
async function txt(name) { try { return (await resolveTxt(name)).map((x) => x.join('')) } catch { return [] } }
ok('Email', 'DKIM key of Resend (resend._domainkey)', (await txt('resend._domainkey.minutama.com')).some((x) => x.includes('p=')))
ok('Email', 'SPF of the sending domain (send.minutama.com)', (await txt('send.minutama.com')).some((x) => x.startsWith('v=spf1')))
ok('Email', 'SPF of minutama.com', (await txt('minutama.com')).some((x) => x.startsWith('v=spf1')))
try { ok('Email', 'incoming mail (MX of minutama.com)', (await resolveMx('minutama.com')).length > 0) } catch { ok('Email', 'incoming mail (MX of minutama.com)', false) }
if (!(await txt('_dmarc.minutama.com')).length) warn('Email', 'no DMARC record', 'emails may land in spam more often')

// ---------------------------------------------------------------- report
const bad = results.filter((r) => !r.good)
const warns = results.filter((r) => r.warn)
for (const area of [...new Set(results.map((r) => r.area))]) {
  console.log(`\n${area}`)
  for (const r of results.filter((x) => x.area === area)) console.log(`  ${r.info ? 'ℹ' : r.warn ? '⚠' : r.good ? '✓' : '✗'} ${r.name}${r.detail ? ' — ' + r.detail : ''}`)
}
console.log(`\n${bad.length ? `✗ ${bad.length} problem(s)` : '✓ All checks passed'}${warns.length ? `, ${warns.length} warning(s)` : ''} (${results.length} checks)`)
process.exitCode = bad.length ? 1 : 0
