# Minutama daily product agent

A daily run (scheduled task `minutama-daily-check`, every morning) that keeps the product healthy and finds the next improvements. The agent: `.claude/agents/product-agent.md`. Skills: `.claude/skills/ops-*`.

| File | What it is |
|---|---|
| `improvements.md` | All proposals with status: proposed → approved → done (or rejected), newest first |
| `journal/YYYY-MM-DD.md` | What each daily run checked, did and proposed |

## Daily rhythm
Every day: health check of site, server, payments, database, email, visits.
Then one focus area by weekday:

| Day | Focus | Skill |
|---|---|---|
| Mon | SEO (separate task `minutama-seo-weekly` at 10:00); daily run does health only | — |
| Tue | Website: conversion, copy, funnel from visit to download | `ops-product-review` |
| Wed | Design and accessibility of the website (desktop + phone) | `ops-design-review` |
| Thu | App and server: errors from users, code quality, security | `ops-system-review` |
| Fri | Numbers: funnel and week summary | `ops-product-review` (numbers part) |
| Sat | Dependencies, security updates, speed | `ops-system-review` (maintenance part) |
| Sun | Health only, plan for the week | — |

## Approvals in Telegram
Proposals go to the owner's Telegram bot (`supabase/functions/ops-bot`, script `scripts/ops-bot.mjs`, table `ops_proposals`):

1. Daily run / SEO agent → `propose` → message with «✅ Роби» / «❌ Ні».
2. Approved → the task `minutama-ops-executor` (hourly, skill `ops-execute`) makes it on a branch `ops/<name>` in the worktree `../briefos-ops`, checks it, and sends «🚀 Публікуй» / «🗑 Не публікувати».
3. «🚀 Публікуй» → the next executor run pushes only that branch (website), deploys changed functions / migrations, checks the live site and reports ✅.

Statuses: proposed → approved | rejected → working → ready → publish → published (or failed / dropped). In Telegram `/status` shows what is open.

## Rules
- The agent **proposes**; the owner decides — in Telegram or in chat («Публікуй»). Nothing is pushed, deployed or written to the live database without the owner's «Публікуй» (chat or button). Prices, Stripe, DNS, emails to users and keys always need the owner in chat.
- Every proposal says: what, why (evidence), effort (S/M/L), expected effect.
- No fake numbers, reviews or claims.
