---
name: seo-tech-audit
description: Technical SEO audit of minutama.com (or a local build) with scripts/seo-audit.mjs, plus how to read and fix each finding in this Next.js site. Use for "SEO audit", "check SEO", or as part of the weekly SEO run.
---

# Technical SEO audit

## Run
- Live site: `node scripts/seo-audit.mjs`
- Local build before publishing: `cd web && npx next build && npx next start -p 3019` (background), then `node scripts/seo-audit.mjs http://localhost:3019`. Stop the server after.

It reads every URL in the sitemap and checks status codes, title (≤ 65 with brand) and description (120–160) length, exactly one H1, canonical, hreflang that links back, structured data that parses (and contains no ratings), thin pages (< 250 words), images without alt, duplicate titles and broken internal links. Exit code 1 = errors.

Also run `node scripts/health-check.mjs` for uptime, server and email DNS.

## Where to fix things
| Finding | Fix in |
|---|---|
| Title / description of home, /es, /pt | `web/lib/seo.tsx` (`SEO`) |
| Title / description of a glossary term | `web/lib/glossary/terms/<slug>.ts` |
| Other pages (download, legal) | `export const metadata` in `web/app/<page>/page.tsx` |
| hreflang | `LANGUAGES` in `web/lib/seo.tsx`, `termLanguages` in `web/lib/glossary/index.ts` |
| Structured data | `jsonLd()` in `web/lib/seo.tsx`, `jsonLdTerm()` in `web/components/Glossary.tsx` |
| Sitemap / robots | `web/app/sitemap.ts`, `web/app/robots.ts` |
| Broken internal link | grep the path in `web/components` and `web/app` |

## Beyond the script (check monthly)
- Speed: Cloudflare Web Analytics web vitals (`events.rumWebvitalsEvents` via `cf analytics sql get`): LCP < 2.5 s, CLS < 0.1, INP < 200 ms on phones.
- Indexing: ask the owner for Search Console → Pages (indexed / not indexed and why) and Bing → Site Explorer.
- AI crawlers: `robots.txt` must not block GPTBot, ClaudeBot, PerplexityBot, Bingbot, Google-Extended; Cloudflare's "Block AI bots" must stay off (ask the owner to look in Cloudflare → Security → Bots).
- `llms.txt` (in backlog): a short plain-text summary of the product facts at `/llms.txt`.

Commit fixes locally; never push. Note what you changed in `seo/log.md`.
