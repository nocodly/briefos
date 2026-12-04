// =============================================================================
// SEO audit of every page in the sitemap (read-only).
//   node scripts/seo-audit.mjs                     → live site
//   node scripts/seo-audit.mjs http://localhost:3019 → a local build (next start)
// Checks: status, title and description length, one H1, canonical, language
// links that point back to each other, structured data that parses, thin
// pages, broken internal links, images without alt, duplicate titles.
// Exit code 1 if there is an error (warnings don't fail).
// =============================================================================

const BASE = (process.argv[2] ?? 'https://minutama.com').replace(/\/$/, '')
const LIVE = 'https://minutama.com'
const local = (u) => u.replace(LIVE, BASE)
const issues = []
const add = (level, url, msg) => issues.push({ level, url: url.replace(BASE, '') || '/', msg })

const get = async (u) => {
  try {
    const r = await fetch(u, { redirect: 'manual', signal: AbortSignal.timeout(20000) })
    return { status: r.status, text: await r.text(), location: r.headers.get('location') }
  } catch (e) {
    return { status: 0, text: '', error: e.message }
  }
}

const sm = await get(`${BASE}/sitemap.xml`)
if (sm.status !== 200) {
  console.log(`✗ sitemap.xml: ${sm.status}`)
  process.exit(1)
}
const urls = [...new Set([...sm.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => local(m[1])))]
const pages = new Map()
for (const u of urls) {
  const r = await get(u)
  pages.set(u, r)
  if (r.status !== 200) add('error', u, `status ${r.status || r.error}`)
}

const titles = new Map()
const links = new Set()
const strip = (h) => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'")
for (const [u, r] of pages) {
  if (r.status !== 200) continue
  const h = r.text
  const title = decode((h.match(/<title>([^<]*)<\/title>/) || [])[1] ?? '')
  const desc = decode((h.match(/<meta name="description" content="([^"]*)"/) || [])[1] ?? '')
  const canon = (h.match(/<link rel="canonical" href="([^"]*)"/) || [])[1]
  const h1 = (h.match(/<h1[\s>]/g) || []).length
  const words = strip(h).split(' ').filter((w) => /\p{L}/u.test(w)).length
  if (!title) add('error', u, 'no title')
  else if (title.length > 65) add('warn', u, `title ${title.length} chars (keep ≤ 65): ${title}`)
  else if (title.length < 25) add('warn', u, `title only ${title.length} chars: ${title}`)
  if (title) titles.set(title, [...(titles.get(title) ?? []), u])
  if (!desc) add('error', u, 'no meta description')
  else if (desc.length > 165 || desc.length < 90) add('warn', u, `description ${desc.length} chars (aim 120–160)`)
  if (h1 !== 1) add(h1 ? 'warn' : 'error', u, `${h1} H1`)
  if (!canon) add('error', u, 'no canonical')
  else if (local(canon) !== u && !/\/(es\/)?freelancers$/.test(u)) add('warn', u, `canonical points elsewhere: ${canon}`)
  if (words < 250 && !/privacy|terms|impressum|account|download/.test(u)) add('warn', u, `thin page: ${words} words`)
  // language links must point back
  const alts = [...h.matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], local(m[2])])
  for (const [lang, href] of alts) {
    if (lang === 'x-default') continue
    const other = pages.get(href)
    if (!other) add('warn', u, `hreflang ${lang} → ${href.replace(BASE, '')} not in sitemap`)
    else if (other.status === 200 && !other.text.includes(`href="${u.replace(BASE, LIVE).replace(/^(https:\/\/minutama\.com)$/, '$1')}"`) && !other.text.includes(`href="${u.replace(BASE, LIVE)}/"`))
      add('warn', u, `hreflang ${lang} → ${href.replace(BASE, '')} does not link back`)
  }
  // structured data
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const j = JSON.parse(m[1])
      const types = (j['@graph'] ?? [j]).map((x) => x['@type'])
      if (types.includes('AggregateRating') || /aggregateRating|"review"/.test(m[1])) add('error', u, 'structured data has ratings/reviews: only real ones are allowed')
    } catch {
      add('error', u, 'structured data does not parse')
    }
  }
  for (const m of h.matchAll(/<img\b[^>]*>/g)) if (!/\salt="[^"]+"/.test(m[0]) && !/aria-hidden="true"/.test(m[0])) add('warn', u, 'image without alt')
  for (const m of h.matchAll(/<a\b[^>]*href="(\/[^"#?]*)/g)) { if (!m[1].startsWith('/cdn-cgi/')) links.add(m[1]) }
}
for (const [t, us] of titles) if (us.length > 1 && !us.every((x) => /freelancers/.test(x) || us.length === 2)) add('warn', us[0], `same title on ${us.length} pages: ${t}`)

// internal links
for (const path of links) {
  const r = await get(BASE + path)
  if (r.status >= 400 || r.status === 0) add('error', BASE + path, `broken internal link (${r.status || r.error})`)
}

const errors = issues.filter((i) => i.level === 'error')
const warns = issues.filter((i) => i.level === 'warn')
console.log(`SEO audit of ${BASE}: ${pages.size} pages, ${links.size} internal links checked`)
for (const i of issues) console.log(`  ${i.level === 'error' ? '✗' : '⚠'} ${i.url} — ${i.msg}`)
console.log(errors.length ? `✗ ${errors.length} error(s), ${warns.length} warning(s)` : `✓ No errors, ${warns.length} warning(s)`)
process.exitCode = errors.length ? 1 : 0
