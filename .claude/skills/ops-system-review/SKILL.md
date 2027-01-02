---
name: ops-system-review
description: Review Minutama's system — errors users hit in the app, server function health, code quality of recent changes, security, dependencies and website speed. Fixes small, clearly safe bugs locally and proposes the rest. Use on system/maintenance days of the daily run or when asked to improve the system.
---

# System review

Parts: Electron app `src/` (main + renderer), website `web/`, server `supabase/functions/` (+ `_shared`), database migrations `supabase/migrations/`, scripts `scripts/`.

## A. Errors and health (Thursday)
- App errors last 7 days by version and place:
  `select app_version, props->>'where' w, left(props->>'message', 120) m, count(*) from app_events where name='error' and created_at > now() - interval '7 days' group by 1,2,3 order by 4 desc limit 30`
  For the top error: find the code (grep the message / `where`), explain the cause, fix if small and safe (with a check), else propose.
- Card speed (from `supabase/queries/funnel.sql`): median and p90 latency of question cards; propose if p90 > 4 s.
- Code of the last 7 days: `git log --since=7.days --stat`; review the riskiest change with `engineering:code-review` (correctness, error handling, secrets in code, missing try/catch on API calls).
- Security quick list: no keys in the app bundle or repo (`git grep -nE "sk_live|sk_test|rk_live|whsec_|service_role" -- . ':!*.md'`), Edge Functions check auth/origin, RLS on new tables, billing fields protected. Use `security-review` for a deeper pass monthly.

## B. Maintenance (Saturday)
- Dependencies: `npm outdated` and `npm audit --omit=dev` in the root and in `web/`. Propose updates; security fixes with `high/critical` first. Do not upgrade major versions on your own.
- Website speed from Cloudflare (last 7 days, phones):
  `cf analytics sql get --query "SELECT deviceType, quantileWeighted(0.75, largestContentfulPaintUs, 1)/1000 AS lcp_ms, count() n FROM events.rumWebvitalsEvents WHERE accountTag='e2d0c121e1b2754ad2a706796b1770ab' AND siteTag='96be2b15fee54ddfad4996fbf84e4262' AND largestContentfulPaintUs >= 0 AND timestamp > now() - INTERVAL 7 DAY GROUP BY deviceType"`
  Run it again with `cumulativeLayoutShift` (no /1000) and `interactionToNextPaintUs` in both places; negative values mean "not measured". With fewer than ~20 samples draw no conclusions.
  Targets: LCP < 2500 ms, CLS < 0.1, INP < 200 ms. Propose fixes when above.
- Database size and old rows: app_events older than 12 months should be deleted (privacy policy) — propose the SQL, don't run it.

## Act
Small safe fixes: edit, run the relevant checks (`npx tsc --noEmit` in root and web, `npx next build`), commit locally. Never deploy functions, run writing SQL or push. Everything else → `ops/improvements.md` with evidence.
