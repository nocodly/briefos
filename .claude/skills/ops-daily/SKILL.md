---
name: ops-daily
description: Minutama's daily run — health check, the weekday's focus area, small safe fixes committed locally, proposals, a journal entry and a short report. Use for "daily check", "щоденна перевірка", or when the scheduled task minutama-daily-check runs.
---

# Daily run

Repo: `C:\Users\Admin\Desktop\ВСЯ РОБОТА САША\BriefOS-project\briefos`. Rules: `.claude/agents/product-agent.md`. Time budget: about 20–30 minutes.

## 1. Health (every day)
- `node scripts/health-check.mjs` → note every ✗ and ⚠.
- Social posts: IndiePost `list_posts` from 24 h ago to 3 days ahead — only report failures or unexpected scheduled posts (reel production is stopped since 2026-12-04; don't propose reels).
- Visits yesterday: Cloudflare (by referrer and device) + `web_hits` counter (visits, pricing, try_call, send_link, download by source). Germany is mostly the owner; US Facebook pairs are crawlers.
- New users and paying users (the health check prints them); app errors in the last 24 h:
  `select app_version, props->>'where' w, props->>'message' m, count(*) from app_events where name='error' and created_at > now() - interval '1 day' group by 1,2,3 order by 4 desc limit 20`

## 2. Focus of the day (Europe/Berlin weekday)
- Monday: health only (SEO runs as `minutama-seo-weekly`).
- Tuesday: `ops-product-review` (website conversion and copy).
- Wednesday: `ops-design-review` (website design, desktop + phone, accessibility).
- Thursday: `ops-system-review` (errors, code, security).
- Friday: `ops-product-review` numbers part + a week summary in the journal.
- Saturday: `ops-system-review` maintenance part (dependencies, speed).
- Sunday: health only; pick the 3 most valuable open proposals for the coming week.

## 3. Act
- Small safe fixes: do them, verify (`npx tsc --noEmit`, `npx next build`, or the app's checks), commit locally. List them in the journal under "Зроблено".
- Everything else: add to `ops/improvements.md` (Open, newest first) with evidence, effort, effect. Mark finished items as done with date and commit.

## 4. Record
- Journal `ops/journal/YYYY-MM-DD.md` (Ukrainian):
  ```
  # YYYY-MM-DD (weekday) — ✅/⚠️/❌
  ## Здоров'я      (1–5 lines)
  ## Цифри         (visits by source, phones, downloads, new users, paying, errors)
  ## Фокус дня     (what was reviewed, findings)
  ## Зроблено      (local commits)
  ## Запропоновано (new proposals, one line each)
  ## Чекає на «Публікуй»
  ```
- Memory: update the file `C:\Users\Admin\.claude\projects\C--Users-Admin\memory\minutama-ops-journal.md` — keep its frontmatter (name: minutama-ops-journal, metadata type: project) and keep only the latest 14 daily lines, one line per day: `YYYY-MM-DD: status; key numbers; done; proposed`. Newest first.
- Commit the journal and improvements files locally (`ops: daily YYYY-MM-DD`).

## 5. Report to the owner (≤ 15 lines, Ukrainian)
First line ✅ / ⚠️ / ❌. Then problems, numbers, what was done, the top 1–3 proposals, what waits for «Публікуй». If there is a ❌ (site, payments, server, email down), send a push notification (PushNotification) with one line.
