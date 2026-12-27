---
name: ops-execute
description: Carry out what the owner approved in Telegram — make each approved Minutama proposal on its own branch, check it, send it back with a "Publish" button, and publish the ones the owner tapped "Publish" on. Use when the scheduled task minutama-ops-executor runs, or when asked to "do the approved proposals" / "виконай схвалене".
---

# Do what the owner approved

Repo: `C:\Users\Admin\Desktop\ВСЯ РОБОТА САША\BriefOS-project\briefos` (the owner's checkout — **don't change files or branches there**).
Agent work happens in the worktree `C:\Users\Admin\Desktop\ВСЯ РОБОТА САША\BriefOS-project\briefos-ops`, one branch `ops/<short-name>` per proposal.
Live branch: `minutama/stage-0-security` (a push deploys the website on Railway).
Rules: `.claude/agents/product-agent.md` (truth only, no keys, Ukrainian to the owner).

## 0. Anything to do? (keep this cheap)
`node scripts/ops-bot.mjs list approved publish working failed` (run in the repo).
- Nothing with status `approved` or `publish`, and no `working` row with `updated_at` older than 3 hours → **stop now**, say "нічого".
- `failed` rows are only for context; don't retry them unless the owner asks.

## 1. Worktree
```
cd "C:/Users/Admin/Desktop/ВСЯ РОБОТА САША/BriefOS-project/briefos"
git fetch origin
git worktree list   # if briefos-ops is missing:
git worktree add "../briefos-ops" -B ops/base origin/minutama/stage-0-security
```
In the worktree: `git status --porcelain` must be empty before you start; if it isn't, stash it with a message and say so in the report. `npm ci` in the worktree root / `web/` only if `node_modules` is missing.

## 2. Publish first (status `publish`) — the owner tapped «🚀 Публікуй»
For each, oldest first:
1. `git checkout <branch>` in the worktree; `git rebase origin/minutama/stage-0-security`. A conflict you can't resolve safely → `update <id> failed --result "…"`, next item.
2. Checks again (step 4 list for the parts it touches). Fail → `failed` with the reason.
3. Publish only this branch:
   - `git push origin <branch>:minutama/stage-0-security` (fast-forward only; never force).
   - Changed `supabase/functions/<fn>/` → `npx supabase functions deploy <fn> --remote=ijxqtdthzrhkbcxvllei --yes` (+ `--no-verify-jwt` for stripe-webhook, web-hit, app-hit, send-link, ops-bot).
   - New file in `supabase/migrations/` → check it is safe to run twice (if not exists / on conflict), then `npx supabase db query -f <file> --remote=ijxqtdthzrhkbcxvllei --yes`.
   - Changed `src/` (Windows app) → it reaches users only with a new app release: say so in the result; don't build or upload a release.
   - Website: wait ~4 minutes, then `node scripts/health-check.mjs`; open https://minutama.com/?nocount=1 once (your visits are then not counted), then the changed page on https://minutama.com and confirm the change is there.
   - Changed the sitemap or added pages → `node scripts/indexnow.mjs`.
4. `update <id> published --result "<what is live, links>"`. Delete the branch locally and on origin if it was pushed separately.
5. If the owner's checkout has no local changes (`git -C <repo> status --porcelain` empty), `git -C <repo> pull --rebase` so it stays current; otherwise leave it and mention it.

## 3. Do the approved ones (status `approved`, and stale `working`)
For each, oldest first (at most 3 per run; L-size: one per run):
1. `update <id> working`.
2. `git checkout -B ops/<short-name> origin/minutama/stage-0-security` in the worktree.
3. Read the proposal (title, why, evidence) and `ops/improvements.md`; plan the smallest change that fully does it. Use the skills that fit: `ops-product-review`, `ops-design-review`, `ops-system-review`, `seo-glossary-page`, `seo-tech-audit`, `design:ux-copy`, `engineering:code-review`.
4. Make it, then check (all that apply):
   - `cd web && npx tsc --noEmit && npx next build`; for a page change, `npx next start -p 3019` and look at it with the built-in browser on desktop and phone, then stop the server.
   - Root: `npx tsc --noEmit` (app), unit tests if they exist for the area.
   - Server functions: `deno check supabase/functions/<fn>/index.ts` if deno is installed.
   - SEO pages: `node scripts/seo-audit.mjs` against the local server if it supports it.
   - Migrations: test in a `DO $$ … raise exception 'RESULT: %' $$` block (rolls back) — never write.
5. Commit on the branch (`ops: <title>` + trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`). Don't push.
6. Write the result for the owner, Ukrainian, ≤ 8 lines: what changed (plain words), where it shows, how it was checked, what publishing does (site / server / database / needs an app release). Save it to a temp file and `update <id> ready --result-file <file> --branch ops/<short-name>` — this sends the «🚀 Публікуй» button.
7. Can't do it well, or it turns out risky / needs the owner (keys, money, legal text, prices, emails to users) → `update <id> failed --result "<why, what is needed>"`.
8. Don't edit `ops/improvements.md` in the owner's checkout; the daily run syncs it from `list` the next morning.

## 4. Never
- Push anything except a branch whose row has status `publish`; never force-push; never push the owner's checkout.
- Change prices, Stripe, DNS, emails to users, keys/secrets, or delete data — those need the owner in chat, even if approved in Telegram; mark `failed` with the reason.
- Approve or publish on the owner's behalf (`update` can't set `approved` or `publish`; don't try other ways).

## 5. Report
End with 1–3 lines (Ukrainian): what was published, what is waiting for «Публікуй», what failed. Telegram already got the details from `update`.
