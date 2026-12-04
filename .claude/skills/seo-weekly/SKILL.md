---
name: seo-weekly
description: The weekly routine of the Minutama SEO agent — audit, numbers, three new pages from the backlog, report. Use when asked to "run the SEO agent", "weekly SEO", or by the scheduled task minutama-seo-weekly.
---

# Weekly SEO run

Work in `C:\Users\Admin\Desktop\ВСЯ РОБОТА САША\BriefOS-project\briefos`. Read `.claude/agents/seo-agent.md` rules first: commit locally, never publish.

## 1. Health (10 min)
- `node scripts/seo-audit.mjs` (live). Fix errors locally with `seo-tech-audit`.
- Note anything broken that is not SEO (site down, 500s) at the top of the report.

## 2. Numbers (read-only)
- Our counter, last 7 days by source and event:
  `npx supabase db query "select source, event, device, sum(n) n from public.web_hits where day > (now() at time zone 'Europe/Berlin')::date - 7 group by 1,2,3 order by n desc" --remote=ijxqtdthzrhkbcxvllei --read-only -o json --yes`
- Cloudflare visits by referrer, last 7 days: the `cf analytics sql get` query in `scripts/health-check.mjs` style (`events.rumPageloadEvents`, siteTag 96be2b15fee54ddfad4996fbf84e4262, bot = 0). Visits from Germany are mostly the owner; pairs of Facebook hits from the US are crawlers.
- Search Console / Bing: we have no API access. Use the numbers the owner shared in chat if any; otherwise ask in the report for a screenshot of Search Console → Performance (last 28 days, queries and pages).
- Compare with last week's report.

## 3. Pages (the main work)
- Take the top 3 open items of `seo/backlog.md`.
- Glossary terms: follow `seo-glossary-page` for each.
- Use-case or comparison pages: plan the page first in the report (intent, H1, sections, internal links), build it only if the plan is clear; comparisons need facts checked on the competitor's site with the date.
- If Search Console data shows pages with impressions but CTR < 2 %: improve their title/description (one change, note the date to measure).
- Add new ideas you found (questions freelancers ask, terms from real calls) to the bottom of the backlog.

## 4. Check, commit on a branch, ask in Telegram
Do the page work in the worktree `../briefos-ops` on a branch `ops/seo-YYYY-MM-DD` made from `origin/minutama/stage-0-security` (see skill `ops-execute` step 1), not in the owner's checkout.
`cd web && npx tsc --noEmit && npx next build`, local audit on port 3019, no errors. Commit on the branch (`SEO week YYYY-MM-DD: …`). Stop the local server.
Send it for one-tap publishing: JSON `{ "source": "seo", "title": "SEO тиждень YYYY-MM-DD: <pages>", "why": "…", "effort": "S", "done": true, "branch": "ops/seo-YYYY-MM-DD", "result": "<pages with URLs, checks>" }` → `node scripts/ops-bot.mjs propose <file>`. Bigger ideas (new page types, structure changes) → `propose` without `done` so the owner can say yes/no first.

## 5. Report `seo/reports/YYYY-MM-DD.md` (Ukrainian, ≤ 30 lines)
- Що зроблено: pages written (with URLs), fixes.
- Цифри: visits from search / AI, downloads, vs last week (only real numbers; say "немає даних" when there are none).
- Що чекає на «Публікуй»: list of local commits.
- Що потрібно від власника: e.g. Search Console screenshot, Cloudflare setting.
- План на наступний тиждень: next 3 backlog items.
Update `seo/log.md` (in the owner's checkout, commit locally). Send a 3–5 line summary with `node scripts/ops-bot.mjs notify "…"`.
